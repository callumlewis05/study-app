# Révisions

A spaced-repetition revision app. Pick a subject on the home page and study its flashcards; the built-in
**French** subject also has verb conjugation, numbers & time, and grammar practice.

## Running it

```sh
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python app.py            # http://127.0.0.1:5000
HOST=0.0.0.0 DEBUG=0 .venv/bin/python app.py   # reachable from other devices on your network
```

Progress is kept in the browser and, when signed in, synced to the server. Adding your own subjects
and editing cards needs an account.

## How it's organised

| File                                          | What it does                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------------ |
| `app.py`                                      | Flask server: pages, content API (subjects, courses, cards), accounts, progress sync |
| `database.py`                                 | SQLite schema, in-place migrations, seeding the French course on first run           |
| `data.py`                                     | The starting French vocabulary (copied into the database once)                       |
| `grammar.py`                                  | French grammar notes for the Grammar tab                                             |
| `practice_es.py`                              | Spanish verb conjugation engine and tables for the Spanish Verbs tab                 |
| `practice.py`                                 | French verb tables for the Verbs tab                                                 |
| `spanish.py`                                  | The Spanish A2 → B2 roadmap: lessons, grammar notes, speaking tasks and cards        |
| `static/js/main.js`                           | Entry point: loads content and connects the tabs                                     |
| `static/js/shell.js`                          | Header, tab bar, moving between subjects                                             |
| `static/js/state.js`                          | Progress & settings (localStorage), and the loaded content                           |
| `static/js/srs.js`                            | The spaced-repetition scheduler                                                      |
| `static/js/answers.js`                        | Checking typed answers                                                               |
| `static/js/flashcards.js`                     | Flashcards tab: setup, study session, summary                                        |
| `static/js/editor.js`                         | Editing subjects, courses and cards                                                  |
| `static/js/roadmap.js`                        | Roadmap tab (subjects with a built-in roadmap, e.g. Spanish)                         |
| `static/js/home.js`                           | The subject picker                                                                   |
| `static/js/progress.js`                       | Progress tab                                                                         |
| `static/js/verbs.js`, `numbers.js`            | Verbs and Numbers & time tabs, for French and Spanish                                |
| `static/js/numbers-fr.js`, `numbers-es.js`    | French and Spanish number / time rules                                               |
| `static/js/grammar.js`                        | The French Grammar tab                                                               |
| `static/js/sync.js`                           | Accounts and merging progress between devices                                        |
| `static/js/speech.js`, `util.js`, `events.js` | Pronunciation, shared helpers, change notifications                                  |

Progress for a card is stored under `"<course id>|<front text>"`, so editing a card's front or moving it
to another course carries its progress across (the editor does this for you).

## Checking the code

```sh
.venv/bin/pip install -r requirements-dev.txt
npm install
npm run lint     # ESLint + Prettier (JavaScript, HTML, CSS) and ruff (Python)
npm run format   # fix formatting
npm test         # scheduler, answer checking, numbers, settings upgrade and Spanish verb tests
```
