/*
 * The Roadmap tab, for subjects with a built-in roadmap (Spanish): a sequence of lessons, each with
 * a goal, grammar notes, speaking tasks and its own course of flashcards. Lessons can be marked as
 * complete (stored in state.lessons and synced like the rest of the progress).
 */
import { $, ICONS, escapeHtml, markup, plural, toast } from './util.js';
import { cardKey, cardsOf, content, coursesOf, currentSubject, save, setSelectedCourseIds, state } from './state.js';
import { cardState, isDue, recordFor } from './srs.js';
import { noteBlock } from './grammar.js';
import { showTab } from './shell.js';
import { studySelection } from './flashcards.js';

const openLessons = new Set(); // lessons expanded on screen, kept across re-renders
let openedUpNext = false; // the first time, open the lesson to do next

const isComplete = (lesson) => state.lessons[lesson.id] > 0;

/** The course holding a lesson's cards, and how far along those cards are. */
function lessonCards(subject, lesson) {
  const course = coursesOf(subject).find((c) => c.lesson === lesson.id);
  const cards = course ? cardsOf(subject).filter((card) => card.course === course.id) : [];
  const records = cards.map((card) => recordFor(cardKey(card)));
  return {
    course,
    total: cards.length,
    started: records.filter((record) => record.s !== 'new').length,
    mastered: records.filter((record) => cardState(record) === 'mastered').length,
    due: records.filter(isDue).length,
  };
}

function progressBar(done, total, label) {
  const percent = total ? Math.round((100 * done) / total) : 0;
  return `<div class="rbar" role="progressbar" aria-label="${label}" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${percent}%"></i></div>`;
}

function introPanel(roadmap, lessons) {
  const done = lessons.filter(isComplete).length;
  const next = lessons.find((lesson) => !isComplete(lesson));
  const nextButton = next
    ? `<button class="primary" data-goto="${next.id}">Up next: ${lessons.indexOf(next) + 1}. ${escapeHtml(next.title)}</button>`
    : '<p class="sub">¡Enhorabuena! You have completed every lesson. Keep reviewing your cards to stay sharp.</p>';
  return `
    <div class="panel">
      <div class="panel-h"><div><h2>${escapeHtml(roadmap.intro.title)}</h2><p class="sub">${markup(roadmap.intro.summary)}</p></div></div>
      <div class="rsummary"><b>${done} of ${lessons.length}</b> lessons complete${progressBar(done, lessons.length, 'Lessons complete')}</div>
      <div class="actions">${nextButton}</div>
      <details class="rhow"><summary>How to use this roadmap ${ICONS.chevron}</summary>
        <ol>${roadmap.intro.how.map((step) => `<li>${markup(step)}</li>`).join('')}</ol>
        <p class="sub">${markup(roadmap.intro.pace)}</p>
      </details>
    </div>`;
}

function lessonHtml(subject, lesson, number, upNext) {
  const cards = lessonCards(subject, lesson);
  const complete = isComplete(lesson);
  const lang = subject.speech_lang || 'es-ES';
  const open = openLessons.has(lesson.id);
  const cardInfo = cards.total
    ? `${cards.started} of ${plural(cards.total, 'card')} started · ${cards.mastered} mastered${cards.due ? ` · <b>${cards.due} due</b>` : ''}`
    : 'No cards (the course was removed)';
  const studyButton = cards.total
    ? `<button class="primary" data-study="${lesson.id}">Study this lesson’s cards</button>`
    : '';
  return `
    <details class="lesson${complete ? ' done' : ''}${upNext ? ' next' : ''}" data-lesson="${lesson.id}"${open ? ' open' : ''}>
      <summary>
        <span class="lnum">${complete ? '✓' : number}</span>
        <span class="ltext"><span class="ltitle">${escapeHtml(lesson.title)}${upNext ? ' <span class="badge b-learn">Up next</span>' : ''}</span>
          <span class="lsub">${escapeHtml(lesson.english)} · ${cardInfo}</span></span>
        <span class="gchev">${ICONS.chevron}</span>
      </summary>
      <div class="gbody">
        <div class="call tip"><b class="k">Goal</b><div>${markup(lesson.goal)}</div></div>
        <h4>Grammar focus</h4>
        ${lesson.grammar.map((block) => noteBlock(block, { lang })).join('')}
        <h4>Speaking tasks</h4>
        <p class="sub">Do these out loud, ideally with a tutor or a language-exchange partner.</p>
        <ol class="speaking">${lesson.speaking.map((task) => `<li>${markup(task)}</li>`).join('')}</ol>
        <div class="actions">
          ${studyButton}
          <button class="btn gmark${complete ? ' on' : ''}" data-complete="${lesson.id}" aria-pressed="${complete}">${complete ? '✓ Lesson complete' : 'Mark lesson complete'}</button>
        </div>
      </div>
    </details>`;
}

