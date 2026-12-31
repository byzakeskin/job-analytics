import pandas as pd
from sqlalchemy import select

from backend.database import Posting, PostingSkill, engine


def load_postings(**filters):
    query = select(
        Posting.id,
        Posting.title,
        Posting.field,
        Posting.company,
        Posting.city,
        Posting.country,
        Posting.level,
        Posting.min_salary,
        Posting.med_salary,
        Posting.max_salary,
        Posting.pay_period,
        Posting.currency,
    )
    for column, value in filters.items():
        query = query.where(getattr(Posting, column) == value)
    return pd.read_sql(query, engine)


def skill_demand(postings):
    skills = pd.read_sql(select(PostingSkill), engine)
    skills = skills[skills["posting_id"].isin(postings["id"])]

    demand = skills["skill"].value_counts().reset_index(name="total")
    demand["share"] = (demand["total"] / len(postings) * 100).round(1)
    return demand