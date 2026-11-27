/*
 * The Progress tab for the current subject: overview, the "Coming up" forecast (click a day to see
 * its cards), progress by course, a searchable / sortable card list, and backup / reset of all data.
 */
import { $, $$, DAY, dateKey, endOfDay, escapeHtml, plural, shuffle, toast } from './util.js';
import { emit } from './events.js';
import {
  cardKey,
  cardsOf,
  courseNumber,
  coursesOf,
  currentSubject,
  isFrench,
  replaceState,
  save,
  setSelectedCourseIds,
  state,
  withDefaults,
} from './state.js';
import { cardState, formatInterval, isDue, isHard, recordFor, stateBadge } from './srs.js';
import { removeAccents } from './answers.js';
import { speakerButton } from './speech.js';
import { currentUser } from './sync.js';
import { showTab } from './shell.js';
import { startSession, studySelection } from './flashcards.js';

const FORECAST_DAYS = 7;
const MAX_LIST_ROWS = 300;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
let openForecastDay = null; // which "Coming up" day is open (0 = today), kept across re-renders

const SORTS = [
  ['course', 'Course order'],
  ['soon', 'Next review: soonest'],
  ['late', 'Next review: latest'],
  ['recent', 'Last studied: most recent'],
  ['hard', 'Most difficult'],
  ['reps', 'Most reviewed'],
  ['front', 'Front A–Z'],
  ['back', 'Back A–Z'],
];

/** Cards with their review records, for the current subject. */
const withRecords = (subject) => cardsOf(subject).map((card) => ({ card, record: recordFor(cardKey(card)) }));

function studyNow(keys) {
  showTab('study');
  startSession(shuffle(keys), 'cram');
}

/* ───────── overview ───────── */

function overviewPanel(subject, items) {
  const counts = { new: 0, learn: 0, young: 0, mastered: 0 };
  for (const { record } of items) counts[cardState(record)]++;
  const due = items.filter(({ record }) => isDue(record)).length;
  let lastWeek = 0;
  for (let i = 0; i < 7; i++) lastWeek += state.days[dateKey(new Date(Date.now() - i * DAY))] || 0;
  const tiles = [
    [isFrench(subject) ? 'Words' : 'Cards', items.length],
    ['Mastered', counts.mastered],
    ['Learning', counts.learn + counts.young],
    ['Not started', counts.new],
    ['Due today', due],
  ];
  return `
    <div class="panel">
      <div class="panel-h"><h2>Overview · ${escapeHtml(subject.name)}</h2><p class="sub">${plural(lastWeek, 'review')} in the last 7 days, all subjects</p></div>
      <div class="ptiles">${tiles.map(([label, n]) => `<div class="tile"><b>${n}</b><span>${label}</span></div>`).join('')}</div>
      <p class="sub" style="margin-top:10px">“Mastered” means the next review is at least 3 weeks away.</p>
    </div>`;
}

/* ───────── coming up ───────── */

/** Cards due on each of the next days: today (including cards in learning), then the following days. */
function forecast(items) {
  return [...Array(FORECAST_DAYS).keys()].map((day) => {
    const end = endOfDay(Date.now() + day * DAY);
    const start = day ? endOfDay(Date.now() + (day - 1) * DAY) : -Infinity;
    return items
      .filter(({ record }) =>
        day === 0 ? isDue(record) : record.s === 'review' && record.due > start && record.due <= end,
      )
      .sort((a, b) => a.record.due - b.record.due);
  });
}

function forecastPanel(days) {
  const most = Math.max(1, ...days.map((list) => list.length));
  const bars = days.map((list, day) => {
    const date = new Date(Date.now() + day * DAY);
    const name = day ? `${WEEKDAYS[date.getDay()]} ${date.getDate()}` : 'Today';
    const n = list.length;
    const height = n ? Math.max(3, (100 * n) / most) : 0;
    return (
      `<button type="button" class="fcb fcbtn" data-day="${day}"${n ? '' : ' disabled'} aria-pressed="false" ` +
      `title="${name}: ${plural(n, 'card')}${n ? '. Click to see them.' : ''}"><span class="v">${n}</span><i style="height:${height}%"></i></button>`
    );
  });
  const labels = days.map((_, day) => {
    const date = new Date(Date.now() + day * DAY);
    return `<div class="fcb"><span class="d">${day ? WEEKDAYS[date.getDay()] : 'Today'}</span></div>`;
  });
  return `
    <div class="panel">
      <div class="panel-h"><h2>Coming up</h2><p class="sub">Cards due each day. Click a day to see them.</p></div>
      <div class="fc">${bars.join('')}</div>
      <div class="fcbase"></div>
      <div class="fc" style="height:auto;margin-top:4px">${labels.join('')}</div>
      <div id="fclist"></div>
    </div>`;
}

