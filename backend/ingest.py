from pathlib import Path

import pandas as pd
from sqlalchemy import delete

from backend.clean import classify_level, classify_title
from backend.database import PostingSkill, engine
from backend.locations import parse_location
from backend.skills import extract_skills

COLUMN_NAMES = {
    "title": "title",
    "company_name": "company",
    "location": "location",
    "formatted_experience_level": "experience_level",
    "min_salary": "min_salary",
    "med_salary": "med_salary",
    "max_salary": "max_salary",
    "pay_period": "pay_period",
    "currency": "currency",
    "listed_time": "posted_at",
    "job_posting_url": "url",
    "description": "description",
}


def read_postings(path, nrows=None):
    path = Path(path)

    if path.suffix == ".csv":
        postings = pd.read_csv(path, nrows=nrows)
    elif path.suffix == ".xlsx":
        postings = pd.read_excel(path, nrows=nrows)
    else:
        raise ValueError(f"Unsupported file type: {path.suffix}")

    postings = postings[list(COLUMN_NAMES)].rename(columns=COLUMN_NAMES)
    postings["posted_at"] = pd.to_datetime(postings["posted_at"], unit="ms")
    return postings


def save_postings(postings, source, is_open):
    postings = postings.dropna(subset=["title", "description"])
    postings["level"] = [
        classify_level(title, label)
        for title, label in zip(postings["title"], postings["experience_level"])
    ]
    postings = postings.assign(field=postings["title"].map(classify_title))
    postings = postings.dropna(subset=["field"])
    postings = postings.drop_duplicates(
        subset=["title", "company", "location", "description"]
    )
    saved = pd.read_sql("SELECT url FROM postings WHERE url IS NOT NULL", engine)
    postings = postings[~postings["url"].isin(saved["url"])]
    places = [parse_location(location) for location in postings["location"]]
    postings["city"] = [city for city, state, country in places]
    postings["state"] = [state for city, state, country in places]
    postings["country"] = [country for city, state, country in places]
    postings = postings.assign(source=source, is_open=is_open)
    postings.to_sql("postings", engine, if_exists="append", index=False)
    return len(postings)


def save_skills():
    postings = pd.read_sql(
        "SELECT id AS posting_id, description FROM postings "
        "WHERE id NOT IN (SELECT posting_id FROM posting_skills)",
        engine,
    )
    rows = [
        (posting_id, skill, phrase)
        for posting_id, description in zip(postings["posting_id"], postings["description"])
        for skill, phrase in extract_skills(description).items()
    ]
    skills = pd.DataFrame(rows, columns=["posting_id", "skill", "phrase"])
    skills.to_sql("posting_skills", engine, if_exists="append", index=False)
    return len(skills)


def rebuild_skills():
    with engine.begin() as connection:
        connection.execute(delete(PostingSkill))
    return save_skills()
