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