import re

SKILL_PATTERNS = {
    # Languages
    "Python": r"python",
    "Java": r"java(?! ?script)",
    "JavaScript": r"javascript|java script",
    "TypeScript": r"typescript",
    "C#": r"c#|c sharp",
    "C++": r"c\+\+",
    "Go": r"golang|(?-i:Go)(?=,|/| lang)",
    "PHP": r"php",
    "Ruby": r"ruby",
    "Scala": r"scala",
    "Kotlin": r"kotlin",
    "Swift": r"(?-i:Swift)",
    "R": r"(?-i:R)(?=,|/| programming)",
    # Web
    "HTML": r"html5?",
    "CSS": r"css3?",
    "React": r"react\.?js|(?-i:React)(?! native)",
    "Angular": r"angular(\.?js)?",
    "Vue.js": r"vue(\.?js)?",
    "Node.js": r"node\.?js|node",
    ".NET": r"(asp)?\.net|dotnet",
    "Spring": r"spring ?boot|(?-i:Spring)(?= framework|,|/)",
    "Django": r"django",
    "Flask": r"flask",
    "REST API": r"rest(ful)? ?(api|web service|service)s?",
    "GraphQL": r"graphql",
    # Databases
    "SQL": r"sql",
    "MySQL": r"mysql",
    "PostgreSQL": r"postgres(ql)?",
    "SQL Server": r"(ms ?)?sql server|mssql",
    "Oracle": r"oracle",
    "MongoDB": r"mongo ?db",
    "Redis": r"redis",
    # Data
    "Excel": r"(?-i:Excel)(?! at| in)",
    "Power BI": r"power ?bi",
    "Tableau": r"tableau",
    "Pandas": r"pandas",
    "Spark": r"(apache |py)spark|(?-i:Spark)",
    "Hadoop": r"hadoop",
    "Kafka": r"kafka",
    "Snowflake": r"snowflake",
    "Databricks": r"databricks",
    "Airflow": r"airflow",
    "TensorFlow": r"tensorflow",
    "PyTorch": r"pytorch",
    # Cloud and DevOps
    "AWS": r"aws|amazon web services",
    "Azure": r"azure",
    "Google Cloud": r"gcp|google cloud( platform)?",
    "Docker": r"docker",
    "Kubernetes": r"kubernetes|k8s",
    "Terraform": r"terraform",
    "Ansible": r"ansible",
    "Jenkins": r"jenkins",
    "Git": r"git(?!lab)",
    "Linux": r"linux",
    # Mobile
    "Android": r"android",
    "iOS": r"ios",
    "React Native": r"react native",
    "Flutter": r"flutter",
    # Other tools
    "Jira": r"jira",
    "Selenium": r"selenium",
    "Salesforce": r"salesforce",
}

WORD_END = r"(?=\W|$|(?-i:[A-Z][a-z]))"

COMPILED_PATTERNS = {
    skill: re.compile(rf"(?<!\w)(?:{pattern}){WORD_END}", re.IGNORECASE)
    for skill, pattern in SKILL_PATTERNS.items()
}

PHRASE_PATTERNS = {
    "Power BI": r"(build|creat|develop|design)\w*(\W+\w+){0,4}\W+dashboards?|dashboard\S* (oluştur|hazırla|geliştir)",
    "Git": r"(version|source)( code)? control|(sürüm|versiyon) kontrol",
    "SQL": r"(?<!non.)relational database|(complex|database) queries|ilişkisel veri ?taban",
    "REST API": r"(build|creat|develop|design)\w*(\W+\w+){0,3}\W+apis?\b|\bapi\S* (geliştir|tasarla)",
    "Docker": r"containeri[sz]|konteyner",
    "Terraform": r"infrastructure.as.code|kod olarak altyapı",
}

COMPILED_PHRASES = {
    skill: re.compile(rf"(?:{pattern})\w*", re.IGNORECASE)
    for skill, pattern in PHRASE_PATTERNS.items()
}

OTHER_DASHBOARD_TOOLS = re.compile(
    r"tableau|looker|grafana|kibana|datadog|splunk|qlik|quicksight", re.IGNORECASE
)


def extract_skills(text):
    """Return each skill with the phrase that matched it in the text."""
    skills = {}
    for skill, pattern in COMPILED_PATTERNS.items():
        if match := pattern.search(text):
            skills[skill] = match.group()

    for skill, pattern in COMPILED_PHRASES.items():
        match = pattern.search(text)
        if skill in skills or not match:
            continue
        if skill == "Power BI" and OTHER_DASHBOARD_TOOLS.search(text):
            continue
        skills[skill] = " ".join(match.group().split())
    return skills
