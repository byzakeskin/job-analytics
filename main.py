from flask import Flask, Response, request

from backend.analysis import (
    company_summary,
    level_summary,
    load_postings,
    location_summary,
    related_skills,
    skill_combinations,
    skill_demand,
    skill_matrix,
)
from backend.jobs import search_jobs
from backend.upload import save_upload

FILTERS = ["source", "field", "level", "city", "state", "country", "company", "technology"]
JOB_FILTERS = ["title", "location", "skill", "field", "level"]
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 50 * 1024 * 1024


def filtered_postings():
    filters = {name: request.args[name] for name in FILTERS if request.args.get(name)}
    if request.args.get("is_open") == "true":
        filters["is_open"] = True
    return load_postings(**filters)


def without_selected(table, column):
    technology = request.args.get("technology")
    if not technology or table.empty:
        return table
    return table[table[column] != technology]


def json_response(table):
    return Response(table.to_json(orient="records"), mimetype="application/json")


@app.route("/")
def index():
    return "<h1>JobAnalytics</h1>"


@app.route("/api/skills")
def skills():
    demand = skill_demand(filtered_postings())
    return json_response(without_selected(demand, "skill"))


@app.route("/api/levels")
def levels():
    return json_response(level_summary(filtered_postings()))


@app.route("/api/locations")
def locations():
    by = "state" if request.args.get("by") == "state" else "city"
    return json_response(location_summary(filtered_postings(), by=by))


@app.route("/api/companies")
def companies():
    return json_response(company_summary(filtered_postings()))


@app.route("/api/related-skills")
def related():
    skill = request.args.get("skill", "")
    rules = related_skills(filtered_postings(), skill)
    return json_response(without_selected(rules, "target"))


@app.route("/api/skill-combinations")
def combinations():
    postings = filtered_postings()
    return {
        "pairs": skill_combinations(postings, size=2),
        "triples": skill_combinations(postings, size=3),
        "matrix": skill_matrix(postings),
    }


@app.route("/api/jobs")
def jobs():
    filters = {name: request.args.get(name, "").strip() for name in JOB_FILTERS}
    return search_jobs(**filters)


@app.route("/api/upload", methods=["POST"])
def upload():
    file = request.files.get("file")
    if file is None:
        return {"error": "No file selected."}, 400

    try:
        return save_upload(file)
    except ValueError as error:
        return {"error": str(error)}, 400
