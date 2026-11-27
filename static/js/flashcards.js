/*
 * The Flashcards tab: choosing what to study (setup), the study session itself, and the summary.
 * Works for every subject; the French subject adds article-aware answer checking.
 */
import { $, $$, escapeHtml, insertAtCursor, plural, segmented, shuffle, todayKey, toast } from './util.js';
import { on, emit } from './events.js';
import {
  cardByKey,
  cardKey,
  cardsOf,
  courseById,
  courseLabel,
  courseNumber,
  coursesOf,
  currentSubject,
  isFrench,
  save,
  selectedCourseIds,
  setSelectedCourseIds,
  state,
} from './state.js';
import {
  RATING,
  RATING_LABELS,
  blankRecord,
  formatInterval,
  isDue,
  isHard,
  recordFor,
  schedule,
  stateBadge,
} from './srs.js';
import { VERDICTS, articleLanguage, gradeAnswer } from './answers.js';
import { canSpeak, speak, speakerButton } from './speech.js';
import { currentView } from './shell.js';
import { openEditor } from './editor.js';

/* ───────── subject wording ───────── */

const noun = (subject) => (isFrench(subject) ? 'word' : 'card');

/** Short names for the two sides, used in "Fr → En" style labels. */
function sideNames(subject) {
  return isFrench(subject) ? { front: 'Fr', back: 'En' } : { front: subject.front_label, back: subject.back_label };
}

const directionLabel = (subject, direction) => {
  const names = sideNames(subject);
  return direction === 'front' ? `${names.front} → ${names.back}` : `${names.back} → ${names.front}`;
};

const OPPOSITE_DIRECTION = { front: 'back', back: 'front' };

/* ───────── choosing cards ───────── */

const MODES = [
  { id: 'smart', title: 'Daily review', describe: (n) => `Cards due today plus a batch of new ${n}s.` },
  {
    id: 'new',
    title: (n) => `New ${n}s only`,
    describe: (n) => `${n[0].toUpperCase() + n.slice(1)}s you haven't studied yet.`,
  },
  { id: 'due', title: 'Due reviews only', describe: () => 'Just the cards scheduled for today.' },
  { id: 'hard', title: (n) => `Difficult ${n}s`, describe: () => 'Cards you rated Again or Hard, or keep forgetting.' },
  { id: 'cram', title: 'Everything', describe: () => 'Every card in the chosen courses, shuffled.' },
];
const modeText = (value, subject) => (typeof value === 'function' ? value(noun(subject)) : value);

function selectedCards(subject) {
  const ids = new Set(selectedCourseIds(subject));
  return cardsOf(subject).filter((card) => ids.has(card.course));
}

/** The card keys for a study mode, respecting the new-card and session-size limits. */
function pickCards(mode, cards) {
  const newLimit = state.settings.newPerSession || Infinity;
  const isNew = (card) => recordFor(cardKey(card)).s === 'new';
  const due = (card) => isDue(recordFor(cardKey(card)));
  let picked;
  if (mode === 'smart') picked = [...cards.filter(due), ...cards.filter(isNew).slice(0, newLimit)];
  else if (mode === 'new') picked = cards.filter(isNew).slice(0, newLimit);
  else if (mode === 'due') picked = cards.filter(due);
  else if (mode === 'hard') picked = cards.filter((card) => isHard(recordFor(cardKey(card))));
  else picked = [...cards];
  // Cap the session size. Daily review keeps due cards ahead of new ones; New words keeps course
  // order; the other modes take a random subset.
  if (mode === 'due' || mode === 'hard' || mode === 'cram') shuffle(picked);
  return shuffle(picked.slice(0, state.settings.cardsPerSession || Infinity).map(cardKey));
}

/* ───────── setup screen ───────── */

