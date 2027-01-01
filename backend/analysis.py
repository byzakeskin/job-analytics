from collections import Counter, defaultdict
from itertools import combinations

import pandas as pd
from sqlalchemy import select

from backend.database import Posting, PostingSkill, engine

LEVEL_ORDER = ["Junior", "Mid", "Senior", "Unknown"]

YEARLY_FACTORS = {
    "YEARLY": 1,
    "MONTHLY": 12,
    "BIWEEKLY": 26,
    "WEEKLY": 52,
    "HOURLY": 2080,
}


def load_postings(technology=None, **filters):
    query = select(
        Posting.id,
        Posting.title,
        Posting.field,
        Posting.company,
        Posting.city,
        Posting.state,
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
    if technology:
        with_skill = select(PostingSkill.posting_id).where(PostingSkill.skill == technology)
        query = query.where(Posting.id.in_(with_skill))
    return pd.read_sql(query, engine)


def load_skills(postings):
    skills = pd.read_sql(select(PostingSkill.posting_id, PostingSkill.skill), engine)
    return skills[skills["posting_id"].isin(postings["id"])]


def skills_by_posting(postings):
    skills = load_skills(postings)
    groups = defaultdict(list)
    for posting_id, skill in zip(skills["posting_id"], skills["skill"]):
        groups[posting_id].append(skill)
    return groups.values()


def skill_demand(postings):
    skills = load_skills(postings)

    demand = skills["skill"].value_counts().reset_index(name="total")
    demand["share"] = (demand["total"] / len(postings) * 100).round(1)
    return demand


def skill_rules(postings, size=2, min_support=1):
    counts = Counter()
    for names in skills_by_posting(postings):
        for length in range(1, size + 1):
            counts.update(combinations(sorted(names), length))

    rules = []
    for items, total in counts.items():
        support = total / len(postings) * 100
        if len(items) != size or support < min_support:
            continue

        for target in items:
            given = tuple(item for item in items if item != target)
            confidence = total / counts[given] * 100
            target_share = counts[(target,)] / len(postings) * 100
            rules.append(
                {
                    "given": " + ".join(given),
                    "target": target,
                    "total": total,
                    "support": round(support, 1),
                    "confidence": round(confidence, 1),
                    "lift": round(confidence / target_share, 2),
                }
            )
    return pd.DataFrame(rules)


def related_skills(postings, skill):
    rules = skill_rules(postings)
    if rules.empty:
        return rules

    related = rules[rules["given"] == skill]
    return related.sort_values("confidence", ascending=False, ignore_index=True)


def skill_combinations(postings, size, limit=5):
    counts = Counter()
    for names in skills_by_posting(postings):
        counts.update(combinations(sorted(names), size))

    return [
        {
            "skills": " + ".join(items),
            "total": total,
            "share": round(total / len(postings) * 100, 1),
        }
        for items, total in counts.most_common(limit)
    ]


def skill_matrix(postings, limit=6):
    skills = load_skills(postings)

    if skills.empty:
        return {"skills": [], "counts": []}

    top = skills["skill"].value_counts().index[:limit]
    skills = skills[skills["skill"].isin(top)]
    table = pd.crosstab(skills["posting_id"], skills["skill"]).reindex(columns=top)
    return {"skills": list(top), "counts": table.T.dot(table).values.tolist()}


def yearly_salary(postings):
    columns = ["min_salary", "med_salary", "max_salary"]
    salaries = postings[columns].astype(float)

    salary = salaries[["min_salary", "max_salary"]].mean(axis=1)
    salary = salary.fillna(salaries["med_salary"])
    salary = salary * postings["pay_period"].map(YEARLY_FACTORS).astype(float)

    valid = (postings["currency"] == "USD") & salary.between(20_000, 500_000)
    return salary.where(valid)


def level_summary(postings):
    postings = postings.assign(
        level=postings["level"].fillna("Unknown"),
        salary=yearly_salary(postings),
    )
    summary = postings.groupby("level").agg(
        total=("id", "count"),
        salary_count=("salary", "count"),
        mean_salary=("salary", "mean"),
        median_salary=("salary", "median"),
    )
    summary = summary.reindex(LEVEL_ORDER).round(0)
    counts = ["total", "salary_count"]
    summary[counts] = summary[counts].fillna(0).astype(int)
    return summary.reset_index()


def location_summary(postings, by="city"):
    columns = ["city", "state", "country"] if by == "city" else ["state", "country"]
    known = postings.dropna(subset=[by])

    summary = known.groupby(columns, dropna=False).size().reset_index(name="total")
    summary["share"] = (summary["total"] / len(known) * 100).round(1)
    return summary.sort_values("total", ascending=False, ignore_index=True)


def company_summary(postings):
    summary = postings.groupby("company").agg(
        total=("id", "count"),
        unique_titles=("title", "nunique"),
    )
    return summary.sort_values("total", ascending=False).reset_index()
