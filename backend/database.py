from datetime import datetime

from sqlalchemy import ForeignKey, Text, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

engine = create_engine("sqlite:///data/jobs.db")


class Base(DeclarativeBase):
    pass


class Posting(Base):
    __tablename__ = "postings"

    id: Mapped[int] = mapped_column(primary_key=True)
    source: Mapped[str]
    url: Mapped[str | None] = mapped_column(unique=True)
    is_open: Mapped[bool]

    title: Mapped[str]
    field: Mapped[str]
    company: Mapped[str | None]
    location: Mapped[str | None]
    city: Mapped[str | None]
    state: Mapped[str | None]
    country: Mapped[str | None]
    experience_level: Mapped[str | None]
    level: Mapped[str | None]
    description: Mapped[str] = mapped_column(Text)
    posted_at: Mapped[datetime | None]

    min_salary: Mapped[float | None]
    med_salary: Mapped[float | None]
    max_salary: Mapped[float | None]
    pay_period: Mapped[str | None]
    currency: Mapped[str | None]

class PostingSkill(Base):
    __tablename__ = "posting_skills"

    posting_id: Mapped[int] = mapped_column(ForeignKey("postings.id"), primary_key=True)
    skill: Mapped[str] = mapped_column(primary_key=True)
    phrase: Mapped[str | None]

    
def create_tables():
    Base.metadata.create_all(engine)