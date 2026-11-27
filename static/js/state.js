/*
 * Two kinds of state live here:
 *
 * 1. `state`: the user's progress and settings. It is saved in localStorage and, when signed in,
 *    merged with the copy on the server (see sync.js). Its top-level keys are shared with older
 *    versions of the app and with other devices, so they keep their original short names:
 *      cards    review record per card, keyed by cardKey() (see srs.js)
 *      days     number of ratings per day, keyed "YYYY-MM-DD"
 *      gram     French grammar topics marked as understood: title → timestamp (negative = unmarked)
 *      verbs    French verb practice: infinitive → { r: right, w: wrong, m: modified }
 *      prac     numbers & time practice: exercise → { r, w, m }
 *      lessons  roadmap lessons marked complete: lesson id → timestamp (negative = unmarked)
 *      resetAt  when progress was last reset; anything older is discarded when merging
 *      owner    the account this browser's progress belongs to
 *      settings this browser's preferences (not merged between devices)
 *
 * 2. `content`: subjects, courses, cards and the French grammar / verb material from the server.
 */
import { DAY } from './util.js';
import { blankRecord } from './srs.js';

const STORAGE_KEY = 'frk2'; // the name from the French-only version, so existing progress still loads
const LEGACY_STORAGE_KEY = 'frk'; // the first version, which only stored known / missed lists

export function defaultSettings() {
  return {
    subject: null, // the subject being studied; null shows the subject picker
    tab: 'study',
    courses: {}, // per subject id: the selected course ids, or null for all of them
    studyMode: 'smart',
    direction: 'front', // 'front' shows the front and asks for the back, 'back' the reverse, or 'mix'
    answerBy: 'flip', // 'flip' or 'type'
    newPerSession: 20, // 0 = no limit
    cardsPerSession: 0, // 0 = no limit
    autoSpeak: false,
    wordSort: 'course',
    practice: { fr: defaultPracticeSettings('fr'), es: defaultPracticeSettings('es') }, // Verbs and Numbers tabs
  };
}

/** Settings for the Verbs and Numbers & time tabs, per language ('fr' or 'es'). */
export function defaultPracticeSettings(language) {
  return {
    verbGroups: language === 'es' ? ['ar', 'er', 'ir', 'stem', 'irr'] : ['er', 'ir', 're', 'irr'],
    verbTenses: ['pres'],
    includeReflexive: true,
    includeSpellingChanges: true, // French only: -er verbs like manger, acheter
    verbMode: 'quiz', // 'quiz' (one form) or 'table'
    verbFocus: '', // one infinitive to drill, or '' for any
    numberExercise: 'n-write',
    numberRange: 'mix',
    acceptSwissNumbers: true, // French only: septante, huitante, nonante
    timeStyle: 'any', // 'any', 'everyday' or 'official'
  };
}
const PRACTICE_SETTING_NAMES = Object.keys(defaultPracticeSettings('fr'));

/** The practice settings for a language, creating them if missing. */
export function practiceSettings(language) {
  const all = (state.settings.practice ??= {});
  all[language] = { ...defaultPracticeSettings(language), ...(all[language] ?? {}) };
  return all[language];
}

export function freshState() {
  return {
    cards: {},
    days: {},
    gram: {},
    verbs: {},
    prac: {},
    lessons: {},
    resetAt: 0,
    owner: null,
    settings: defaultSettings(),
  };
}

export let state = freshState();

export function replaceState(next) {
  state = next;
}

/* ───────── settings from older versions ───────── */

// Old short setting names → current names.
const RENAMED_SETTINGS = {
  mode: 'studyMode',
  dir: 'direction',
  ans: 'answerBy',
  newLim: 'newPerSession',
  cardLim: 'cardsPerSession',
  speak: 'autoSpeak',
  wsort: 'wordSort',
  vg: 'verbGroups',
  vt: 'verbTenses',
  vrefl: 'includeReflexive',
  vspell: 'includeSpellingChanges',
  vmode: 'verbMode',
  vverb: 'verbFocus',
  nex: 'numberExercise',
  nrange: 'numberRange',
  nswiss: 'acceptSwissNumbers',
  tstyle: 'timeStyle',
};
const FRENCH_SUBJECT_ID = 1;

function upgradeSettings(saved) {
  if (!saved.set) return saved.settings ?? {};
  // The French-only version kept settings under `set`, with short names.
  const old = saved.set;
  const settings = {};
  for (const [name, value] of Object.entries(old)) settings[RENAMED_SETTINGS[name] ?? name] = value;
  settings.direction = { fr: 'front', en: 'back' }[old.dir] ?? old.dir ?? 'front';
  settings.courses = { [FRENCH_SUBJECT_ID]: old.courses ?? null };
  settings.subject = null; // open on the new subject picker the first time
  return settings;
}

/** Before Spanish had verbs and numbers, the French practice settings sat at the top level of the settings. */
function nestPracticeSettings(settings) {
  const french = { ...defaultPracticeSettings('fr'), ...(settings.practice?.fr ?? {}) };
  for (const name of PRACTICE_SETTING_NAMES) {
    if (name in settings) {
      french[name] = settings[name];
      delete settings[name];
    }
  }
  settings.practice = {
    ...settings.practice,
    fr: french,
    es: { ...defaultPracticeSettings('es'), ...(settings.practice?.es ?? {}) },
  };
  return settings;
}

