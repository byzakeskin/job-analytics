import sys
from datetime import datetime

import requests
from sqlalchemy import update

from backend.database import Posting, engine
from backend.fetch import (
    GREENHOUSE_COMPANIES,
    LEVER_COMPANIES,
    fetch_greenhouse,
    fetch_lever,
)
from backend.ingest import save_postings, save_skills

SOURCES = [
    ("lever", fetch_lever, LEVER_COMPANIES),
    ("greenhouse", fetch_greenhouse, GREENHOUSE_COMPANIES),
]


def update_status(source, company, open_urls):
    query = (
        update(Posting)
        .where(Posting.source == source, Posting.company == company)
        .values(is_open=Posting.url.in_(open_urls))
    )
    with engine.begin() as connection:
        connection.execute(query)


def update_company(source, fetch, slug, company):
    postings = fetch(slug, company)
    if postings.empty:
        update_status(source, company, [])
        return 0

    saved = save_postings(postings, source, True)
    update_status(source, company, list(postings["url"]))
    return saved


def update_open_jobs():
    for source, fetch, companies in SOURCES:
        for slug, company in companies.items():
            try:
                saved = update_company(source, fetch, slug, company)
                print(f"{company}: {saved} new postings")
            except requests.RequestException as error:
                print(f"{company}: skipped ({error})")

    print(f"{save_skills()} new skills")


if __name__ == "__main__":
    # The daily task runs without a window, so its output goes to a file.
    if "--log" in sys.argv:
        sys.stdout = sys.stderr = open("data/update.log", "w", encoding="utf-8", buffering=1)

    print(f"Update started at {datetime.now():%Y-%m-%d %H:%M}")
    update_open_jobs()