function drawForecastDay(subject, days) {
  const day = openForecastDay;
  const box = $('#fclist');
  $$('.fcbtn').forEach((button) => {
    const on = Number(button.dataset.day) === day;
    button.classList.toggle('on', on);
    button.setAttribute('aria-pressed', on);
  });
  if (day == null || !days[day]?.length) {
    openForecastDay = null;
    box.innerHTML = '';
    return;
  }
  const list = days[day];
  const now = Date.now();
  let label = new Date(now + day * DAY).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
  if (day === 0) label = 'Today';
  else if (day === 1) label = 'Tomorrow';
  const rows = list.map(({ card, record }) => {
    const dueCell =
      day === 0
        ? `<td class="m hide-s">${record.due <= now ? 'now' : 'in ' + formatInterval(record.due - now)}</td>`
        : '';
    return (
      `<tr><td>${speakerButton(card.front, subject.speech_lang)}</td><td class="fr">${escapeHtml(card.front)}</td><td class="en">${escapeHtml(card.back)}</td>` +
      `<td class="m hide-s">${escapeHtml(courseName(card.course))}</td><td>${stateBadge(record, { withInterval: false })}</td>${dueCell}</tr>`
    );
  });
  box.innerHTML = `
    <div class="fcday">
      <div class="panel-h"><h3>${label} · ${plural(list.length, 'card')}</h3>
        <div><button class="btn" id="fcstudy">${day === 0 ? 'Study these now' : 'Study these early'}</button> <button class="ghost" id="fcclose" aria-label="Close list">✕</button></div></div>
      <div class="wscroll"><table class="wtable"><thead><tr><th></th><th>${escapeHtml(subject.front_label)}</th><th>${escapeHtml(subject.back_label)}</th>
        <th class="hide-s">Course</th><th>Status</th>${day === 0 ? '<th class="hide-s">Due</th>' : ''}</tr></thead><tbody>${rows.join('')}</tbody></table></div>
    </div>`;
  $('#fcclose').onclick = () => {
    openForecastDay = null;
    drawForecastDay(subject, days);
  };
  $('#fcstudy').onclick = () => studyNow(list.map(({ card }) => cardKey(card)));
}

/* ───────── by course ───────── */

let courseNames = new Map();
const courseName = (id) => courseNames.get(id) ?? '';

function coursePanel(subject, items) {
  const rows = coursesOf(subject).map((course, position) => {
    const records = items.filter(({ card }) => card.course === course.id).map(({ record }) => record);
    const total = records.length;
    const mastered = records.filter((r) => cardState(r) === 'mastered').length;
    const learning = records.filter((r) => ['learn', 'young'].includes(cardState(r))).length;
    const fresh = total - mastered - learning;
    const due = records.filter(isDue).length;
    const number = isFrench(subject) ? courseNumber(course) : position + 1;
    const segment = (count, colour, label) =>
      count ? `<i style="flex:${count};background:${colour}" title="${label}: ${count}"></i>` : '';
    return `
      <div class="crow">
        <div class="cn">${number}. ${escapeHtml(course.title)}<small>${mastered} mastered · ${learning} learning · ${fresh} new</small></div>
        <div class="stack" role="img" aria-label="${mastered} mastered, ${learning} learning, ${fresh} new of ${total}">
          ${segment(mastered, 'var(--s1)', 'Mastered')}${segment(learning, 'var(--s2)', 'Learning')}${segment(fresh, 'transparent', 'New')}
        </div>
        <div class="ct">${due ? `<span class="duepill">${due} due</span>` : ''}<button class="btn" data-study="${course.id}"${total ? '' : ' disabled'}>Study</button></div>
      </div>`;
  });
  return `
    <div class="panel">
      <div class="panel-h"><h2>By course</h2>
        <div class="legend" style="margin:0"><span><i style="background:var(--s1)"></i>Mastered</span><span><i style="background:var(--s2)"></i>Learning</span><span><i style="background:var(--track)"></i>New</span></div></div>
      ${rows.join('') || '<p class="sub">No courses yet.</p>'}
    </div>`;
}

/* ───────── card list ───────── */