function courseChips(subject) {
  const selected = new Set(selectedCourseIds(subject));
  return coursesOf(subject)
    .map((course, position) => {
      const cards = cardsOf(subject).filter((card) => card.course === course.id);
      const due = cards.filter((card) => isDue(recordFor(cardKey(card)))).length;
      const fresh = cards.filter((card) => recordFor(cardKey(card)).s === 'new').length;
      let info = '✓';
      if (!cards.length) info = 'empty';
      else if (due) info = `${due} due`;
      else if (fresh) info = `${fresh} new`;
      const on = selected.has(course.id);
      const number = isFrench(subject) ? courseNumber(course) : position + 1;
      return (
        `<button type="button" class="chip${on ? ' on' : ''}" data-course="${course.id}" aria-pressed="${on}" title="${escapeHtml(course.title)}">` +
        `<span class="n">${number}</span><span class="t">${escapeHtml(course.title)}</span><small>${info}</small></button>`
      );
    })
    .join('');
}

function modeOptions(subject, cards) {
  return MODES.map((mode) => {
    const count = pickCards(mode.id, cards).length;
    const on = state.settings.studyMode === mode.id;
    return (
      `<label class="mode${on ? ' on' : ''}${count ? '' : ' empty'}">` +
      `<input type="radio" name="mode" value="${mode.id}"${on ? ' checked' : ''}>` +
      `<span class="mt">${modeText(mode.title, subject)}</span><span class="md">${modeText(mode.describe, subject)}</span>` +
      `<span class="mn">${count}</span></label>`
    );
  }).join('');
}

function sessionOptions(subject) {
  const settings = state.settings;
  const directions = [
    ['front', directionLabel(subject, 'front')],
    ['back', directionLabel(subject, 'back')],
    ['mix', 'Mixed'],
  ];
  const limits = (values) => [...values.map((v) => [v, String(v)]), [0, 'All']];
  const speech =
    canSpeak && subject.speech_lang
      ? `<div class="opt"><span class="lbl">Pronunciation</span>${segmented(
          'autoSpeak',
          [
            [false, 'Off'],
            [true, `Auto-play the ${escapeHtml(subject.front_label)}`],
          ],
          settings.autoSpeak,
        )}</div>`
      : '';
  return `
    <div class="panel opts">
      <div class="opt"><span class="lbl">Direction</span>${segmented('direction', directions, settings.direction)}</div>
      <div class="opt"><span class="lbl">Answer by</span>${segmented(
        'answerBy',
        [
          ['flip', 'Flipping the card'],
          ['type', 'Typing it'],
        ],
        settings.answerBy,
      )}</div>
      <div class="opt"><span class="lbl">New ${noun(subject)}s per session</span>${segmented('newPerSession', limits([5, 10, 20, 50]), settings.newPerSession)}</div>
      <div class="opt"><span class="lbl">Cards per session</span>${segmented('cardsPerSession', limits([10, 20, 30, 50]), settings.cardsPerSession)}</div>
      ${speech}
    </div>`;
}

function emptySubjectPanel(subject) {
  return `
    <div class="panel">
      <h2>${escapeHtml(subject.name)} has no cards yet</h2>
      <p class="sub">Add a course and some cards, then come back here to study them.</p>
      <div class="actions"><button class="primary" id="medit">Add cards</button></div>
    </div>`;
}

export function renderSetup() {
  const subject = currentSubject();
  const box = $('#setup');
  if (!subject) return;
  if (!coursesOf(subject).length) {
    box.innerHTML = emptySubjectPanel(subject);
    return;
  }
  const focusedCourse = document.activeElement?.dataset?.course;
  const selected = selectedCourseIds(subject);
  const cards = selectedCards(subject);
  const count = pickCards(state.settings.studyMode, cards).length;
  let hint = '';
  if (!selected.length) hint = 'Select at least one course.';
  else if (!count) hint = 'Nothing to study in this mode. Try another mode or add courses.';

  box.innerHTML = `
    <div class="panel">
      <div class="panel-h">
        <div><h2>Courses</h2><p class="sub">${selected.length} of ${coursesOf(subject).length} selected · ${plural(cards.length, noun(subject))}</p></div>
        <div><button class="link" data-all="1">Select all</button> · <button class="link" data-all="0">Clear</button> · <button class="link" id="medit">Edit cards</button></div>
      </div>
      <div class="chips">${courseChips(subject)}</div>
    </div>
    <div class="panel"><div class="panel-h"><h2>What do you want to study?</h2></div><div class="modes" role="radiogroup">${modeOptions(subject, cards)}</div></div>
    ${sessionOptions(subject)}
    <div class="startrow">
      <p class="sub">${hint}</p>
      <button class="primary" id="go"${count ? '' : ' disabled'}>Start · ${plural(count, 'card')}</button>
    </div>`;
  if (focusedCourse) $(`.chip[data-course="${focusedCourse}"]`, box)?.focus();
}

