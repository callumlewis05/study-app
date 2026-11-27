/*
 * The card editor (Flashcards → Edit cards): add, edit, move and delete a subject's courses and
 * cards, and change a custom subject's settings.
 *
 * Content lives on the server, so editing needs a signed-in account. A card's progress is stored
 * under "course|front", so renaming a card's front or moving it to another course carries its
 * progress across.
 */
import { $, escapeHtml, plural, toast } from './util.js';
import { emit } from './events.js';
import {
  cardKey,
  cardsOf,
  content,
  courseById,
  courseNumber,
  coursesOf,
  currentSubject,
  isFrench,
  reindex,
  save,
  state,
} from './state.js';
import { recordFor, stateBadge } from './srs.js';
import { removeAccents } from './answers.js';
import { SPEECH_LANGUAGES } from './speech.js';
import { api, currentUser, handleSignedOut, openAccountDialog } from './sync.js';
import { SUBJECT_THEMES, showHome } from './shell.js';

const MAX_ROWS = 300;
const editor = { course: null, query: '', onClose: () => {} };

/** Open the editor for the current subject; `onClose` runs when the user leaves it. */
export function openEditor(onClose) {
  const subject = currentSubject();
  editor.onClose = onClose;
  const courses = coursesOf(subject);
  if (!courses.some((course) => course.id === editor.course)) editor.course = courses[0]?.id ?? 'all';
  $('#setup').hidden = true;
  $('#session').hidden = true;
  $('#manage').hidden = false;
  renderEditor();
}

function closeEditor() {
  $('#manage').hidden = true;
  editor.onClose();
}

/** Call the API, showing any error as a toast. Returns null on failure. */
async function request(path, method, body = {}) {
  try {
    return await api(path, method, body);
  } catch (failure) {
    if (failure.status === 401) handleSignedOut();
    toast(failure.message);
    return null;
  }
}

function contentChanged() {
  reindex();
  save();
  emit('content-changed');
}

function moveProgress(oldKey, newKey) {
  if (oldKey === newKey || !state.cards[oldKey]) return;
  state.cards[newKey] = { ...state.cards[oldKey], m: Date.now() };
  delete state.cards[oldKey];
}

/* ───────── drawing ───────── */

function courseSelect({ id = '', selected, includeAll = false, label }) {
  const subject = currentSubject();
  const options = coursesOf(subject).map((course) => {
    const count = includeAll ? ` (${cardsOf(subject).filter((card) => card.course === course.id).length})` : '';
    const number = isFrench(subject) ? `${courseNumber(course)}. ` : '';
    const on = String(selected) === String(course.id) ? ' selected' : '';
    return `<option value="${course.id}"${on}>${number}${escapeHtml(course.title)}${count}</option>`;
  });
  if (includeAll) options.unshift(`<option value="all"${selected === 'all' ? ' selected' : ''}>All courses</option>`);
  const attributes = id ? `id="${id}"` : 'class="mcourse"';
  return `<select ${attributes} aria-label="${label}">${options.join('')}</select>`;
}

function signInPanel() {
  return `
    <div class="sess-top"><button class="ghost" id="mback">← Back to flashcards</button></div>
    <div class="panel">
      <h2>Edit cards</h2>
      <p class="sub">Sign in to add, edit or remove subjects, courses and cards. They are stored on the server, so changes show up on all your devices.</p>
      <div class="actions"><button class="primary" id="msign">Sign in</button></div>
    </div>`;
}

function courseHeader(subject, course) {
  if (!course) return '';
  const count = cardsOf(subject).filter((card) => card.course === course.id).length;
  const number = isFrench(subject) ? `Cours ${courseNumber(course)} · ` : '';
  return `
    <div class="mcourse-h">
      <label class="mlbl">Course name<input class="input" id="mtitle" maxlength="100" value="${escapeHtml(course.title)}"></label>
      <span class="sub">${number}${plural(count, 'card')}</span>
      <button class="btn danger" id="mdelc">Delete course</button>
    </div>`;
}

