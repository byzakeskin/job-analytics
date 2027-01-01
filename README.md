# JobAnalytics

JobAnalytics reads software job postings, finds the technologies they ask for and shows the
results in an interactive dashboard. It helps people who want to work in software answer one
question: **which technology should I learn next?**

![JobAnalytics dashboard](docs/dashboard.jpg)

## Features

- **Skill demand:** the share of postings that ask for each of 61 technologies.
- **Skills requested together:** association rules with support, confidence and lift.
- **Skill combinations:** the most common pairs and triples, and a matrix of the top skills.
- **Levels and salaries:** Junior, Mid and Senior postings with their median and mean yearly salary.
- **Cities and companies:** where the postings are and who publishes them.
- **Filters:** dataset, field, level, city and technology update every chart together.
- **Open jobs:** current postings from public career pages, with links to apply. Each skill shows the
  phrase used in the posting when it differs from the skill name.
- **File upload:** analyze your own `.csv` or `.xlsx` file.

## How it works

1. **Collect:** postings come from a Kaggle dataset, public career page APIs or an uploaded file.
2. **Clean:** duplicates and jobs outside software are removed. City, field and level are detected
   from English and Turkish text.
3. **Extract:** skills are found with keyword patterns. Some are inferred from phrases, such as
   Power BI from "build dashboards".
4. **Analyze:** pandas calculates skill shares, salaries and association rules.
5. **Show:** a Flask API sends the results to the React dashboard.

## Tech stack

| Part | Tools |
| --- | --- |
| Backend | Python 3.14, Flask, pandas, SQLAlchemy, SQLite |
| Frontend | React, Vite, Plotly.js |
| Tooling | uv, npm, Oxlint |

## Getting started

You need [Git](https://git-scm.com/), [uv](https://docs.astral.sh/uv/) and
[Node.js](https://nodejs.org/) 22.12 or newer.

### 1. Install

```shell
git clone https://github.com/byzakeskin/job-analytics.git
cd job-analytics
uv sync
npm install --prefix frontend
```

### 2. Create the database

```shell
mkdir data
uv run python -c "from backend.database import create_tables; create_tables()"
```

### 3. Add data

The database starts empty. Use one or more of these sources.

**Open jobs.** Run this command again whenever you want to update them:

```shell
uv run python -m backend.update
```

On Windows, you can also update them automatically every day at 10:00:

```shell
powershell -ExecutionPolicy Bypass -File scripts/schedule_update.ps1
```

Add `-Time 18:30` to choose another time. The result of the last automatic update is in
`data/update.log`. To stop the updates, run this command in PowerShell:

```powershell
Unregister-ScheduledTask -TaskName "JobAnalytics update"
```

**LinkedIn dataset.** Download `postings.csv` from
[LinkedIn Job Postings](https://www.kaggle.com/datasets/arshkon/linkedin-job-postings), save it as
`data/raw/postings.csv` and run:

```shell
uv run python -c "from backend.ingest import *; save_postings(read_postings('data/raw/postings.csv'), 'linkedin', False); save_skills()"
```

**Your own file.** Use the **Upload file** page after you start the app. You can try it with
[`examples/postings.csv`](examples/postings.csv).

### 4. Start the app

Start the API in one terminal:

```shell
uv run flask --app main run --debug
```

Start the dashboard in another terminal:

```shell
npm run dev --prefix frontend
```

Then open http://localhost:5173.

## Upload format

| Column | Required | Example |
| --- | --- | --- |
| `title` | Yes | Junior Frontend Developer |
| `description` | Yes | Build web pages with React and CSS. |
| `company` | No | Acme Soft |
| `location` | No | Istanbul, Turkey |
| `experience_level` | No | Entry level |
| `min_salary`, `med_salary`, `max_salary` | No | 120000 |
| `pay_period` | No | YEARLY, MONTHLY, BIWEEKLY, WEEKLY or HOURLY |
| `currency` | No | USD |

Files can be up to 50 MB. A new file replaces the previous one.

## API

| Endpoint | Returns |
| --- | --- |
| `GET /api/skills` | Skills with their number and share of postings |
| `GET /api/levels` | Postings and salaries by level |
| `GET /api/locations` | Postings by city, or by state with `?by=state` |
| `GET /api/companies` | Postings by company |
| `GET /api/related-skills?skill=Python` | Skills requested together with a skill |
| `GET /api/skill-combinations` | Common skill pairs and triples, and a skill matrix |
| `GET /api/jobs` | Open jobs, filtered by `title`, `location`, `skill`, `field` or `level` |
| `POST /api/upload` | Saves an uploaded file |

The first six endpoints accept these filters: `source`, `is_open`, `field`, `level`, `city`,
`state`, `country`, `company` and `technology`. For example:

```text
/api/skills?source=linkedin&level=Junior&technology=Python
```

## Project structure

```text
backend/      data collection, cleaning, skill extraction and analysis
examples/     sample file for the upload page
frontend/     React dashboard
scripts/      daily update task for Windows
main.py       Flask API
```

## Limitations

- Percentages show how often postings mention a skill. They do not show the number of people hired
  or a real skill shortage.
- The LinkedIn postings are from April 2024 and mostly from the United States.
- Open jobs come from 12 selected companies and do not represent the whole market.
- Salaries use only postings that state a salary in US dollars.
- Skills, fields and levels are found with rules, so a few may be wrong or missing.

## Data source

The historical postings come from
[LinkedIn Job Postings](https://www.kaggle.com/datasets/arshkon/linkedin-job-postings) on Kaggle,
shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The dataset is not
included in this repository.

## About

Developed by Beyza Nur Keskin for the Advanced Programming (İleri Programlama) course at Afyon
Kocatepe University.
