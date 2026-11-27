"""SQLite storage: accounts, synced progress, and the editable subjects / courses / cards.

The schema version lives in SQLite's ``user_version``. Older databases are migrated in place
the first time the app starts, so no progress or edited cards are lost:

* version 0: the French-only app, with ``courses(n, title)`` and ``words(id, c, fr, en)``
* version 1: subjects; ``courses(id, subject, title)`` and ``cards(id, course, front, back)``
* version 2: subject colour themes and roadmaps, courses linked to roadmap lessons, and the
  built-in Spanish subject (added once; if you delete it, it stays deleted)
* version 3: the Spanish roadmap's A1–A2 refresher lessons, added to an existing Spanish subject
* version 4: Spanish course titles without the old lesson numbers ("B1 · 1. Contar…" → "B1 · Contar…")
* version 5: a display number for courses, so French courses keep the handouts' numbers (Cours 18…)
  even though ids 18+ were taken by Spanish lessons; and Cours 18 itself
"""

import re
import sqlite3

import spanish
from data import FRENCH_VOCAB

SCHEMA_VERSION = 5

# The built-in French subject. Its course numbers match the course handouts, and the grammar
# notes and saved progress refer to them, so it always has id 1 and can't be deleted.
FRENCH_SUBJECT_ID = 1
FRENCH_SUBJECT = {
    "id": FRENCH_SUBJECT_ID,
    "name": "French",
    "kind": "french",
    "front_label": "Français",
    "back_label": "English",
    "speech_lang": "fr-FR",
    "special_chars": "é è ê ë à â ç î ï ô û ù œ",
    "theme": "france",
}

# The Spanish subject is an ordinary subject (it can be edited or deleted) with a built-in roadmap.
SPANISH_SUBJECT = {
    "name": "Spanish",
    "kind": "cards",
    "front_label": "Español",
    "back_label": "English",
    "speech_lang": "es-ES",
    "special_chars": "á é í ó ú ñ ü ¿ ¡",
    "theme": "spain",
    "roadmap": "spanish",
}

ACCOUNT_TABLES = """
    CREATE TABLE IF NOT EXISTS users (
        id       INTEGER PRIMARY KEY,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        pw_hash  TEXT NOT NULL,
        created  INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS progress (
        user_id  INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        data     TEXT NOT NULL,
        rev      INTEGER NOT NULL DEFAULT 0,
        updated  INTEGER NOT NULL
    );
"""

# AUTOINCREMENT ids are never reused, so a new course can't inherit an old one's progress
# (progress is stored under "course id|front text") or the grammar notes of a deleted course.
SUBJECTS_TABLE = """
    CREATE TABLE IF NOT EXISTS subjects (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        name          TEXT NOT NULL,
        kind          TEXT NOT NULL DEFAULT 'cards',     -- 'french' (built in) or 'cards'
        front_label   TEXT NOT NULL DEFAULT 'Question',
        back_label    TEXT NOT NULL DEFAULT 'Answer',
        speech_lang   TEXT NOT NULL DEFAULT '',          -- language read aloud for the front, e.g. 'fr-FR'
        special_chars TEXT NOT NULL DEFAULT '',          -- buttons shown when typing the front side
        theme         TEXT NOT NULL DEFAULT '',          -- colour theme, e.g. 'spain'; '' for the default
        roadmap       TEXT NOT NULL DEFAULT ''           -- built-in roadmap shown in a Roadmap tab, e.g. 'spanish'
    );
"""
CONTENT_TABLES = """
    CREATE TABLE IF NOT EXISTS courses (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        subject INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        title   TEXT NOT NULL,
        lesson  TEXT NOT NULL DEFAULT '',                -- the roadmap lesson this course belongs to, if any
        number  INTEGER                                  -- the number shown for it (French: the handout's number)
    );
    CREATE TABLE IF NOT EXISTS cards (
        id     INTEGER PRIMARY KEY,
        course INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        front  TEXT NOT NULL,
        back   TEXT NOT NULL,
        UNIQUE (course, front)
    );
"""


def connect(path):
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db(path):
    """Create missing tables, migrate an older schema and add the built-in subjects."""
    with sqlite3.connect(path) as conn:
        version = conn.execute("PRAGMA user_version").fetchone()[0]
        conn.executescript(ACCOUNT_TABLES + SUBJECTS_TABLE)
        if version < 1:
            _migrate_from_french_only(conn)
        conn.executescript(CONTENT_TABLES)
        _add_column(conn, "courses", "number", "INTEGER")  # needed by every step below (version 5)
        if version < 2:
            _add_themes_and_roadmaps(conn)
        _ensure_french_subject(conn)
        if version < 2:
            _add_spanish_subject(conn)
        if version < 3:
            _add_refresher_lessons(conn)
        if version < 4:
            _tidy_roadmap_titles(conn)
        if version < 5:
            _add_course_numbers(conn)
        conn.execute(f"PRAGMA user_version = {SCHEMA_VERSION}")


def _tables(conn):
    return {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}


def _columns(conn, table):
    return {row[1] for row in conn.execute(f"PRAGMA table_info({table})")}


def _add_column(conn, table, column, definition):
    if column not in _columns(conn, table):
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")


def _insert_subject(conn, subject):
    """Insert a subject (only the columns the table has), returning its id."""
    fields = {name: value for name, value in subject.items() if name in _columns(conn, "subjects")}
    columns = ", ".join(fields)
    placeholders = ", ".join("?" for _ in fields)
    cur = conn.execute(f"INSERT OR IGNORE INTO subjects ({columns}) VALUES ({placeholders})", tuple(fields.values()))
    return cur.lastrowid