/** Show the setup screen (e.g. after leaving the card editor). */
export function showSetup() {
  $('#manage').hidden = true;
  $('#session').hidden = true;
  $('#setup').hidden = false;
  renderSetup();
}

/** Start a session with the selected courses and study mode. Returns false if there's nothing to study. */
export function studySelection() {
  const mode = state.settings.studyMode;
  const keys = pickCards(mode, selectedCards(currentSubject()));
  if (!keys.length) return false;
  startSession(keys, mode);
  return true;
}

/** Called by the shell whenever the Flashcards tab is shown or refreshed. */
export function renderFlashcardsTab() {
  if (session || !$('#manage').hidden) return; // don't interrupt a session or the editor
  showSetup();
}

function readOption(name, value) {
  if (name === 'newPerSession' || name === 'cardsPerSession') return Number(value);
  if (name === 'autoSpeak') return value === 'true';
  return value;
}

$('#setup').addEventListener('click', (event) => {
  const subject = currentSubject();
  const chip = event.target.closest('.chip');
  const selectAll = event.target.closest('[data-all]');
  const option = event.target.closest('.seg button');
  if (chip) {
    const ids = new Set(selectedCourseIds(subject));
    const id = Number(chip.dataset.course);
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    setSelectedCourseIds(subject, [...ids]);
    save();
    renderSetup();
  } else if (selectAll) {
    setSelectedCourseIds(subject, selectAll.dataset.all === '1' ? coursesOf(subject).map((c) => c.id) : []);
    save();
    renderSetup();
  } else if (option) {
    const name = option.parentElement.dataset.opt;
    state.settings[name] = readOption(name, option.dataset.v);
    save();
    renderSetup();
    $(`.seg[data-opt="${name}"] button.on`)?.focus();
  } else if (event.target.id === 'medit') {
    openEditor(showSetup);
  } else if (event.target.id === 'go') {
    studySelection();
  }
});

$('#setup').addEventListener('change', (event) => {
  if (event.target.name !== 'mode') return;
  state.settings.studyMode = event.target.value;
  save();
  renderSetup();
  $('.mode input:checked')?.focus();
});

/* ───────── session ───────── */

/*
 * A correct typed answer counts as "quick", and Easy is suggested, if it came within a thinking
 * allowance plus time per character typed. Special characters (accents) take longer because they
 * are entered with the on-screen buttons.
 */
const QUICK_BASE_SECONDS = 2.5;
const QUICK_SECONDS_PER_CHAR = 0.1;
const QUICK_SECONDS_PER_SPECIAL_CHAR = 2;

function quickLimit(input, subject) {
  const typed = input.trim();
  const specials = new Set(subject.special_chars.replace(/\s+/g, '').toLowerCase());
  const specialCount = [...typed.toLowerCase()].filter((char) => specials.has(char)).length;
  return QUICK_BASE_SECONDS + QUICK_SECONDS_PER_CHAR * typed.length + QUICK_SECONDS_PER_SPECIAL_CHAR * specialCount;
}

let session = null;

export const sessionActive = () => Boolean(session);

/** Start studying the given card keys. `direction` defaults to the setting ('front', 'back' or 'mix'). */
export function startSession(keys, mode, direction = state.settings.direction) {
  if (!keys.length) return;
  session = {
    subject: currentSubject(),
    queue: keys,
    keys: [...new Set(keys)],
    direction,
    mode,
    done: 0,
    ratingCounts: [0, 0, 0, 0, 0],
    firstRating: {}, // card key → the first rating it got this session
    again: new Set(), // cards rated Again at least once
    history: [], // for undo
    startedAt: Date.now(),
    view: null, // the card on screen
    ended: false,
  };
  $('#setup').hidden = true;
  $('#manage').hidden = true;
  $('#session').hidden = false;
  nextCard();
}

