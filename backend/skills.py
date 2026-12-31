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

def extract_skills(text):
    return [
        skill for skill, pattern in COMPILED_PATTERNS.items() if pattern.search(text)
    ]