/* The French Grammar tab: searchable notes, each with a self-test, that can be marked as understood. */
import { $, $$, ICONS, escapeHtml, markup } from './util.js';
import { on } from './events.js';
import { content, frenchCourse, save, state } from './state.js';
import { removeAccents } from './answers.js';
import { speakerButton } from './speech.js';

let expandAll = false;

/**
 * Render one block of a note (heading, paragraph, list, table, examples, tip or warning).
 * `lang` is the language the examples are read aloud in. (An options object, because
 * `blocks.map(noteBlock)` passes the array index as the second argument.)
 */
export function noteBlock(block, { lang = 'fr-FR' } = {}) {
  if (block.h) return `<h4>${markup(block.h)}</h4>`;
  if (block.p) return `<p>${markup(block.p)}</p>`;
  if (block.list) return `<ul>${block.list.map((item) => `<li>${markup(item)}</li>`).join('')}</ul>`;
  if (block.table) {
    const [header, ...rows] = block.table;
    const head = header.map((cell) => `<th>${markup(cell)}</th>`).join('');
    const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${markup(cell)}</td>`).join('')}</tr>`).join('');
    return `<div class="tw"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  if (block.ex) {
    const examples = block.ex.map(
      ([french, english]) =>
        `<div class="ex">${speakerButton(french, lang)}<div><div class="f">${markup(french)}</div><div class="e">${markup(english)}</div></div></div>`,
    );
    return `<div class="exs">${examples.join('')}</div>`;
  }
  if (block.tip) return `<div class="call tip"><b class="k">Tip</b><div>${markup(block.tip)}</div></div>`;
  if (block.warn) return `<div class="call warn"><b class="k">Watch out</b><div>${markup(block.warn)}</div></div>`;
  return '';
}

const searchableText = (topic) =>
  removeAccents(`${topic.t} ${topic.sum} ${JSON.stringify(topic.body)} ${JSON.stringify(topic.quiz)}`.toLowerCase());
const isUnderstood = (topic) => state.gram[topic.t] > 0;

/** Fill the course filter. Notes keep their course number even if that course was deleted. */
function renderCourseFilter() {
  const select = $('#gcourse');
  const current = select.value;
  const numbers = [...new Set(content.grammar.map((topic) => topic.c))].sort((a, b) => a - b);
  select.innerHTML =
    '<option value="all">All courses</option>' +
    numbers
      .map(
        (n) => `<option value="${n}">${n}${frenchCourse(n) ? '. ' + escapeHtml(frenchCourse(n).title) : ''}</option>`,
      )
      .join('');
  if ([...select.options].some((option) => option.value === current)) select.value = current;
}

function topicHtml(topic, open) {
  const understood = isUnderstood(topic);
  const quiz = topic.quiz?.length
    ? `<div class="quiz"><h4>Test yourself</h4>${topic.quiz
        .map(
          ([question, answer]) =>
            `<div class="qi"><span class="qq">${markup(question)}</span><button class="btn qbtn" data-a="${escapeHtml(answer)}">Show answer</button></div>`,
        )
        .join('')}</div>`
    : '';
  return `
    <details class="g" data-i="${topic.index}"${open ? ' open' : ''}>
      <summary><span class="gt">${escapeHtml(topic.t)}</span><span class="gs">${markup(topic.sum)}</span>
        <span class="gchev">${understood ? '<span class="gdone">✓ Understood</span>' : ''}${ICONS.chevron}</span></summary>
      <div class="gbody">${topic.body.map(noteBlock).join('')}${quiz}
        <div class="gfoot"><button class="btn gmark${understood ? ' on' : ''}" data-t="${escapeHtml(topic.t)}" aria-pressed="${understood}">${understood ? '✓ Understood' : 'Mark as understood'}</button></div>
      </div>
    </details>`;
}

export function renderGrammar() {
  if (!$('#gcourse').options.length) renderCourseFilter();
  const course = $('#gcourse').value;
  const query = removeAccents($('#gq').value.toLowerCase().trim());
  const filter = $('#gfilter').value;
  const openTopics = new Set($$('details.g[open]').map((details) => details.dataset.i));

  const topics = content.grammar
    .map((topic, index) => ({ ...topic, index }))
    .filter(
      (topic) =>
        (course === 'all' || topic.c === Number(course)) &&
        (!query || searchableText(topic).includes(query)) &&
        (filter === 'all' || (filter === 'done') === isUnderstood(topic)),
    );

  const understoodCount = content.grammar.filter(isUnderstood).length;
  const showing = topics.length !== content.grammar.length ? ` · showing ${topics.length}` : '';
  $('#gstat').textContent = `${understoodCount} of ${content.grammar.length} topics marked as understood${showing}`;

  let html = '';
  let lastCourse = null;
  for (const topic of topics) {
    if (topic.c !== lastCourse) {
      const title = frenchCourse(topic.c) ? ' · ' + escapeHtml(frenchCourse(topic.c).title) : '';
      html += `<div class="gcourse">Cours ${topic.c}${title}</div>`;
      lastCourse = topic.c;
    }
    const open = expandAll || openTopics.has(String(topic.index)) || (query && topics.length <= 3);
    html += topicHtml(topic, open);
  }
  $('#glist').innerHTML = html || '<p class="sub">No grammar notes match.</p>';
}

$('#gcourse').onchange = renderGrammar;
$('#gq').oninput = renderGrammar;
$('#gfilter').onchange = renderGrammar;
$('#gexpand').onclick = () => {
  expandAll = !expandAll;
  $('#gexpand').textContent = expandAll ? 'Collapse all' : 'Expand all';
  if (!expandAll) $$('details.g').forEach((details) => (details.open = false));
  renderGrammar();
};

$('#glist').addEventListener('click', (event) => {
  const showAnswer = event.target.closest('.qbtn');
  const mark = event.target.closest('.gmark');
  if (showAnswer) {
    const answer = document.createElement('span');
    answer.className = 'qa';
    answer.textContent = showAnswer.dataset.a;
    showAnswer.replaceWith(answer);
  }
  if (mark) {
    const title = mark.dataset.t;
    state.gram[title] = state.gram[title] > 0 ? -Date.now() : Date.now(); // negative = unmarked, but keeps its time
    save();
    renderGrammar();
  }
});

on('content-changed', renderCourseFilter); // course titles may have changed