function nextCard() {
  if (!session.queue.length || session.ended) {
    session.view = null;
    renderSummary();
    return;
  }
  const key = session.queue[0];
  const showFront = session.direction === 'mix' ? Math.random() < 0.5 : session.direction === 'front';
  session.view = { key, showFront, revealed: false, suggestion: 0, shownAt: Date.now() };
  renderCard();
  if (state.settings.autoSpeak && showFront) speak(cardByKey(key).front, session.subject.speech_lang);
}

function sideLabel(subject, front) {
  return front ? subject.front_label : subject.back_label;
}

function renderCard() {
  const { subject, view } = session;
  const card = cardByKey(view.key);
  const record = recordFor(view.key);
  const question = view.showFront ? card.front : card.back;
  const answer = view.showFront ? card.back : card.front;

  const queued = [...new Set(session.queue)].map(recordFor);
  const newCount = queued.filter((r) => r.s === 'new').length;
  const learningCount = queued.filter((r) => r.s === 'learn').length;
  const reviewCount = queued.length - newCount - learningCount;
  const percent = (100 * session.done) / (session.done + queued.length);

  const top =
    `<div class="face-top">${stateBadge(record)}<span class="course">${escapeHtml(courseLabel(courseById(card.course)))}</span>` +
    `${speakerButton(card.front, subject.speech_lang)}</div>`;
  const hint = state.settings.answerBy === 'type' ? 'Type your answer below' : 'Tap the card or press <kbd>Space</kbd>';

  $('#session').innerHTML = `
    <div class="sess-top">
      <button class="ghost" id="end">← End session</button>
      <div class="counts" aria-label="Cards left">
        <span class="c-new"><i></i>${newCount} new</span><span class="c-learn"><i></i>${learningCount} learning</span><span class="c-rev"><i></i>${reviewCount} review</span>
      </div>
      <button class="ghost" id="undo"${session.history.length ? '' : ' disabled'} title="Undo last rating (U)">↶ Undo</button>
    </div>
    <div class="progress" role="progressbar" aria-valuenow="${Math.round(percent)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${percent}%"></i></div>
    <div class="scene">
      <div class="card" id="card" tabindex="0" role="button" aria-label="Flashcard. Press Space to reveal the answer.">
        <div class="face front">${top}
          <div class="face-mid"><div class="lang">${escapeHtml(sideLabel(subject, view.showFront))}</div><div class="word${view.showFront ? '' : ' en'}">${escapeHtml(question)}</div></div>
          <div class="hint">${hint}</div>
        </div>
        <div class="face back" aria-live="polite">${top}
          <div class="face-mid"><div class="qsmall">${escapeHtml(question)}</div><div class="lang">${escapeHtml(sideLabel(subject, !view.showFront))}</div>
            <div class="word${view.showFront ? ' en' : ''}">${escapeHtml(answer)}</div><div id="verdict"></div></div>
        </div>
      </div>
    </div>
    <div class="below" id="below"></div>`;

  $('#end').onclick = () => {
    session.ended = true;
    nextCard();
  };
  $('#undo').onclick = undo;
  $('#card').onclick = (event) => {
    if (event.target.closest('[data-say]')) return;
    if (!view.revealed) {
      if (state.settings.answerBy === 'flip') reveal();
    } else {
      $('#card').classList.toggle('flipped');
    }
  };
  renderBelowCard();
  if (state.settings.answerBy === 'type') $('#ans')?.focus();
  else $('#card').focus({ preventScroll: true });
}

function typingPlaceholder(subject, answeringFront) {
  if (isFrench(subject)) return answeringFront ? 'Écrivez en français…' : 'Type the English…';
  return `Type the ${sideLabel(subject, answeringFront).toLowerCase()}…`;
}

function specialCharButtons(subject) {
  const chars = subject.special_chars.split(/\s+/).filter(Boolean);
  if (!chars.length) return '';
  return (
    '<div class="accents" aria-label="Insert a special character">' +
    chars
      .map((char) => `<button type="button" tabindex="-1" data-ch="${escapeHtml(char)}">${escapeHtml(char)}</button>`)
      .join('') +
    '</div>'
  );
}