def _add_course(conn, subject_id, title, cards, *, course_id=None, lesson="", number=None):
    cur = conn.execute(
        "INSERT INTO courses (id, subject, title, lesson, number) VALUES (?, ?, ?, ?, ?)",
        (course_id, subject_id, title, lesson, number),
    )
    conn.executemany(
        "INSERT OR IGNORE INTO cards (course, front, back) VALUES (?, ?, ?)",
        [(cur.lastrowid, front, back) for front, back in cards],
    )


def _migrate_from_french_only(conn):
    """Version 0 → 1: file the existing courses under French and give the columns clearer names."""
    tables = _tables(conn)
    if "courses" in tables and "subject" not in _columns(conn, "courses"):
        _insert_subject(conn, FRENCH_SUBJECT)
        conn.execute("ALTER TABLE courses RENAME COLUMN n TO id")
        # Foreign keys are off on this connection, which SQLite requires for adding a referencing column.
        conn.execute(
            f"ALTER TABLE courses ADD COLUMN subject INTEGER NOT NULL DEFAULT {FRENCH_SUBJECT_ID} "
            "REFERENCES subjects(id) ON DELETE CASCADE"
        )
    if "words" in tables:
        conn.execute("ALTER TABLE words RENAME TO cards")
        conn.execute("ALTER TABLE cards RENAME COLUMN c TO course")
        conn.execute("ALTER TABLE cards RENAME COLUMN fr TO front")
        conn.execute("ALTER TABLE cards RENAME COLUMN en TO back")


def _add_themes_and_roadmaps(conn):
    """Version 1 → 2: colour themes and roadmaps for subjects, lesson links for courses."""
    _add_column(conn, "subjects", "theme", "TEXT NOT NULL DEFAULT ''")
    _add_column(conn, "subjects", "roadmap", "TEXT NOT NULL DEFAULT ''")
    _add_column(conn, "courses", "lesson", "TEXT NOT NULL DEFAULT ''")
    conn.execute(
        "UPDATE subjects SET theme = ? WHERE id = ? AND theme = ''", (FRENCH_SUBJECT["theme"], FRENCH_SUBJECT_ID)
    )


def _ensure_french_subject(conn):
    """Add the French subject and its courses the first time only. If it already exists, leave it:
    the user may have deliberately deleted some of its courses."""
    if conn.execute("SELECT 1 FROM subjects WHERE id = ?", (FRENCH_SUBJECT_ID,)).fetchone():
        return
    _insert_subject(conn, FRENCH_SUBJECT)
    for course_id, (title, cards) in FRENCH_VOCAB.items():
        _add_course(conn, FRENCH_SUBJECT_ID, title, cards, course_id=course_id, number=course_id)


def _add_spanish_subject(conn):
    """Add the Spanish subject with one course per roadmap lesson (once, when upgrading to version 2)."""
    if conn.execute("SELECT 1 FROM subjects WHERE roadmap = ?", (SPANISH_SUBJECT["roadmap"],)).fetchone():
        return
    subject_id = _insert_subject(conn, SPANISH_SUBJECT)
    for lesson in spanish.LESSONS:
        _add_course(conn, subject_id, f"{lesson['level']} · {lesson['title']}", lesson["cards"], lesson=lesson["id"])


def _add_refresher_lessons(conn):
    """Version 2 → 3: add the A1–A2 lessons to a Spanish subject created before they existed."""
    row = conn.execute("SELECT id FROM subjects WHERE roadmap = ?", (SPANISH_SUBJECT["roadmap"],)).fetchone()
    if row is None:
        return  # the Spanish subject was deleted
    have = {lesson for (lesson,) in conn.execute("SELECT lesson FROM courses WHERE subject = ?", (row[0],))}
    for lesson in spanish.LESSONS:
        if lesson["level"] in ("A1", "A2") and lesson["id"] not in have:
            _add_course(conn, row[0], f"{lesson['level']} · {lesson['title']}", lesson["cards"], lesson=lesson["id"])


def _tidy_roadmap_titles(conn):
    """Version 3 → 4: early Spanish courses were titled "B1 · 1. Contar el pasado"; the numbers no longer
    match the lesson order now that the A1–A2 refresher comes first. Titles the user renamed are left alone."""
    titles = {lesson["id"]: f"{lesson['level']} · {lesson['title']}" for lesson in spanish.LESSONS}
    numbered = re.compile(r"^(A1|A2|B1|B2) · \d+\. ")
    for course_id, lesson, title in conn.execute("SELECT id, lesson, title FROM courses WHERE lesson != ''").fetchall():
        if lesson in titles and numbered.sub(r"\1 · ", title) == titles[lesson] and title != titles[lesson]:
            conn.execute("UPDATE courses SET title = ? WHERE id = ?", (titles[lesson], course_id))


def _add_course_numbers(conn):
    """Version 4 → 5: number the French courses after the handouts, and add any new handout's course
    (e.g. Cours 18) that isn't there yet. Course ids stay as they are, since progress is stored under them."""
    conn.execute("UPDATE courses SET number = id WHERE subject = ? AND number IS NULL", (FRENCH_SUBJECT_ID,))
    if not conn.execute("SELECT 1 FROM subjects WHERE id = ?", (FRENCH_SUBJECT_ID,)).fetchone():
        return
    have = {number for (number,) in conn.execute("SELECT number FROM courses WHERE subject = ?", (FRENCH_SUBJECT_ID,))}
    newest = max(have, default=0)
    for number, (title, cards) in FRENCH_VOCAB.items():
        if number > newest:  # only handouts newer than the database; deleted courses stay deleted
            _add_course(conn, FRENCH_SUBJECT_ID, title, cards, number=number)
