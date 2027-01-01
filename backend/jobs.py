from collections import defaultdict

from sqlalchemy import or_, select

from backend.database import Posting, PostingSkill, engine


def search_jobs(title="", location="", skill="", field="", level=""):
    query = (
        select(
            Posting.id,
            Posting.title,
            Posting.company,
            Posting.location,
            Posting.field,
            Posting.level,
            Posting.posted_at,
            Posting.url,
        )
        .where(Posting.is_open)
        .order_by(Posting.posted_at.desc())
    )
    if title:
        query = query.where(Posting.title.icontains(title, autoescape=True))
    if location:
        location = location.replace("İ", "I")
        query = query.where(
            or_(
                Posting.location.icontains(location, autoescape=True),
                Posting.country.icontains(location, autoescape=True),
            )
        )
    if skill:
        with_skill = select(PostingSkill.posting_id).where(PostingSkill.skill == skill)
        query = query.where(Posting.id.in_(with_skill))
    if field:
        query = query.where(Posting.field == field)
    if level:
        query = query.where(Posting.level == level)

    open_skills = (
        select(PostingSkill.posting_id, PostingSkill.skill, PostingSkill.phrase)
        .join(Posting, Posting.id == PostingSkill.posting_id)
        .where(Posting.is_open)
        .order_by(PostingSkill.skill)
    )

    with engine.connect() as connection:
        rows = connection.execute(query).mappings().all()
        skills = defaultdict(list)
        for posting_id, name, phrase in connection.execute(open_skills):
            skills[posting_id].append({"name": name, "phrase": phrase})

    return [
        {
            **row,
            "posted_at": row["posted_at"].date().isoformat() if row["posted_at"] else None,
            "skills": skills[row["id"]],
        }
        for row in rows
    ]
