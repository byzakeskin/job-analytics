import html
import re

import pandas as pd
import requests

LEVER_COMPANIES = {
    "trendyol": "Trendyol",
    "dreamgames": "Dream Games",
    "commencis": "Commencis",
    "iyzico": "iyzico",
    "picus": "Picus Security",
    "loopgames": "Loop Games",
}

GREENHOUSE_COMPANIES = {
    "rollic": "Rollic",
    "gitlab": "GitLab",
    "canonical": "Canonical",
    "elastic": "Elastic",
    "grafanalabs": "Grafana Labs",
    "jetbrains": "JetBrains",
}


def fetch_lever(slug, company):
    url = f"https://api.lever.co/v0/postings/{slug}?mode=json"
    response = requests.get(url, timeout=30)
    response.raise_for_status()

    postings = []
    for job in response.json():
        requirements = " ".join(section["content"] for section in job["lists"])
        requirements = re.sub(r"<[^>]+>", " ", requirements)

        postings.append(
            {
                "title": job["text"],
                "company": company,
                "location": job["categories"].get("location", ""),
                "experience_level": None,
                "posted_at": pd.to_datetime(job["createdAt"], unit="ms"),
                "url": job["hostedUrl"],
                "description": f"{job['descriptionPlain']} {requirements}",
            }
        )
    return pd.DataFrame(postings)


def fetch_greenhouse(slug, company):
    url = f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true"
    response = requests.get(url, timeout=30)
    response.raise_for_status()

    postings = []
    for job in response.json()["jobs"]:
        description = html.unescape(job["content"])
        description = re.sub(r"<[^>]+>", " ", description)
        published = pd.to_datetime(job["first_published"], utc=True)

        postings.append(
            {
                "title": job["title"],
                "company": company,
                "location": job["location"]["name"],
                "experience_level": None,
                "posted_at": published.tz_localize(None),
                "url": job["absolute_url"],
                "description": html.unescape(description),
            }
        )
    return pd.DataFrame(postings)