function addCardForm(subject, course) {
  const courses = coursesOf(subject);
  return `
    <form class="madd" id="madd" autocomplete="off">
      <input class="input" id="afront" placeholder="${escapeHtml(subject.front_label)}" aria-label="New card: ${escapeHtml(subject.front_label)}" maxlength="200" required>
      <input class="input" id="aback" placeholder="${escapeHtml(subject.back_label)}" aria-label="New card: ${escapeHtml(subject.back_label)}" maxlength="200" required>
      ${course ? '' : courseSelect({ id: 'acourse', selected: courses[0]?.id, label: 'Course for the new card' })}
      <button class="btn"${courses.length ? '' : ' disabled'}>Add card</button>
    </form>`;
}

function subjectSettingsPanel(subject) {
  if (isFrench(subject)) return '';
  const languages = SPEECH_LANGUAGES.map(
    ([code, name]) => `<option value="${code}"${subject.speech_lang === code ? ' selected' : ''}>${name}</option>`,
  ).join('');
  return `
    <details class="panel rules">
      <summary><h2>Subject settings</h2></summary>
      <form class="subject-form" id="msubject" autocomplete="off">
        ${subjectFields(subject, languages)}
        <div class="actions"><button class="btn">Save settings</button><button type="button" class="btn danger" id="mdels">Delete subject</button></div>
      </form>
    </details>`;
}

/** The fields shared by the "new subject" form (home.js) and the subject settings. */
export function subjectFields(subject, languageOptions) {
  return `
    <label class="mlbl">Name<input class="input" name="name" maxlength="60" required value="${escapeHtml(subject.name)}"></label>
    <label class="mlbl">Front of the card<input class="input" name="front_label" maxlength="30" required value="${escapeHtml(subject.front_label)}"></label>
    <label class="mlbl">Back of the card<input class="input" name="back_label" maxlength="30" required value="${escapeHtml(subject.back_label)}"></label>
    <label class="mlbl">Read the front aloud in<select name="speech_lang">${languageOptions}</select></label>
    <label class="mlbl">Colour theme<select name="theme">${SUBJECT_THEMES.map(
      ([value, name]) => `<option value="${value}"${subject.theme === value ? ' selected' : ''}>${name}</option>`,
    ).join('')}</select></label>
    <label class="mlbl wide">Special characters <span class="hint-inline">buttons shown when typing the front, separated by spaces</span>
      <input class="input" name="special_chars" maxlength="120" placeholder="e.g. á é í ñ ü ¿ ¡" value="${escapeHtml(subject.special_chars)}"></label>`;
}

function renderEditor() {
  const box = $('#manage');
  if (!currentUser()) {
    box.innerHTML = signInPanel();
    return;
  }
  const subject = currentSubject();
  const course = editor.course === 'all' ? null : courseById(editor.course);
  box.innerHTML = `
    <div class="sess-top"><button class="ghost" id="mback">← Back to flashcards</button></div>
    <div class="panel">
      <div class="panel-h"><div><h2>Edit cards · ${escapeHtml(subject.name)}</h2>
        <p class="sub">Changes save as soon as you leave a field. Renaming or moving a card keeps its progress.</p></div></div>
      ${
        coursesOf(subject).length
          ? `<div class="bar">${courseSelect({ id: 'mc', selected: editor.course, includeAll: true, label: 'Course' })}
               <input type="search" id="mq" placeholder="Search either side…" aria-label="Search cards" value="${escapeHtml(editor.query)}"></div>
             ${courseHeader(subject, course)}${addCardForm(subject, course)}<div id="mrows"></div>`
          : '<p class="sub">This subject has no courses yet. Add one below, then add cards to it.</p>'
      }
    </div>
    <div class="panel"><div class="panel-h"><h2>New course</h2></div>
      <form class="madd" id="mnew" autocomplete="off"><input class="input" id="ntitle" placeholder="Course name" aria-label="New course name" maxlength="100" required><button class="btn">Add course</button></form>
    </div>
    ${subjectSettingsPanel(subject)}`;
  if ($('#mrows')) drawRows();
}

