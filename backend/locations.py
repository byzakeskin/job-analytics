import re

STATES = {
    "Alabama": "AL", "Alaska": "AK", "Arizona": "AZ", "Arkansas": "AR",
    "California": "CA", "Colorado": "CO", "Connecticut": "CT", "Delaware": "DE",
    "District of Columbia": "DC", "Florida": "FL", "Georgia": "GA", "Hawaii": "HI",
    "Idaho": "ID", "Illinois": "IL", "Indiana": "IN", "Iowa": "IA",
    "Kansas": "KS", "Kentucky": "KY", "Louisiana": "LA", "Maine": "ME",
    "Maryland": "MD", "Massachusetts": "MA", "Michigan": "MI", "Minnesota": "MN",
    "Mississippi": "MS", "Missouri": "MO", "Montana": "MT", "Nebraska": "NE",
    "Nevada": "NV", "New Hampshire": "NH", "New Jersey": "NJ", "New Mexico": "NM",
    "New York": "NY", "North Carolina": "NC", "North Dakota": "ND", "Ohio": "OH",
    "Oklahoma": "OK", "Oregon": "OR", "Pennsylvania": "PA", "Rhode Island": "RI",
    "South Carolina": "SC", "South Dakota": "SD", "Tennessee": "TN", "Texas": "TX",
    "Utah": "UT", "Vermont": "VT", "Virginia": "VA", "Washington": "WA",
    "West Virginia": "WV", "Wisconsin": "WI", "Wyoming": "WY",
}

METRO_AREAS = {
    "New York City": ("New York", "NY"),
    "San Francisco Bay Area": ("San Francisco", "CA"),
    "Washington DC-Baltimore Area": ("Washington", "DC"),
    "Greater Chicago Area": ("Chicago", "IL"),
    "Atlanta": ("Atlanta", "GA"),
    "Dallas-Fort Worth Metroplex": ("Dallas", "TX"),
    "Los Angeles": ("Los Angeles", "CA"),
    "Greater Phoenix Area": ("Phoenix", "AZ"),
    "Greater Minneapolis-St. Paul Area": ("Minneapolis", "MN"),
    "Greater Boston": ("Boston", "MA"),
    "Greater Houston": ("Houston", "TX"),
    "Cincinnati": ("Cincinnati", "OH"),
}

TURKISH_CITIES = [
    "Istanbul", "Ankara", "Izmir", "Kocaeli", "Bursa", "Antalya",
    "Eskisehir", "Konya", "Adana", "Gaziantep", "Kayseri", "Sakarya",
    "Afyonkarahisar",
]

# "IST" alone in a longer text is skipped because it can mean India Standard Time.
ISTANBUL_SHORT = re.compile(r"\b(İST|İst)\b|\b(IST|Ist|ist)\.|^(IST|Ist|ist)$")

TURKISH_LETTERS = str.maketrans("İıŞşĞğÜüÖöÇç", "IiSsGgUuOoCc")


def parse_turkish_location(location):
    if ISTANBUL_SHORT.search(location):
        return "Istanbul", None, "Turkey"

    location = location.translate(TURKISH_LETTERS)
    location = re.sub(r"\bafyon\b", "Afyonkarahisar", location, flags=re.IGNORECASE)

    for city in TURKISH_CITIES:
        if re.search(rf"\b{city}\b", location, re.IGNORECASE):
            return city, None, "Turkey"
    if re.search(r"\b(turkey|turkiye)\b", location, re.IGNORECASE):
        return None, None, "Turkey"
    return None


def parse_location(location):
    turkish = parse_turkish_location(location)
    if turkish:
        return turkish
    if location == "United States":
        return None, None, "United States"

    location = location.removesuffix(", United States")
    location = location.removesuffix(" Metropolitan Area")

    if location in METRO_AREAS:
        return *METRO_AREAS[location], "United States"
    if location in STATES:
        return None, STATES[location], "United States"

    city, _, state = location.rpartition(", ")
    state = STATES.get(state, state)
    if city and state in STATES.values():
        return city, state, "United States"
    return None, None, None
