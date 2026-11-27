/*
 * The app shell: the header (title, today's counts, account button), the tab bar for the current
 * subject, and moving between the subject picker and a subject's tabs.
 *
 * Feature modules register a render function per tab (see main.js), so they can switch tabs
 * without importing each other.
 */
import { $, dateKey, escapeHtml, todayKey } from './util.js';
import {
  cardKey,
  cardsOf,
  content,
  currentSubject,
  isFrench,
  practiceLanguage,
  saveLocal,
  state,
  subjectById,
} from './state.js';
import { isDue, recordFor } from './srs.js';

const TABS = {
  french: [
    ['study', 'Flashcards'],
    ['verbs', 'Verbs'],
    ['numbers', 'Numbers & time'],
    ['grammar', 'Grammar'],
    ['progress', 'Progress'],
  ],
};
const ROADMAP_TAB = ['roadmap', 'Roadmap'];
const STUDY_TAB = ['study', 'Flashcards'];
const PRACTICE_TABS = [
  ['verbs', 'Verbs'],
  ['numbers', 'Numbers & time'],
];
const PROGRESS_TAB = ['progress', 'Progress'];
const SECTIONS = ['home', 'roadmap', 'study', 'verbs', 'numbers', 'grammar', 'progress'];

/** Colour themes a subject can use (the colours themselves are in app.css, under body[data-theme]). */
export const SUBJECT_THEMES = [
  ['', 'Default (blue)'],
  ['france', 'France (blue, white, red)'],
  ['spain', 'Spain (red and yellow)'],
  ['teal', 'Teal'],
  ['plum', 'Plum'],
];

/** Headings for subjects with a built-in roadmap, in the subject's own language. */
const ROADMAP_TITLES = { spanish: 'Repaso <em>de español</em>' };

const renderers = {};

/** Register how to draw a tab (or 'home', the subject picker) when it is shown or refreshed. */
export function registerView(name, render) {
  renderers[name] = render;
}

/** A subject's tabs: French has its own set; others get a Roadmap and Verbs / Numbers tabs when they have them. */
export function tabsFor(subject) {
  if (isFrench(subject)) return TABS.french;
  return [
    ...(subject?.roadmap && content.roadmaps[subject.roadmap] ? [ROADMAP_TAB] : []),
    STUDY_TAB,
    ...(practiceLanguage(subject) ? PRACTICE_TABS : []),
    PROGRESS_TAB,
  ];
}

/** The tab a subject opens on: its roadmap if it has one, otherwise the flashcards. */
export const firstTab = (subject) => tabsFor(subject)[0][0];

/** Which view is on screen: 'home' or one of the current subject's tabs. */
export function currentView() {
  return currentSubject() ? state.settings.tab : 'home';
}

function renderTitle() {
  const subject = currentSubject();
  const title = $('#apptitle');
  if (!subject) title.innerHTML = 'Revision';
  else if (isFrench(subject)) title.innerHTML = 'Révisions <em>de français</em>';
  else if (ROADMAP_TITLES[subject.roadmap]) title.innerHTML = ROADMAP_TITLES[subject.roadmap];
  else title.innerHTML = `Revision <em>· ${escapeHtml(subject.name)}</em>`;
  document.title = subject ? `${subject.name} · Revision` : 'Revision';
  document.body.dataset.theme = subject?.theme ?? 'home'; // colours and header stripe, see app.css
}

function renderTabBar() {
  const subject = currentSubject();
  const bar = $('#tabs');
  bar.hidden = !subject;
  if (!subject) return;
  const tab = state.settings.tab;
  bar.innerHTML =
    '<button type="button" class="tabhome" data-home="1" title="Choose another subject">← Subjects</button>' +
    tabsFor(subject)
      .map(
        ([name, label]) =>
          `<button role="tab" data-tab="${name}" aria-selected="${name === tab}">${escapeHtml(label)}</button>`,
      )
      .join('');
}

/** Consecutive days with at least one rating, counting today only once something is done. */
function streak() {
  let days = 0;
  const date = new Date();
  if (!state.days[todayKey()]) date.setDate(date.getDate() - 1);
  while (state.days[dateKey(date)]) {
    days++;
    date.setDate(date.getDate() - 1);
  }
  return days;
}

/** The pills in the header: due cards (this subject, or all on the picker), reviews today, streak. */
export function renderHeaderCounts() {
  const subject = currentSubject();
  const cards = subject ? cardsOf(subject) : content.cards;
  const due = cards.filter((card) => isDue(recordFor(cardKey(card)))).length;
  const days = streak();
  $('#today').innerHTML =
    `<span class="pill"><b>${due}</b> due</span>` +
    `<span class="pill"><b>${state.days[todayKey()] || 0}</b> reviewed today</span>` +
    `<span class="pill"><b>${days}</b> day${days === 1 ? '' : 's'} streak</span>`;
}

export function renderHeader() {
  renderTitle();
  renderTabBar();
  renderHeaderCounts();
}

/** Show one of the current subject's tabs (falling back to Flashcards if it doesn't have that tab). */
export function showTab(name) {
  const subject = currentSubject();
  if (!subject) return showHome();
  const tab = tabsFor(subject).some(([tabName]) => tabName === name) ? name : 'study';
  state.settings.tab = tab;
  saveLocal();
  renderHeader();
  for (const section of SECTIONS) $('#' + section).hidden = section !== tab;
  renderers[tab]?.();
  return tab;
}

/** Open a subject on its Flashcards tab (or another tab). */
export function openSubject(subjectId, tab = firstTab(subjectById(subjectId))) {
  state.settings.subject = subjectId;
  return showTab(tab);
}

/** Go back to the subject picker. */
export function showHome() {
  state.settings.subject = null;
  saveLocal();
  renderHeader();
  for (const section of SECTIONS) $('#' + section).hidden = section !== 'home';
  renderers.home?.();
  window.scrollTo({ top: 0 });
}

/** Re-draw whatever is on screen, e.g. after a sync brought in progress from another device. */
export function refreshView() {
  renderHeader();
  renderers[currentView()]?.({ refresh: true });
}

$('#tabs').addEventListener('click', (event) => {
  if (event.target.closest('[data-home]')) return showHome();
  const tab = event.target.closest('[data-tab]');
  if (tab) showTab(tab.dataset.tab);
});

/** The number of due cards in a subject, for the subject picker. */
export const dueCount = (subject) => cardsOf(subject).filter((card) => isDue(recordFor(cardKey(card)))).length;
