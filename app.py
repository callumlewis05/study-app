"""Revision app: a small Flask server for spaced-repetition flashcards.

It serves the single-page front end, the subjects / courses / cards (editable when signed in),
the French grammar and verb material, and keeps each account's progress in sync between devices.
Run it with ``python app.py`` (set HOST=0.0.0.0 to use it from other devices on your network).
"""

import json
import os
import re
import secrets
import sqlite3
import time
from datetime import timedelta
from functools import wraps

from flask import Flask, g, jsonify, render_template, request, session
from werkzeug.security import check_password_hash, generate_password_hash

import database
import practice
import practice_es
from grammar import GRAMMAR
from spanish import lessons_for_display

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE_DIR, "progress.db"))
USERNAME_RE = re.compile(r"^[A-Za-z0-9_.-]{3,32}$")
SPEECH_LANG_RE = re.compile(r"^([a-z]{2,3}(-[A-Z]{2})?)?$")  # e.g. "fr-FR", "de", or "" for none
THEMES = {"", "france", "spain", "teal", "plum"}  # subject colour themes; the colours are in app.css
ROADMAPS = {"spanish": lessons_for_display()}  # built-in roadmaps, by the id stored in subjects.roadmap
# Verb practice material per language, for the Verbs tab (French subject, and the Spanish roadmap subject).
VERB_PRACTICE = {
    "fr": {"verbs": practice.VERBS, "groups": practice.VERB_GROUPS},
    "es": {"verbs": practice_es.VERBS, "groups": practice_es.VERB_GROUPS, "tense_notes": practice_es.TENSE_NOTES},
}
PASSWORD_LENGTH = (8, 200)


