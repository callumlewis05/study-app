/* The subject picker: the page for choosing what to study, and for adding a new subject. */
import { $, escapeHtml, plural, toast } from './util.js';
import { emit } from './events.js';
import { cardKey, cardsOf, content, coursesOf, isFrench, reindex, save } from './state.js';
import { cardState, recordFor } from './srs.js';
import { SPEECH_LANGUAGES } from './speech.js';
import { api, currentUser, handleSignedOut, openAccountDialog } from './sync.js';
import { dueCount, openSubject } from './shell.js';
import { openEditor, subjectFields } from './editor.js';
import { showSetup } from './flashcards.js';

const NEW_SUBJECT = {
  name: '',
  front_label: 'Question',
  back_label: 'Answer',
  speech_lang: '',
  special_chars: '',
  theme: '',
};

function subjectStats(subject) {
  const counts = { new: 0, learn: 0, young: 0, mastered: 0 };
  for (const card of cardsOf(subject)) counts[cardState(recordFor(cardKey(card)))]++;
  return counts;
}

function subjectTile(subject) {
  const total = cardsOf(subject).length;
  const due = dueCount(subject);
  const stats = subjectStats(subject);
  const learning = stats.learn + stats.young;
  let extras = 'Flashcards';
  if (isFrench(subject)) extras = 'Flashcards · Verbs · Numbers & time · Grammar';
  else if (content.roadmaps[subject.roadmap]) {
    extras = `Roadmap of ${content.roadmaps[subject.roadmap].lessons.length} lessons · Flashcards`;
  }
  const bar = total
    ? `<div class="stack" aria-hidden="true">
         ${stats.mastered ? `<i style="flex:${stats.mastered};background:var(--s1)"></i>` : ''}
         ${learning ? `<i style="flex:${learning};background:var(--s2)"></i>` : ''}
         ${stats.new ? `<i style="flex:${stats.new};background:transparent"></i>` : ''}
       </div>`
    : '';
  return `
    <button type="button" class="subject" data-subject="${subject.id}" data-theme="${escapeHtml(subject.theme)}">
      <span class="subject-h"><span class="subject-name">${escapeHtml(subject.name)}</span>${due ? `<span class="duepill">${due} due</span>` : ''}</span>
      <span class="sub">${extras}</span>
      <span class="sub">${plural(coursesOf(subject).length, 'course')} · ${plural(total, 'card')} · ${stats.mastered} mastered</span>
      ${bar}
    </button>`;
}

function newSubjectPanel() {
  if (!currentUser()) {
    return `
      <div class="panel">
        <h2>Add a subject</h2>
        <p class="sub">Sign in to create your own subjects with their own courses and flashcards, e.g. vocabulary for another language, formulas or definitions.</p>
        <div class="actions"><button class="btn" id="hsign">Sign in</button></div>
      </div>`;
  }
  const languages = SPEECH_LANGUAGES.map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
  return `
    <details class="panel rules" id="hnewbox">
      <summary><h2>Add a subject</h2></summary>
      <p class="sub">Any subject you can learn with flashcards: another language, formulas, definitions, dates… You can change all of this later.</p>
      <form class="subject-form" id="hnew" autocomplete="off">
        ${subjectFields(NEW_SUBJECT, languages)}
        <div class="actions"><button class="primary">Create subject</button></div>
      </form>
    </details>`;
}

export function renderHome() {
  $('#home').innerHTML = `
    <div class="panel">
      <div class="panel-h"><div><h2>What would you like to study?</h2>
        <p class="sub">Each subject has its own courses, flashcards and progress. French also has verb, number and grammar practice.</p></div></div>
      <div class="subjects">${content.subjects.map(subjectTile).join('')}</div>
    </div>
    ${newSubjectPanel()}`;
}

async function createSubject(form) {
  const fields = Object.fromEntries(new FormData(form));
  let result;
  try {
    result = await api('/api/subjects', 'POST', fields);
  } catch (failure) {
    if (failure.status === 401) handleSignedOut();
    toast(failure.message);
    return;
  }
  content.subjects.push(result.subject);
  reindex();
  save();
  emit('content-changed');
  openSubject(result.subject.id);
  openEditor(showSetup);
  toast(`${result.subject.name} created. Add a course to put your cards in.`);
}

$('#home').addEventListener('click', (event) => {
  const tile = event.target.closest('[data-subject]');
  if (tile) openSubject(Number(tile.dataset.subject));
  else if (event.target.id === 'hsign') openAccountDialog();
});

$('#home').addEventListener('submit', (event) => {
  event.preventDefault();
  if (event.target.id === 'hnew') createSubject(event.target);
});
