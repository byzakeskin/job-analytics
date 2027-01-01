from io import StringIO
from zipfile import BadZipFile

import pandas as pd
from sqlalchemy import delete, select

from backend.clean import classify_title
from backend.database import Posting, PostingSkill, engine
from backend.ingest import COLUMN_NAMES, save_postings, save_skills

SOURCE = "upload"
REQUIRED = ["title", "description"]
SALARIES = ["min_salary", "med_salary", "max_salary"]


def read_csv(file):
    content = file.read()
    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = content.decode("cp1254", errors="replace")

    header = text.split("\n", 1)[0]
    separator = ";" if header.count(";") > header.count(",") else ","
    return pd.read_csv(StringIO(text), sep=separator)


def read_excel(file):
    try:
        return pd.read_excel(file, engine="openpyxl")
    except (BadZipFile, KeyError):
        raise ValueError("This Excel file could not be read.")


def read_upload(file):
    name = file.filename.lower()
    if name.endswith(".csv"):
        postings = read_csv(file)
    elif name.endswith(".xlsx"):
        postings = read_excel(file)
    else:
        raise ValueError("Only .csv and .xlsx files are supported.")

    postings.columns = [str(column).strip().lower() for column in postings.columns]
    postings = postings.rename(columns=COLUMN_NAMES)
    postings = postings.loc[:, ~postings.columns.duplicated()]

    missing = [column for column in REQUIRED if column not in postings.columns]
    if missing:
        raise ValueError(f"Missing columns: {', '.join(missing)}")

    postings = postings.reindex(columns=list(COLUMN_NAMES.values()))
    postings = postings.dropna(subset=REQUIRED)
    postings[REQUIRED] = postings[REQUIRED].astype(str)
    postings["location"] = postings["location"].fillna("").astype(str)
    postings[SALARIES] = postings[SALARIES].apply(pd.to_numeric, errors="coerce")
    return postings.assign(url=None, posted_at=None)


def delete_upload():
    uploaded = select(Posting.id).where(Posting.source == SOURCE)
    with engine.begin() as connection:
        connection.execute(delete(PostingSkill).where(PostingSkill.posting_id.in_(uploaded)))
        connection.execute(delete(Posting).where(Posting.source == SOURCE))


def save_upload(file):
    postings = read_upload(file)
    if postings["title"].map(classify_title).isna().all():
        raise ValueError("No software job postings found in this file.")

    delete_upload()
    saved = save_postings(postings, SOURCE, False)
    save_skills()
    return {"total": len(postings), "saved": saved}