function cardListPanel(subject) {
  const settings = state.settings;
  const courses = coursesOf(subject)
    .map(
      (course, position) =>
        `<option value="${course.id}">${isFrench(subject) ? courseNumber(course) : position + 1}. ${escapeHtml(course.title)}</option>`,
    )
    .join('');
  const statuses = [
    ['all', 'Any status'],
    ['new', 'New'],
    ['learn', 'Learning'],
    ['young', 'Reviewing'],
    ['mastered', 'Mastered'],
    ['hard', 'Difficult'],
    ['due', 'Due today'],
  ];
  const sortLabel = (value, label) => {
    if (value === 'front') return `${subject.front_label} A–Z`;
    if (value === 'back') return `${subject.back_label} A–Z`;
    return label;
  };
  return `
    <div class="panel">
      <div class="panel-h"><h2>${isFrench(subject) ? 'Word' : 'Card'} list</h2></div>
      <div class="bar">
        <input type="search" id="wq" placeholder="Search either side…" aria-label="Search cards">
        <select id="wc" aria-label="Course"><option value="all">All courses</option>${courses}</select>
        <select id="ws" aria-label="Status">${statuses.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>
        <select id="wo" aria-label="Sort by">${SORTS.map(
          ([v, l]) =>
            `<option value="${v}"${settings.wordSort === v ? ' selected' : ''}>${escapeHtml(sortLabel(v, l))}</option>`,
        ).join('')}</select>
      </div>
      <div id="words"></div>
      <div class="actions"><button class="btn" id="wstudy">Study these</button></div>
    </div>`;
}

function filterCards(items) {
  const query = removeAccents($('#wq').value.toLowerCase().trim());
  const course = $('#wc').value;
  const status = $('#ws').value;
  return items.filter(({ card, record }) => {
    if (course !== 'all' && card.course !== Number(course)) return false;
    if (query && !removeAccents(`${card.front} ${card.back}`.toLowerCase()).includes(query)) return false;
    if (status === 'all') return true;
    if (status === 'hard') return isHard(record);
    if (status === 'due') return isDue(record);
    return cardState(record) === status;
  });
}

