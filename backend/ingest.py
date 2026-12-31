from pathlib import Path

import pandas as pd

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

    return postings[list(COLUMN_NAMES)].rename(columns=COLUMN_NAMES)