/** Fill in anything missing from saved state (older versions, or a partial import). */
export function withDefaults(saved) {
  const fresh = freshState();
  const { set: _oldSettings, ...rest } = saved;
  const settings = nestPracticeSettings({ ...fresh.settings, ...upgradeSettings(saved) });
  return { ...fresh, ...rest, settings };
}

/* ───────── saving ───────── */

let afterSave = () => {};

/** Register what to do after every save (sync.js uses this to schedule a sync). */
export function onSave(callback) {
  afterSave = callback;
}

export function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked (private browsing); progress still works for this visit.
  }
}

export function save() {
  saveLocal();
  afterSave();
}

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) {
      state = withDefaults(saved);
      return;
    }
    const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || 'null');
    if (legacy) importLegacyLists(legacy);
  } catch {
    // Unreadable storage: start fresh rather than fail to load.
  }
}

function importLegacyLists(legacy) {
  const now = Date.now();
  for (const key of legacy.known ?? []) {
    state.cards[key] = { ...blankRecord(), s: 'review', ivl: 3, due: now + 3 * DAY, reps: 1, last: 3, lr: now };
  }
  for (const key of legacy.missed ?? []) {
    state.cards[key] = { ...blankRecord(), s: 'learn', ease: 2.3, due: now, reps: 1, lapses: 1, last: 1, lr: now };
  }
  save();
}

/* ───────── content: subjects, courses and cards ───────── */

export const content = { subjects: [], courses: [], cards: [], roadmaps: {}, grammar: [], verbPractice: {} };
const index = { subjects: new Map(), courses: new Map(), cards: new Map() };

/** Progress is stored under "course id|front text", so renaming a card's front moves its progress. */
export const cardKey = (card) => `${card.course}|${card.front}`;

export function setContent(data) {
  Object.assign(content, {
    subjects: data.subjects,
    courses: data.courses,
    cards: data.cards,
    grammar: data.grammar,
    verbPractice: data.verb_practice ?? {},
    roadmaps: data.roadmaps ?? {},
  });
  reindex();
}

/** Re-sort and rebuild the lookups after content changes. */
export function reindex() {
  content.subjects.sort((a, b) => a.id - b.id);
  // Roadmap courses follow the roadmap's lesson order (lessons added later still slot in at the right place).
  const lessonOrder = new Map();
  for (const roadmap of Object.values(content.roadmaps)) {
    roadmap.lessons.forEach((lesson, position) => lessonOrder.set(lesson.id, position));
  }
  const position = (course) => lessonOrder.get(course.lesson) ?? Infinity;
  const number = (course) => course.number ?? Infinity;
  content.courses.sort((a, b) => position(a) - position(b) || number(a) - number(b) || a.id - b.id);
  content.cards.sort((a, b) => a.course - b.course || a.id - b.id);
  index.subjects = new Map(content.subjects.map((subject) => [subject.id, subject]));
  index.courses = new Map(content.courses.map((course) => [course.id, course]));
  index.cards = new Map(content.cards.map((card) => [cardKey(card), card]));
}

export const subjectById = (id) => index.subjects.get(id);
export const courseById = (id) => index.courses.get(id);
export const cardByKey = (key) => index.cards.get(key);

export const isFrench = (subject) => subject?.kind === 'french';

/** The language a subject practises verbs and numbers in: 'fr', 'es' or null (no Verbs / Numbers tabs). */
export function practiceLanguage(subject) {
  if (isFrench(subject)) return 'fr';
  return subject?.roadmap === 'spanish' ? 'es' : null;
}
export const currentSubject = () => subjectById(state.settings.subject) ?? null;
export const coursesOf = (subject) => content.courses.filter((course) => course.subject === subject?.id);
export const cardsOf = (subject) => content.cards.filter((card) => courseById(card.course)?.subject === subject?.id);
export const subjectOfCard = (card) => subjectById(courseById(card.course)?.subject);

/** A course's number as shown: French courses use the handout's number (not the id, which can differ). */
export const courseNumber = (course) => course.number ?? course.id;

/** The French course with a given handout number, e.g. for linking grammar notes. */
export const frenchCourse = (number) =>
  content.courses.find((course) => isFrench(subjectById(course.subject)) && courseNumber(course) === number);

/** How a course is labelled: French courses by their handout number, others by title only. */
export function courseLabel(course) {
  return isFrench(subjectById(course.subject)) ? `Cours ${courseNumber(course)} · ${course.title}` : course.title;
}

/** The course ids selected for studying in a subject (all of them by default). */
export function selectedCourseIds(subject) {
  const saved = state.settings.courses[subject.id];
  const all = coursesOf(subject).map((course) => course.id);
  return saved == null ? all : saved.filter((id) => all.includes(id));
}

export function setSelectedCourseIds(subject, ids) {
  const all = coursesOf(subject);
  state.settings.courses[subject.id] = ids.length === all.length ? null : [...ids].sort((a, b) => a - b);
}