/** Sort the card list. Cards never studied have no review dates, so they go last for those sorts. */
function sortCards(items) {
  const french = new Intl.Collator('fr', { sensitivity: 'base' });
  const english = new Intl.Collator('en', { sensitivity: 'base' });
  const withoutArticle = (text) => text.replace(/^(le |la |les |l'|l’|un |une |des |to )/i, '');
  const studied = (item) => item.record.s !== 'new';
  const studiedFirst = (compare) => (a, b) => studied(b) - studied(a) || (studied(a) ? compare(a, b) : 0);
  const comparisons = {
    soon: studiedFirst((a, b) => a.record.due - b.record.due),
    late: studiedFirst((a, b) => b.record.due - a.record.due),
    recent: studiedFirst((a, b) => b.record.lr - a.record.lr),
    hard: studiedFirst(
      (a, b) => b.record.lapses - a.record.lapses || a.record.ease - b.record.ease || a.record.ivl - b.record.ivl,
    ),
    reps: (a, b) => b.record.reps - a.record.reps,
    front: (a, b) => french.compare(withoutArticle(a.card.front), withoutArticle(b.card.front)),
    back: (a, b) => english.compare(withoutArticle(a.card.back), withoutArticle(b.card.back)),
  };
  const compare = comparisons[state.settings.wordSort];
  return compare ? [...items].sort(compare) : items; // the sort is stable, so ties keep course order
}

function drawCardList(subject, items) {
  const list = sortCards(filterCards(items));
  const shown = list.slice(0, MAX_LIST_ROWS);
  const now = Date.now();
  const nextReview = (record) => {
    if (record.s === 'new') return '';
    if (record.s === 'learn' || record.due <= now) return 'now';
    return 'in ' + formatInterval(record.due - now);
  };
  if (!list.length) {
    $('#words').innerHTML = '<p class="sub">No cards match.</p>';
  } else {
    const rows = shown.map(
      ({ card, record }) =>
        `<tr><td>${speakerButton(card.front, subject.speech_lang)}</td><td class="fr">${escapeHtml(card.front)}</td><td class="en">${escapeHtml(card.back)}</td>` +
        `<td class="m hide-s">${escapeHtml(courseName(card.course))}</td><td>${stateBadge(record, { withInterval: false })}</td><td class="m hide-s">${nextReview(record)}</td></tr>`,
    );
    const footer =
      list.length > shown.length
        ? `Showing ${MAX_LIST_ROWS} of ${list.length}. Refine the search to see more.`
        : plural(list.length, 'card');
    $('#words').innerHTML = `
      <div class="wscroll"><table class="wtable"><thead><tr><th></th><th>${escapeHtml(subject.front_label)}</th><th>${escapeHtml(subject.back_label)}</th>
        <th class="hide-s">Course</th><th>Status</th><th class="hide-s">Next</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
      <p class="more">${footer}</p>`;
  }
  $('#wstudy').disabled = !list.length;
  $('#wstudy').textContent = `Study these ${plural(list.length, 'card')}`;
  return list;
}

/* ───────── your data ───────── */

function dataPanel() {
  const where = currentUser()
    ? `Progress syncs to your account (${escapeHtml(currentUser().username)}) and is also kept in this browser.`
    : 'Progress is saved in this browser only. Sign in to keep it across browsers and devices.';
  return `
    <div class="panel">
      <div class="panel-h"><div><h2>Your data</h2><p class="sub">${where} Export it as a backup. These buttons cover every subject.</p></div></div>
      <div class="data">
        <button class="btn" id="exp">Export progress</button>
        <label class="btn" tabindex="0">Import progress<input type="file" id="imp" accept="application/json" hidden></label>
        <button class="btn danger" id="rst">Reset all progress</button>
      </div>
    </div>`;
}

function exportProgress() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' }));
  link.download = `revision-progress-${dateKey(new Date())}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

async function importProgress(file) {
  try {
    const imported = JSON.parse(await file.text());
    if (!imported.cards) throw new Error('not a progress export');
    const upgraded = withDefaults(imported);
    // Keep this browser's settings (subject, tab…) but take everything else from the file.
    replaceState({ ...state, ...upgraded, settings: { ...state.settings } });
    save();
    emit('progress-changed', { source: 'import' });
    toast('Progress imported');
  } catch {
    toast('That file isn’t a valid progress export');
  }
}

function resetProgress() {
  const scope = currentUser() ? ' on every device signed in to this account' : '';
  if (
    !confirm(
      `Reset all flashcard, grammar, verb and number progress for every subject${scope}? This cannot be undone. Consider exporting first.`,
    )
  ) {
    return;
  }
  Object.assign(state, { cards: {}, days: {}, gram: {}, verbs: {}, prac: {}, lessons: {}, resetAt: Date.now() });
  save();
  emit('progress-changed', { source: 'reset' });
  toast('Progress reset');
}

/* ───────── the tab ───────── */

export function renderProgress() {
  const subject = currentSubject();
  if (!subject) return;
  const items = withRecords(subject);
  const days = forecast(items);
  courseNames = new Map(
    coursesOf(subject).map((course) => [course.id, isFrench(subject) ? String(courseNumber(course)) : course.title]),
  );

  $('#progress').innerHTML =
    overviewPanel(subject, items) +
    forecastPanel(days) +
    coursePanel(subject, items) +
    cardListPanel(subject) +
    dataPanel();

  $$('.fcbtn').forEach((button) => {
    button.onclick = () => {
      const day = Number(button.dataset.day);
      openForecastDay = openForecastDay === day ? null : day;
      drawForecastDay(subject, days);
      if (openForecastDay != null) $('#fclist').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
  });
  drawForecastDay(subject, days);

  let listed = drawCardList(subject, items);
  const redraw = () => (listed = drawCardList(subject, items));
  $('#wq').oninput = redraw;
  $('#wc').onchange = redraw;
  $('#ws').onchange = redraw;
  $('#wo').onchange = (event) => {
    state.settings.wordSort = event.target.value;
    save();
    redraw();
  };
  $('#wstudy').onclick = () => studyNow(listed.map(({ card }) => cardKey(card)));

  $$('[data-study]').forEach((button) => {
    button.onclick = () => {
      setSelectedCourseIds(subject, [Number(button.dataset.study)]);
      state.settings.studyMode = 'smart';
      save();
      showTab('study');
      if (!studySelection()) toast('Nothing due in this course. Pick a mode to study it.');
    };
  });

  $('#exp').onclick = exportProgress;
  $('#imp').onchange = (event) => event.target.files[0] && importProgress(event.target.files[0]);
  $('label.btn').onkeydown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      $('#imp').click();
    }
  };
  $('#rst').onclick = resetProgress;
}