def _secret_key():
    """A random key, created once and kept next to the app, so logins survive restarts."""
    if os.environ.get("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    path = os.path.join(BASE_DIR, ".secret_key")
    if not os.path.exists(path):
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w") as f:
            f.write(secrets.token_hex(32))
    with open(path) as f:
        return f.read().strip()


app = Flask(__name__)
app.config.update(
    SECRET_KEY=_secret_key(),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    PERMANENT_SESSION_LIFETIME=timedelta(days=180),
    MAX_CONTENT_LENGTH=5 * 1024 * 1024,
    TEMPLATES_AUTO_RELOAD=True,
)
database.init_db(DB_PATH)


# ───────────────────────── request helpers ─────────────────────────
def db():
    """One database connection per request, closed automatically afterwards."""
    if "db" not in g:
        g.db = database.connect(DB_PATH)
    return g.db


@app.teardown_appcontext
def _close_db(_exc):
    conn = g.pop("db", None)
    if conn is not None:
        conn.close()


def error(message, status):
    return jsonify(error=message), status


def json_body():
    """Only accept JSON bodies: browsers can't send these cross-site without CORS, which blocks CSRF."""
    if not request.is_json:
        return None
    body = request.get_json(silent=True)
    return body if isinstance(body, dict) else None


def current_user():
    uid = session.get("uid")
    if uid is None:
        return None
    row = db().execute("SELECT id, username FROM users WHERE id = ?", (uid,)).fetchone()
    if row is None:
        session.clear()
    return row


def login_required(view):
    """Pass the signed-in user to the view, or answer 401."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        user = current_user()
        if user is None:
            return error("Please sign in.", 401)
        return view(user, *args, **kwargs)

    return wrapper


def json_required(view):
    """Reject requests whose body isn't a JSON object (see json_body)."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        body = json_body()
        if body is None:
            return error("Expected JSON.", 415)
        return view(body, *args, **kwargs)

    return wrapper


def start_session(user_id):
    session.clear()
    session["uid"] = user_id
    session.permanent = True


def text_field(value, limit, *, allow_empty=False):
    """Trimmed text with runs of whitespace collapsed, or None if it's empty (unless allowed) or too long."""
    text = " ".join(str(value if value is not None else "").split())
    if len(text) > limit or (not text and not allow_empty):
        return None
    return text


# ───────────────────────── pages & content ─────────────────────────
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/data")
def api_data():
    conn = db()
    subjects = [dict(row) for row in conn.execute("SELECT * FROM subjects ORDER BY id")]
    courses = [dict(row) for row in conn.execute("SELECT id, subject, title, lesson, number FROM courses ORDER BY id")]
    cards = [dict(row) for row in conn.execute("SELECT id, course, front, back FROM cards ORDER BY course, id")]
    return jsonify(
        subjects=subjects,
        courses=courses,
        cards=cards,
        roadmaps=ROADMAPS,
        grammar=GRAMMAR,
        verb_practice=VERB_PRACTICE,
    )


# ───────────────────────── editing subjects ─────────────────────────
SUBJECT_FIELDS = {  # field: (maximum length, may be empty)
    "name": (60, False),
    "front_label": (30, False),
    "back_label": (30, False),
    "speech_lang": (12, True),
    "special_chars": (120, True),
    "theme": (20, True),
}


def subject_fields(body, current=None):
    """Validate a new or edited subject; returns (fields, error message)."""
    fields = {}
    for name, (limit, allow_empty) in SUBJECT_FIELDS.items():
        value = text_field(body.get(name, (current or {}).get(name, "")), limit, allow_empty=allow_empty)
        if value is None:
            return None, f"The {name.replace('_', ' ')} is needed (up to {limit} characters)."
        fields[name] = value
    if not SPEECH_LANG_RE.match(fields["speech_lang"]):
        return None, "Choose a pronunciation language from the list."
    if fields["theme"] not in THEMES:
        return None, "Choose a colour theme from the list."
    return fields, None


def find_subject(subject_id):
    return db().execute("SELECT * FROM subjects WHERE id = ?", (subject_id,)).fetchone()


@app.post("/api/subjects")
@login_required
@json_required
def add_subject(body, user):
    fields, message = subject_fields(
        {"front_label": "Question", "back_label": "Answer", "speech_lang": "", "special_chars": "", "theme": "", **body}
    )
    if message:
        return error(message, 400)
    columns = ", ".join(fields)
    placeholders = ", ".join("?" for _ in fields)
    cur = db().execute(f"INSERT INTO subjects ({columns}) VALUES ({placeholders})", tuple(fields.values()))
    db().commit()
    return jsonify(subject=dict(find_subject(cur.lastrowid)))


@app.patch("/api/subjects/<int:subject_id>")
@login_required
@json_required
def edit_subject(body, user, subject_id):
    subject = find_subject(subject_id)
    if subject is None:
        return error("That subject no longer exists.", 404)
    if subject["kind"] == "french":
        return error("The French subject is built in, so its settings can't be changed.", 400)
    fields, message = subject_fields(body, dict(subject))
    if message:
        return error(message, 400)
    assignments = ", ".join(f"{name} = ?" for name in fields)
    db().execute(f"UPDATE subjects SET {assignments} WHERE id = ?", (*fields.values(), subject_id))
    db().commit()
    return jsonify(subject=dict(find_subject(subject_id)))


@app.delete("/api/subjects/<int:subject_id>")
@login_required
@json_required
def delete_subject(body, user, subject_id):
    subject = find_subject(subject_id)
    if subject is not None and subject["kind"] == "french":
        return error("The French subject is built in and can't be deleted.", 400)
    db().execute("DELETE FROM subjects WHERE id = ?", (subject_id,))  # its courses and cards go with it
    db().commit()
    return jsonify(ok=True)


# ───────────────────────── editing courses ─────────────────────────
def find_course(course_id):
    if not isinstance(course_id, int):
        return None
    return db().execute("SELECT id, subject, title, lesson, number FROM courses WHERE id = ?", (course_id,)).fetchone()


@app.post("/api/courses")
@login_required
@json_required
def add_course(body, user):
    title = text_field(body.get("title"), 100)
    if title is None:
        return error("Give the course a name (up to 100 characters).", 400)
    subject_id = body.get("subject")
    if not isinstance(subject_id, int) or find_subject(subject_id) is None:
        return error("That subject no longer exists.", 404)
    number = None
    if subject_id == database.FRENCH_SUBJECT_ID:  # French courses are numbered like the handouts: the next one
        number = db().execute("SELECT COALESCE(MAX(number), 0) + 1 FROM courses WHERE subject = ?", (subject_id,))
        number = number.fetchone()[0]
    cur = db().execute("INSERT INTO courses (subject, title, number) VALUES (?, ?, ?)", (subject_id, title, number))
    db().commit()
    return jsonify(course={"id": cur.lastrowid, "subject": subject_id, "title": title, "lesson": "", "number": number})


@app.patch("/api/courses/<int:course_id>")
@login_required
@json_required
def rename_course(body, user, course_id):
    title = text_field(body.get("title"), 100)
    if title is None:
        return error("Give the course a name (up to 100 characters).", 400)
    course = find_course(course_id)
    if course is None:
        return error("That course no longer exists.", 404)
    db().execute("UPDATE courses SET title = ? WHERE id = ?", (title, course_id))
    db().commit()
    return jsonify(course={**dict(course), "title": title})


@app.delete("/api/courses/<int:course_id>")
@login_required
@json_required
def delete_course(body, user, course_id):
    db().execute("DELETE FROM courses WHERE id = ?", (course_id,))  # its cards go with it (ON DELETE CASCADE)
    db().commit()
    return jsonify(ok=True)


# ───────────────────────── editing cards ─────────────────────────
def card_fields(body, current=None):
    """Validate a new or edited card; returns (fields, error message)."""
    current = current or {}
    course = find_course(body.get("course", current.get("course")))
    front = text_field(body.get("front", current.get("front")), 200)
    back = text_field(body.get("back", current.get("back")), 200)
    if course is None:
        return None, "Choose a course for the card."
    if current and course["subject"] != find_course(current["course"])["subject"]:
        return None, "Cards can only be moved between courses of the same subject."
    if front is None or back is None:
        return None, "Both sides of the card are needed (up to 200 characters each)."
    return {"course": course["id"], "front": front, "back": back}, None


def save_card(sql, params, card):
    """Run an insert / update, turning a duplicate into a friendly message."""
    try:
        cur = db().execute(sql, params)
        db().commit()
    except sqlite3.IntegrityError:
        return None, error("“" + card["front"] + "” is already in that course.", 409)
    return cur, None


@app.post("/api/cards")
@login_required
@json_required
def add_card(body, user):
    card, message = card_fields(body)
    if message:
        return error(message, 400)
    cur, failure = save_card(
        "INSERT INTO cards (course, front, back) VALUES (?, ?, ?)", (card["course"], card["front"], card["back"]), card
    )
    if failure:
        return failure
    return jsonify(card={"id": cur.lastrowid, **card})


@app.patch("/api/cards/<int:card_id>")
@login_required
@json_required
def edit_card(body, user, card_id):
    row = db().execute("SELECT course, front, back FROM cards WHERE id = ?", (card_id,)).fetchone()
    if row is None:
        return error("That card no longer exists.", 404)
    card, message = card_fields(body, dict(row))
    if message:
        return error(message, 400)
    _, failure = save_card(
        "UPDATE cards SET course = ?, front = ?, back = ? WHERE id = ?",
        (card["course"], card["front"], card["back"], card_id),
        card,
    )
    if failure:
        return failure
    return jsonify(card={"id": card_id, **card})


@app.delete("/api/cards/<int:card_id>")
@login_required
@json_required
def delete_card(body, user, card_id):
    db().execute("DELETE FROM cards WHERE id = ?", (card_id,))
    db().commit()
    return jsonify(ok=True)


# ───────────────────────── accounts ─────────────────────────
def password_ok(password):
    return PASSWORD_LENGTH[0] <= len(password) <= PASSWORD_LENGTH[1]


@app.post("/api/signup")
@json_required
def signup(body):
    username = str(body.get("username", "")).strip()
    password = str(body.get("password", ""))
    if not USERNAME_RE.match(username):
        return error("Usernames are 3–32 characters: letters, numbers, dots, dashes or underscores.", 400)
    if not password_ok(password):
        return error("Passwords need at least 8 characters.", 400)
    try:
        cur = db().execute(
            "INSERT INTO users (username, pw_hash, created) VALUES (?, ?, ?)",
            (username, generate_password_hash(password), int(time.time())),
        )
        db().commit()
    except sqlite3.IntegrityError:
        return error("That username is taken.", 409)
    start_session(cur.lastrowid)
    return jsonify(user={"username": username})


@app.post("/api/login")
@json_required
def login(body):
    username = str(body.get("username", "")).strip()
    password = str(body.get("password", ""))
    row = db().execute("SELECT id, username, pw_hash FROM users WHERE username = ?", (username,)).fetchone()
    if row is None or not check_password_hash(row["pw_hash"], password):
        time.sleep(0.5)  # slow down password guessing
        return error("Wrong username or password.", 401)
    start_session(row["id"])
    return jsonify(user={"username": row["username"]})


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True)