function renderAnswerForm(box) {
  const { subject, view } = session;
  const answeringFront = !view.showFront;
  box.innerHTML = `
    <form class="typeform" id="tf" autocomplete="off">
      <input id="ans" class="input" aria-label="Your answer" placeholder="${escapeHtml(typingPlaceholder(subject, answeringFront))}"
        autocapitalize="off" autocorrect="off" spellcheck="false">
      <button class="primary">Check</button>
    </form>
    ${answeringFront ? specialCharButtons(subject) : ''}
    <div class="sublinks"><button class="ghost" id="idk">I don’t know</button><button class="ghost" id="skip">Skip for now</button></div>`;
  $('#tf').onsubmit = (event) => {
    event.preventDefault();
    checkTypedAnswer($('#ans').value);
  };
  $('#idk').onclick = () => checkTypedAnswer('');
  $$('.accents button', box).forEach((button) => {
    button.onmousedown = (event) => {
      event.preventDefault(); // keep focus in the input
      insertAtCursor($('#ans'), button.dataset.ch);
    };
  });
}

function renderRatingButtons(box) {
  const { view } = session;
  const record = recordFor(view.key);
  const now = Date.now();
  const buttons = [RATING.again, RATING.hard, RATING.good, RATING.easy].map((rating) => {
    const next = formatInterval(schedule(record, rating, now).due - now);
    return (
      `<button class="rate r${rating}${view.suggestion === rating ? ' sugg' : ''}" data-rating="${rating}">` +
      `<span>${RATING_LABELS[rating]}</span><small>${next}</small><kbd>${rating}</kbd></button>`
    );
  });
  box.innerHTML = `
    <div class="rates" role="group" aria-label="How well did you know it?">${buttons.join('')}</div>
    <div class="keys">How well did you know it? <kbd>1</kbd>–<kbd>4</kbd> to rate · <kbd>Space</kbd> ${RATING_LABELS[view.suggestion || RATING.good]} · <kbd>U</kbd> undo</div>`;
  $$('.rate', box).forEach((button) => (button.onclick = () => rate(Number(button.dataset.rating))));
}

function renderBelowCard() {
  const box = $('#below');
  if (session.view.revealed) {
    renderRatingButtons(box);
    return;
  }
  if (state.settings.answerBy === 'type') {
    renderAnswerForm(box);
  } else {
    box.innerHTML = `
      <div class="reveal"><button class="primary" id="show">Show answer</button><button class="ghost" id="skip">Skip for now</button></div>
      <div class="keys"><kbd>Space</kbd> reveal · <kbd>S</kbd> skip · <kbd>P</kbd> pronounce · <kbd>U</kbd> undo</div>`;
    $('#show').onclick = reveal;
  }
  $('#skip').onclick = skip;
}

function reveal() {
  const view = session?.view;
  if (!view || view.revealed) return;
  view.revealed = true;
  $('#card').classList.add('flipped');
  renderBelowCard();
  $('#card').focus({ preventScroll: true });
  if (state.settings.autoSpeak && !view.showFront) speak(cardByKey(view.key).front, session.subject.speech_lang);
}

function checkTypedAnswer(input) {
  const { subject, view } = session;
  const card = cardByKey(view.key);
  const answeringFront = !view.showFront;
  // Languages with article rules: a missing article is "close" in the language, and ignored in English.
  const language = articleLanguage(subject);
  let articles = null;
  if (language) articles = answeringFront ? 'check' : 'ignore';
  const result = gradeAnswer(input, answeringFront ? card.front : card.back, { articles, language });

  const seconds = (Date.now() - view.shownAt) / 1000;
  const quick = result === 'right' && seconds <= quickLimit(input, subject);
  // A card on its way to its first review (new, or in its first learning steps) gets Good even when quick:
  // Easy would jump straight to a 4-day gap after seeing the word for the first time. Once a card has
  // reached review (including relearning after a lapse), quick answers suggest Easy as usual.
  const record = recordFor(view.key);
  const firstTime = record.s === 'new' || (record.s === 'learn' && !record.rl);
  if (quick && !firstTime) view.suggestion = RATING.easy;
  else if (result === 'right') view.suggestion = RATING.good;
  else if (result === 'wrong' || result === 'blank') view.suggestion = RATING.again;
  else view.suggestion = RATING.hard;

  const [className, message] = VERDICTS[result];
  const typed = input.trim();
  let quickNote = '';
  if (quick && firstTime) {
    quickNote = ` Quick answer (${seconds.toFixed(1)}s), but it’s still a new card, so Good is suggested.`;
  } else if (quick) {
    quickNote = ` Quick answer (${seconds.toFixed(1)}s), so Easy is suggested.`;
  }
  const wrote = typed && result !== 'right' ? ` You wrote <s>${escapeHtml(typed)}</s>` : '';
  $('#verdict').innerHTML = `<div class="verdict ${className}">${message}${quickNote}${wrote}</div>`;
  reveal();
}