function levelPanel(subject, level, lessons, upNextId) {
  const own = lessons.filter((lesson) => lesson.level === level.id);
  const done = own.filter(isComplete).length;
  const checkpoint = `
    <div class="checkpoint${done === own.length ? ' reached' : ''}">
      <h3>${escapeHtml(level.id)} checkpoint${done === own.length ? ' ✓' : ''}</h3>
      <p class="sub">When you finish these lessons, you should be able to:</p>
      <ul>${level.can_do.map((item) => `<li>${markup(item)}</li>`).join('')}</ul>
    </div>`;
  return `
    <div class="panel">
      <div class="panel-h"><div><h2>${escapeHtml(level.title)}</h2><p class="sub">${markup(level.summary)}</p></div>
        <p class="sub">${done} of ${own.length} complete${
          done < own.length
            ? ` · <button class="link" data-complete-level="${level.id}">Mark all complete</button>`
            : ''
        }</p></div>
      <div class="lessons">${own.map((lesson) => lessonHtml(subject, lesson, lessons.indexOf(lesson) + 1, lesson.id === upNextId)).join('')}</div>
      ${checkpoint}
    </div>`;
}

export function renderRoadmap() {
  const subject = currentSubject();
  const roadmap = subject && content.roadmaps[subject.roadmap];
  if (!roadmap) return;
  const lessons = roadmap.lessons;
  const upNext = lessons.find((lesson) => !isComplete(lesson));
  if (!openedUpNext && upNext) {
    openLessons.add(upNext.id);
    openedUpNext = true;
  }
  $('#roadmap').innerHTML =
    introPanel(roadmap, lessons) +
    roadmap.levels.map((level) => levelPanel(subject, level, lessons, upNext?.id)).join('');
}

function studyLesson(lessonId) {
  const subject = currentSubject();
  const lesson = content.roadmaps[subject.roadmap].lessons.find((l) => l.id === lessonId);
  const { course } = lessonCards(subject, lesson);
  setSelectedCourseIds(subject, [course.id]);
  state.settings.studyMode = 'smart';
  save();
  showTab('study');
  if (!studySelection()) toast('Nothing due in this lesson right now. Choose “Everything” to go over all its cards.');
}

$('#roadmap').addEventListener('click', (event) => {
  const study = event.target.closest('[data-study]');
  const complete = event.target.closest('[data-complete]');
  const goto = event.target.closest('[data-goto]');
  const completeLevel = event.target.closest('[data-complete-level]');
  if (study) {
    studyLesson(study.dataset.study);
  } else if (complete) {
    const id = complete.dataset.complete;
    state.lessons[id] = state.lessons[id] > 0 ? -Date.now() : Date.now(); // negative = unmarked, but keeps its time
    save();
    renderRoadmap();
    if (state.lessons[id] > 0) toast('Lesson complete. ¡Muy bien!');
  } else if (completeLevel) {
    // For levels you already know, e.g. the A1–A2 refresher. Each lesson can still be unmarked.
    const roadmap = content.roadmaps[currentSubject().roadmap];
    const level = completeLevel.dataset.completeLevel;
    for (const lesson of roadmap.lessons) {
      if (lesson.level === level && !isComplete(lesson)) state.lessons[lesson.id] = Date.now();
    }
    save();
    renderRoadmap();
    toast(`${level} marked as complete`);
  } else if (goto) {
    openLessons.add(goto.dataset.goto);
    renderRoadmap();
    $(`[data-lesson="${goto.dataset.goto}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// Remember which lessons are open, so re-rendering (e.g. after a sync) doesn't collapse them.
$('#roadmap').addEventListener(
  'toggle',
  (event) => {
    const lesson = event.target.dataset?.lesson;
    if (!lesson) return;
    if (event.target.open) openLessons.add(lesson);
    else openLessons.delete(lesson);
  },
  true,
);