function drawRows() {
  const subject = currentSubject();
  const query = removeAccents(editor.query.toLowerCase().trim());
  const matches = cardsOf(subject).filter(
    (card) =>
      (editor.course === 'all' || card.course === editor.course) &&
      (!query || removeAccents(`${card.front} ${card.back}`.toLowerCase()).includes(query)),
  );
  const shown = matches.slice(0, MAX_ROWS);
  if (!matches.length) {
    $('#mrows').innerHTML =
      `<p class="sub">${editor.query ? 'No cards match.' : 'No cards in this course yet. Add one above.'}</p>`;
    return;
  }
  const rows = shown.map(
    (card) => `
      <tr data-id="${card.id}">
        <td><input class="input mfront" maxlength="200" aria-label="${escapeHtml(subject.front_label)}" value="${escapeHtml(card.front)}"></td>
        <td><input class="input mback" maxlength="200" aria-label="${escapeHtml(subject.back_label)}" value="${escapeHtml(card.back)}"></td>
        <td class="hide-s">${courseSelect({ selected: card.course, label: 'Move to course' })}</td>
        <td class="hide-s">${stateBadge(recordFor(cardKey(card)), { withInterval: false })}</td>
        <td><button type="button" class="ghost danger mdel" aria-label="Delete ${escapeHtml(card.front)}" title="Delete">✕</button></td>
      </tr>`,
  );
  const footer =
    matches.length > shown.length
      ? `Showing ${MAX_ROWS} of ${matches.length}. Refine the search to see more.`
      : plural(matches.length, 'card');
  $('#mrows').innerHTML = `
    <div class="wscroll"><table class="wtable mtable">
      <thead><tr><th>${escapeHtml(subject.front_label)}</th><th>${escapeHtml(subject.back_label)}</th><th class="hide-s">Course</th><th class="hide-s">Status</th><th></th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table></div>
    <p class="more">${footer}</p>`;
}

/* ───────── actions ───────── */

async function deleteCourse() {
  const subject = currentSubject();
  const course = courseById(editor.course);
  const cards = cardsOf(subject).filter((card) => card.course === course.id);
  const grammarNote = content.grammar.some((topic) => isFrench(subject) && topic.c === courseNumber(course))
    ? ' Its grammar notes stay in the Grammar tab.'
    : '';
  if (
    !confirm(
      `Delete the course “${course.title}” and its ${plural(cards.length, 'card')}? This can’t be undone.${grammarNote}`,
    )
  ) {
    return;
  }
  if (!(await request(`/api/courses/${course.id}`, 'DELETE'))) return;
  for (const card of cards) delete state.cards[cardKey(card)];
  content.cards = content.cards.filter((card) => card.course !== course.id);
  content.courses = content.courses.filter((c) => c.id !== course.id);
  contentChanged();
  editor.course = coursesOf(subject)[0]?.id ?? 'all';
  renderEditor();
  toast('Course deleted');
}

async function deleteCard(id) {
  const card = content.cards.find((c) => c.id === id);
  if (recordFor(cardKey(card)).s !== 'new' && !confirm(`Delete “${card.front}”? Its study progress will be lost.`)) {
    return;
  }
  if (!(await request(`/api/cards/${id}`, 'DELETE'))) return;
  delete state.cards[cardKey(card)];
  content.cards = content.cards.filter((c) => c.id !== id);
  contentChanged();
  renderEditor(); // the course's card count changed too
  toast(`Deleted “${card.front}”`);
}

async function deleteSubject() {
  const subject = currentSubject();
  const cards = cardsOf(subject);
  const question = `Delete the subject “${subject.name}” with its ${plural(coursesOf(subject).length, 'course')} and ${plural(cards.length, 'card')}? This can’t be undone.`;
  if (!confirm(question)) return;
  if (!(await request(`/api/subjects/${subject.id}`, 'DELETE'))) return;
  const courseIds = new Set(coursesOf(subject).map((course) => course.id));
  for (const card of cards) delete state.cards[cardKey(card)];
  content.cards = content.cards.filter((card) => !courseIds.has(card.course));
  content.courses = content.courses.filter((course) => course.subject !== subject.id);
  content.subjects = content.subjects.filter((s) => s.id !== subject.id);
  delete state.settings.courses[subject.id];
  contentChanged();
  $('#manage').hidden = true;
  showHome();
  toast('Subject deleted');
}