/** Cards still in learning come back a few cards later; Again soonest. */
const REQUEUE_GAP = { [RATING.again]: 3, [RATING.hard]: 5, [RATING.good]: 8 };

function rate(rating) {
  const view = session?.view;
  if (!view || !view.revealed) return;
  const key = view.key;
  const previous = state.cards[key];
  const now = Date.now();
  const record = schedule(recordFor(key), rating, now);
  const day = todayKey();

  session.history.push({
    key,
    previous: previous && { ...previous },
    queue: [...session.queue],
    ratingCounts: [...session.ratingCounts],
    done: session.done,
    again: [...session.again],
    firstRating: session.firstRating[key],
    day,
  });

  record.m = now;
  state.cards[key] = record;
  state.days[day] = (state.days[day] || 0) + 1;
  save();

  session.ratingCounts[rating]++;
  if (!(key in session.firstRating)) session.firstRating[key] = rating;
  if (rating === RATING.again) session.again.add(key);
  session.queue.shift();
  if (record.s === 'learn') {
    session.queue.splice(Math.min(session.queue.length, REQUEUE_GAP[rating] ?? 8), 0, key);
  } else {
    session.done++;
  }
  emit('progress-changed', { source: 'study' });
  nextCard();
}

function undo() {
  const step = session?.history.pop();
  if (!step) return;
  state.cards[step.key] = { ...(step.previous || blankRecord()), m: Date.now() };
  if (state.days[step.day] > 1) state.days[step.day]--;
  else delete state.days[step.day];
  save();
  Object.assign(session, {
    queue: step.queue,
    ratingCounts: step.ratingCounts,
    done: step.done,
    again: new Set(step.again),
    ended: false,
  });
  if (step.firstRating === undefined) delete session.firstRating[step.key];
  else session.firstRating[step.key] = step.firstRating;
  emit('progress-changed', { source: 'study' });
  nextCard();
  toast('Rating undone');
}

function skip() {
  if (session.queue.length > 1) session.queue.push(session.queue.shift());
  nextCard();
}

/* ───────── summary ───────── */

const RATING_COLOURS = ['', 'var(--again)', 'var(--hard)', 'var(--good)', 'var(--easy)'];

function summaryStats() {
  const counts = session.ratingCounts;
  const total = counts[1] + counts[2] + counts[3] + counts[4];
  if (!total) return '';
  const seen = Object.keys(session.firstRating);
  const knownFirstTime = seen.filter((key) => session.firstRating[key] > RATING.again).length;
  const seconds = Math.round((Date.now() - session.startedAt) / 1000);
  const ratings = [1, 2, 3, 4];
  return `
    <div class="tiles">
      <div class="tile"><b>${seen.length}</b><span>${noun(session.subject)}s studied</span></div>
      <div class="tile"><b>${Math.round((100 * knownFirstTime) / seen.length)}%</b><span>known first time</span></div>
      <div class="tile"><b>${total}</b><span>ratings given</span></div>
      <div class="tile"><b>${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}</b><span>time spent</span></div>
    </div>
    <div class="stack" role="img" aria-label="${ratings.map((r) => `${RATING_LABELS[r]} ${counts[r]}`).join(', ')}">
      ${ratings
        .filter((r) => counts[r])
        .map(
          (r) =>
            `<i style="flex:${counts[r]};background:${RATING_COLOURS[r]}" title="${RATING_LABELS[r]}: ${counts[r]}"></i>`,
        )
        .join('')}
    </div>
    <div class="legend">${ratings.map((r) => `<span><i style="background:${RATING_COLOURS[r]}"></i>${RATING_LABELS[r]} ${counts[r]}</span>`).join('')}</div>`;
}

