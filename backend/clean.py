import re

from backend.locations import TURKISH_LETTERS

EXCLUDED = r"\bcnc\b|(business|land|real estate|property|sales|curriculum|training|leadership|franchise|content|housing) developer|\bis gelistir|\bsatis\b"

# Titles are matched without Turkish letters, so "Mühendisi" is written as "muhendis".
FIELD_PATTERNS = {
    "Data & AI": r"data (analyst|engineer|scientist|architect)|machine learning|\bai engineer|business intelligence|(\bbi|etl|database|tableau|snowflake) developer|veri (analist|analiz|bilim|muhendis|mimar)|yapay zeka|makine ogrenme|\bis zekasi|veri ?tabani (uzman|yonetici|gelistiric)",
    "DevOps & Cloud": r"devops|site reliability|\bsre\b|cloud (engineer|architect)|platform engineer|bulut (muhendis|mimar|uzman)",
    "Security": r"cyber ?security|(information|application|network|it) security|siber guvenlik|bilgi guvenligi",
    "Mobile": r"(android|ios|mobile|flutter) (app |application |software )?(developer|engineer)|react native|mobil (uygulama |yazilim )?(gelistir|muhendis|uzman)",
    "QA & Test": r"\bqa (engineer|analyst|tester)|test automation|software test|\bsdet\b|yazilim test|test otomasyon",
    "Web": r"(web|front.?end|back.?end|full.?stack|javascript|react|angular|php|node|\.net|dotnet|ruby).*(developer|engineer)|(developer|engineer).*(front.?end|back.?end|full.?stack)|(web|on ?yuz|arka ?yuz|front.?end|back.?end|full.?stack|javascript|react|angular|php|node|\.net|dotnet|ruby).*(gelistiric|muhendis|yazilimci|yazilim (gelistir|uzman))",
    "Software": r"software (engineer|developer|architect|development engineer)|(java|python) engineer|developer|programmer|yazilim (muhendis|gelistir|uzman|mimar|stajyer|takim lider)|yazilimci|(uygulama|java|python|c#|c\+\+) ?gelistiric|programci",
}


def classify_title(title):
    title = title.translate(TURKISH_LETTERS)
    if re.search(EXCLUDED, title, re.IGNORECASE):
        return None

    for field, pattern in FIELD_PATTERNS.items():
        if re.search(pattern, title, re.IGNORECASE):
            return field
    return None


MID_TITLE = r"\bmid\b"
SENIOR_TITLE = r"\b(senior|sr|lead|principal|staff|director|head|vp|chief|kidemli|takim lideri|yonetici(si)?|muduru?|direktoru?)\b"
JUNIOR_TITLE = r"\b(junior|jr|intern|internship|entry.?level|graduate|trainee|stajyeri?|yeni mezun|uzman yardimcisi)\b"

LEVELS = {
    "Internship": "Junior",
    "Entry level": "Junior",
    "Associate": "Mid",
    "Mid-Senior level": "Mid",
    "Director": "Senior",
    "Executive": "Senior",
}


def classify_level(title, experience_level):
    title = title.translate(TURKISH_LETTERS)
    if re.search(JUNIOR_TITLE, title, re.IGNORECASE):
        return "Junior"
    if re.search(SENIOR_TITLE, title, re.IGNORECASE):
        return "Senior"
    if re.search(MID_TITLE, title, re.IGNORECASE):
        return "Mid"
    return LEVELS.get(experience_level)