@app.get("/api/me")
def me():
    user = current_user()
    return jsonify(user={"username": user["username"]} if user else None)


def password_matches(user, password):
    row = db().execute("SELECT pw_hash FROM users WHERE id = ?", (user["id"],)).fetchone()
    return check_password_hash(row["pw_hash"], str(password))


@app.post("/api/password")
@login_required
@json_required
def change_password(body, user):
    if not password_matches(user, body.get("current", "")):
        return error("Your current password is wrong.", 401)
    new_password = str(body.get("new", ""))
    if not password_ok(new_password):
        return error("Passwords need at least 8 characters.", 400)
    db().execute("UPDATE users SET pw_hash = ? WHERE id = ?", (generate_password_hash(new_password), user["id"]))
    db().commit()
    return jsonify(ok=True)


@app.post("/api/delete-account")
@login_required
@json_required
def delete_account(body, user):
    if not password_matches(user, body.get("password", "")):
        return error("Wrong password.", 401)
    db().execute("DELETE FROM users WHERE id = ?", (user["id"],))
    db().commit()
    session.clear()
    return jsonify(ok=True)


# ───────────────────────── progress sync ─────────────────────────
# The browser merges its local state with the stored copy and writes back the result.
# `rev` is a simple optimistic lock: a write based on an old revision is rejected,
# and the browser fetches, re-merges and tries again.
@app.get("/api/progress")
@login_required
def get_progress(user):
    row = db().execute("SELECT data, rev FROM progress WHERE user_id = ?", (user["id"],)).fetchone()
    if row is None:
        return jsonify(data=None, rev=0)
    return jsonify(data=json.loads(row["data"]), rev=row["rev"])


@app.put("/api/progress")
@login_required
def put_progress(user):
    body = json_body()
    if body is None or not isinstance(body.get("data"), dict):
        return error("Expected JSON with a data object.", 400)
    base_rev = body.get("rev", 0)
    conn = db()
    conn.execute("BEGIN IMMEDIATE")  # lock so the revision check and the write are atomic
    row = conn.execute("SELECT rev FROM progress WHERE user_id = ?", (user["id"],)).fetchone()
    current_rev = row["rev"] if row else 0
    if base_rev != current_rev:
        conn.rollback()
        return error("conflict", 409)
    conn.execute(
        "INSERT INTO progress (user_id, data, rev, updated) VALUES (?, ?, ?, ?) "
        "ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, rev = excluded.rev, updated = excluded.updated",
        (user["id"], json.dumps(body["data"], ensure_ascii=False), current_rev + 1, int(time.time())),
    )
    conn.commit()
    return jsonify(rev=current_rev + 1)


if __name__ == "__main__":
    # Set HOST=0.0.0.0 to reach the app from other devices on your network (and DEBUG=0 when you do).
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", 5001)),
        debug=os.environ.get("DEBUG", "1") == "1",
    )