function againList() {
  const { subject } = session;
  const keys = [...session.again];
  if (!keys.length) return '';
  const items = keys.map((key) => {
    const card = cardByKey(key);
    return `<li>${speakerButton(card.front, subject.speech_lang)}<span class="fr">${escapeHtml(card.front)}</span><span class="en">${escapeHtml(card.back)}</span></li>`;
  });
  return `<h3>${isFrench(subject) ? 'Words' : 'Cards'} to work on</h3><ul class="wl">${items.join('')}</ul>`;
}

function summaryActions() {
  const { subject, direction } = session;
  const again = [...session.again];
  const all = session.keys;
  const opposite = OPPOSITE_DIRECTION[direction]; // none for a mixed session
  const flipped = opposite ? directionLabel(subject, opposite) : '';
  const buttons = [];
  if (again.length) buttons.push(`<button class="primary" id="redo">Practise these ${again.length} again</button>`);
  buttons.push(
    `<button class="${again.length ? 'btn' : 'primary'}" id="redoAll">Repeat all ${plural(all.length, noun(subject))}</button>`,
  );
  if (opposite) buttons.push(`<button class="btn" id="flipAll">Repeat all in ${flipped}</button>`);
  if (opposite && again.length) {
    buttons.push(`<button class="btn" id="flipRedo">Practise these ${again.length} in ${flipped}</button>`);
  }
  buttons.push('<button class="btn" id="back">Back to start</button>');
  return `<div class="actions">${buttons.join('')}</div>`;
}

function renderSummary() {
  const finished = !session.queue.length;
  const left = session.queue.length;
  $('#session').innerHTML = `
    <div class="panel">
      <h2>${finished ? 'Session complete' : 'Session ended'}</h2>
      <p class="sub">${finished ? 'Well done! Every card in this session has been scheduled.' : `${plural(left, 'card')} left unfinished; they stay where they were.`}</p>
      ${summaryStats()}
      ${againList()}
      ${summaryActions()}
    </div>`;

  const { direction } = session;
  const again = [...session.again];
  const all = session.keys;
  const opposite = OPPOSITE_DIRECTION[direction];
  const repeat = (keys, dir) => () => startSession(shuffle([...keys]), 'cram', dir);
  $('#back').onclick = () => {
    session = null;
    showSetup();
  };
  $('#redoAll').onclick = repeat(all, direction);
  if (again.length) $('#redo').onclick = repeat(again, direction);
  if (opposite) {
    $('#flipAll').onclick = repeat(all, opposite);
    if (again.length) $('#flipRedo').onclick = repeat(again, opposite);
  }
  ($('#redo') || $('#redoAll')).focus();
}

/* ───────── keyboard shortcuts ───────── */

addEventListener('keydown', (event) => {
  if (currentView() !== 'study' || !session?.view) return;
  const target = event.target;
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;
  if ((event.key === ' ' || event.key === 'Enter') && target.tagName === 'BUTTON') return;
  if (event.metaKey || event.ctrlKey || event.altKey) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      undo();
    }
    return;
  }
  const view = session.view;
  const key = event.key.toLowerCase();
  // These move focus into the next card's answer box, where the key would otherwise be typed.
  if (key === 'u' || key === 's' || ['1', '2', '3', '4'].includes(key)) event.preventDefault();
  if (key === 'u') return undo();
  if (key === 'p') return speak(cardByKey(view.key).front, session.subject.speech_lang);
  if (!view.revealed) {
    if ((key === ' ' || key === 'enter') && state.settings.answerBy === 'flip') {
      event.preventDefault();
      reveal();
    } else if (key === 's') {
      skip();
    }
  } else if (['1', '2', '3', '4'].includes(key)) {
    rate(Number(key));
  } else if (key === ' ' || key === 'enter') {
    event.preventDefault();
    rate(view.suggestion || RATING.good);
  }
});

on('account-changed', (detail) => {
  if (detail?.signedOut && session) {
    session = null;
    if (currentView() === 'study') showSetup();
  }
});
