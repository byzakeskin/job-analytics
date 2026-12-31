import re

EXCLUDED = r"\bcnc\b|(business|land|real estate|property|sales|curriculum|training|leadership|franchise|content|housing) developer"

FIELD_PATTERNS = {
    "Data & AI": r"data (analyst|engineer|scientist|architect)|machine learning|\bai engineer|business intelligence|(\bbi|etl|database|tableau|snowflake) developer",
    "DevOps & Cloud": r"devops|site reliability|\bsre\b|cloud (engineer|architect)|platform engineer",
    "Security": r"cyber ?security|(information|application|network|it) security",
    "Mobile": r"(android|ios|mobile|flutter) (app |application |software )?(developer|engineer)|react native",
    "QA & Test": r"\bqa (engineer|analyst|tester)|test automation|software test|\bsdet\b",
    "Web": r"(web|front.?end|back.?end|full.?stack|javascript|react|angular|php|node|\.net|dotnet|ruby).*(developer|engineer)|(developer|engineer).*(front.?end|back.?end|full.?stack)",
    "Software": r"software (engineer|developer|architect|development engineer)|(java|python) engineer|developer|programmer",
}


def classify_title(title):
    if re.search(EXCLUDED, title, re.IGNORECASE):
        return None

    for field, pattern in FIELD_PATTERNS.items():
        if re.search(pattern, title, re.IGNORECASE):
            return field
    return None


MID_TITLE = r"\bmid\b"
SENIOR_TITLE = r"\b(senior|sr|lead|principal|staff|director|head|vp|chief)\b"
JUNIOR_TITLE = r"\b(junior|jr|intern|internship|entry.?level|graduate|trainee)\b"

LEVELS = {
    "Internship": "Junior",
    "Entry level": "Junior",
    "Associate": "Mid",
    "Mid-Senior level": "Mid",
    "Director": "Senior",
    "Executive": "Senior",
}


def classify_level(title, experience_level):
    if re.search(JUNIOR_TITLE, title, re.IGNORECASE):
        return "Junior"
    if re.search(SENIOR_TITLE, title, re.IGNORECASE):
        return "Senior"
    if re.search(MID_TITLE, title, re.IGNORECASE):
        return "Mid"
    return LEVELS.get(experience_level)