async function renameCourse(input) {
  const course = courseById(editor.course);
  const result = await request(`/api/courses/${course.id}`, 'PATCH', { title: input.value });
  if (!result) {
    input.value = course.title;
    return;
  }
  course.title = result.course.title;
  contentChanged();
  renderEditor();
  toast('Course renamed');
}

async function editCard(input) {
  const row = input.closest('tr[data-id]');
  const card = content.cards.find((c) => c.id === Number(row.dataset.id));
  let change = null;
  if (input.classList.contains('mfront')) change = { front: input.value };
  else if (input.classList.contains('mback')) change = { back: input.value };
  else if (input.classList.contains('mcourse')) change = { course: Number(input.value) };
  if (!change) return;
  const result = await request(`/api/cards/${card.id}`, 'PATCH', change);
  if (!result) {
    drawRows();
    return;
  }
  const oldKey = cardKey(card);
  Object.assign(card, result.card);
  moveProgress(oldKey, cardKey(card));
  contentChanged();
  if (change.course) {
    renderEditor(); // card counts per course changed
    toast(`Moved to ${courseById(card.course).title}`);
  } else {
    if (change.front) input.value = card.front;
    if (change.back) input.value = card.back;
    toast('Saved');
  }
}

async function addCard() {
  const course = editor.course === 'all' ? Number($('#acourse').value) : editor.course;
  const result = await request('/api/cards', 'POST', { course, front: $('#afront').value, back: $('#aback').value });
  if (!result) return;
  content.cards.push(result.card);
  contentChanged();
  renderEditor(); // redraws the counts and clears the form
  if ($('#acourse')) $('#acourse').value = String(course); // keep adding to the same course
  $('#afront').focus();
  toast(`Added “${result.card.front}”`);
}

async function addCourse() {
  const subject = currentSubject();
  const result = await request('/api/courses', 'POST', { subject: subject.id, title: $('#ntitle').value });
  if (!result) return;
  content.courses.push(result.course);
  const selected = state.settings.courses[subject.id];
  if (selected) selected.push(result.course.id); // a new course joins the current selection
  contentChanged();
  editor.course = result.course.id;
  editor.query = '';
  renderEditor();
  $('#afront').focus();
  toast('Course added. Now add some cards.');
}

async function saveSubjectSettings(form) {
  const subject = currentSubject();
  const fields = Object.fromEntries(new FormData(form));
  const result = await request(`/api/subjects/${subject.id}`, 'PATCH', fields);
  if (!result) return;
  Object.assign(subject, result.subject);
  contentChanged();
  renderEditor();
  toast('Subject settings saved');
}

$('#manage').addEventListener('click', (event) => {
  const target = event.target;
  if (target.id === 'mback') closeEditor();
  else if (target.id === 'msign') openAccountDialog();
  else if (target.id === 'mdelc') deleteCourse();
  else if (target.id === 'mdels') deleteSubject();
  else if (target.closest('.mdel')) deleteCard(Number(target.closest('tr').dataset.id));
});

$('#manage').addEventListener('change', (event) => {
  const target = event.target;
  if (target.id === 'mc') {
    editor.course = target.value === 'all' ? 'all' : Number(target.value);
    renderEditor();
  } else if (target.id === 'mtitle') {
    renameCourse(target);
  } else if (target.closest('tr[data-id]')) {
    editCard(target);
  }
});

$('#manage').addEventListener('input', (event) => {
  if (event.target.id !== 'mq') return;
  editor.query = event.target.value;
  drawRows();
});

$('#manage').addEventListener('submit', (event) => {
  event.preventDefault();
  if (event.target.id === 'madd') addCard();
  else if (event.target.id === 'mnew') addCourse();
  else if (event.target.id === 'msubject') saveSubjectSettings(event.target);
});

/** Re-draw the editor if it is open (e.g. after signing in). */
export function refreshEditor() {
  if (!$('#manage').hidden) renderEditor();
}
