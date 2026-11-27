/*
 * The Verbs tab: conjugation practice, one form at a time or a whole table, for French and Spanish.
 *
 * Verb data comes from practice.py (French) and practice_es.py (Spanish). Each verb has a full table
 * per tense; a form can list alternatives separated by "|", the first one shown. Verbs you get wrong
 * are picked more often. Everything language-specific is in LANGUAGES below.
 */
import { $, $$, escapeHtml, insertAtCursor, markup, segmented } from './util.js';
import { content, currentSubject, practiceLanguage, practiceSettings, save, state } from './state.js';
import { normalize, removeAccents } from './answers.js';
import { speakerButton } from './speech.js';
import { noteBlock } from './grammar.js';

const LANGUAGES = {
  fr: {
    speech: 'fr-FR',
    groups: [
      ['er', '-er verbs'],
      ['ir', '-ir verbs (finir)'],
      ['re', '-re verbs (attendre)'],
      ['irr', 'Irregular'],
    ],
    groupNames: { er: '-er', ir: '-ir', re: '-re', irr: 'irregular' },
    tenses: [
      ['pres', 'Présent'],
      ['pc', 'Passé composé'],
      ['fp', 'Futur proche'],
      ['imp', 'Impératif'],
    ],
    plainSubjects: ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'],
    imperativeSubjects: ['(tu)', '(nous)', '(vous)'],
    accents: 'é è ê à â ç î ï ô û ù'.split(' '),
    subjectPrefix: /^(je |j'|tu |il |elle |on |nous |vous |ils |elles |il\/elle |ils\/elles )/,
    reflexivePrefix: /^(me |te |se |nous |vous |m'|t'|s')/,
    closeEnough: ['right', 'accent', 'hyphen'], // results that count as correct
    include: [
      ['includeReflexive', 'Reflexive verbs (se laver…)'],
      ['includeSpellingChanges', '-er spelling changes (manger, acheter…)'],
    ],
    statsKey: (infinitive) => infinitive, // progress keys from the French-only version
    imperative: (form) => form + ' !',
    nothingHint: 'pouvoir, vouloir and devoir have no imperative',
  },
  es: {
    speech: 'es-ES',
    groups: [
      ['ar', '-ar verbs'],
      ['er', '-er verbs'],
      ['ir', '-ir verbs'],
      ['stem', 'Stem-changing'],
      ['irr', 'Irregular'],
    ],
    groupNames: { ar: '-ar', er: '-er', ir: '-ir', stem: 'stem-changing', irr: 'irregular' },
    tenses: [
      ['pres', 'Presente'],
      ['perf', 'Perfecto'],
      ['pret', 'Indefinido'],
      ['impf', 'Imperfecto'],
      ['fut', 'Futuro'],
      ['cond', 'Condicional'],
      ['subjunctive', 'Subjuntivo'],
      ['imp', 'Imperativo'],
    ],
    plainSubjects: ['yo', 'tú', 'él / ella / usted', 'nosotros', 'vosotros', 'ellos / ellas / ustedes'],
    imperativeSubjects: ['(tú)', '(usted)', '(nosotros)', '(vosotros)', '(ustedes)'],
    accents: 'á é í ó ú ñ ü'.split(' '),
    subjectPrefix:
      /^(yo |tú |tu |él |el |ella |usted |nosotros |nosotras |vosotros |vosotras |ellos |ellas |ustedes |él\/ella |ellos\/ellas )/,
    reflexivePrefix: /^(me |te |se |nos |os )/,
    closeEnough: ['right'], // accents change the meaning in Spanish: hablo (I speak) vs habló (he spoke)
    include: [['includeReflexive', 'Reflexive verbs (levantarse…)']],
    statsKey: (infinitive) => 'es:' + infinitive, // keeps Spanish apart from French verbs like dormir
    imperative: (form) => '¡' + form + '!',
    nothingHint: 'poder, querer, saber and reflexive verbs have no imperative here',
  },
};

const questions = {}; // per language: { verb, tense, person, done, result, input, inputs, score }
const sessions = {}; // per language: { right, total, streak, best, missed }

/** Everything about the current subject's language: its config, verbs, groups and settings. */
function current() {
  const code = practiceLanguage(currentSubject()) ?? 'fr';
  const data = content.verbPractice[code] ?? { verbs: [], groups: [] };
  sessions[code] ??= { right: 0, total: 0, streak: 0, best: 0, missed: [] };
  return {
    code,
    config: LANGUAGES[code],
    verbs: data.verbs,
    groups: data.groups,
    tenseNotes: data.tense_notes ?? {},
    settings: practiceSettings(code),
    session: sessions[code],
  };
}

const tenseName = (config, tense) => Object.fromEntries(config.tenses)[tense];
const firstForm = (form) => form.split('|')[0];

/* ───────── choosing a question ───────── */

function verbPool({ verbs, settings }) {
  return verbs.filter((verb) =>
    settings.verbFocus
      ? verb.inf === settings.verbFocus
      : settings.verbGroups.includes(verb.g) &&
        (settings.includeReflexive || !verb.pron) &&
        (settings.includeSpellingChanges || !verb.spell),
  );
}

/** The selected tenses this verb has (some verbs have no imperative). */
const tensesFor = (verb, settings) => settings.verbTenses.filter((tense) => verb[tense]?.length);

function subjectFor(config, verb, tense, person) {
  if (tense === 'imp') return config.imperativeSubjects[person];
  if (verb[`${tense}_subj`]) return verb[`${tense}_subj`][person]; // French passé composé: j'ai, but je suis
  if (tense === 'pres') return verb.subj[person];
  return config.plainSubjects[person];
}

/** The whole phrase, e.g. "j'aime", "nous allons partir", "Finis !", "¡Habla!". */
function phrase(config, verb, tense, person, form) {
  if (tense === 'imp') return config.imperative(firstForm(form));
  const subject = subjectFor(config, verb, tense, person);
  return (subject.endsWith("'") ? subject : subject + ' ') + firstForm(form);
}

/** Verbs with more mistakes get more weight; unseen verbs get a little extra. */
function weight(config, verb) {
  const stats = state.verbs[config.statsKey(verb.inf)];
  return stats ? 1 + (4 * stats.w) / (stats.r + stats.w + 1) : 1.5;
}

function pickQuestion(language) {
  const { config, settings } = language;
  const previous = questions[language.code];
  const pool = verbPool(language).filter((verb) => tensesFor(verb, settings).length);
  if (!pool.length) return null;
  let remaining = Math.random() * pool.reduce((sum, verb) => sum + weight(config, verb), 0);
  let verb = pool[pool.length - 1];
  for (const candidate of pool) {
    remaining -= weight(config, candidate);
    if (remaining <= 0) {
      verb = candidate;
      break;
    }
  }
  const tenses = tensesFor(verb, settings);
  const tense = tenses[Math.floor(Math.random() * tenses.length)];
  const people = verb[tense].length;
  let person = Math.floor(Math.random() * people);
  if (previous && previous.verb === verb && previous.tense === tense && previous.person === person) {
    person = (person + 1) % people; // don't ask the same thing twice in a row
  }
  return { verb, tense, person, done: false, result: null };
}

/* ───────── grading ───────── */

/** 'right', 'accent', 'hyphen', 'refl' (reflexive pronoun missing), 'wrong' or 'blank'. */
function gradeVerb(config, input, expected, verb) {
  const answer = normalize(input);
  if (!answer) return 'blank';
  const candidates = [answer, answer.replace(config.subjectPrefix, '')]; // typing the subject is optional
  let best = 'wrong';
  for (const alternative of expected.split('|')) {
    const target = normalize(alternative);
    for (const candidate of candidates) {
      if (candidate === target) return 'right';
      if (removeAccents(candidate) === removeAccents(target)) best = 'accent';
      else if (best === 'wrong' && candidate.replace(/-/g, ' ') === target.replace(/-/g, ' ')) best = 'hyphen';
      else if (best === 'wrong' && verb.pron && target.replace(config.reflexivePrefix, '') === candidate) best = 'refl';
    }
  }
  return best;
}

function verdictFor(code, result) {
  const verdicts = {
    right: ['v-right', 'Correct!'],
    accent:
      code === 'es'
        ? ['v-close', 'Almost: check the accents (they change the meaning).']
        : ['v-close', 'Almost: check the accents.'],
    hyphen: ['v-close', 'Almost: the imperative needs a hyphen.'],
    refl: ['v-wrong', 'Don’t forget the reflexive pronoun.'],
    wrong: ['v-wrong', 'Not quite.'],
    blank: ['v-wrong', 'Here’s the answer.'],
  };
  return verdicts[result];
}

function record(language, verb, correct) {
  const { config, session } = language;
  const key = config.statsKey(verb.inf);
  const stats = state.verbs[key] || { r: 0, w: 0 };
  state.verbs[key] = { r: stats.r + (correct ? 1 : 0), w: stats.w + (correct ? 0 : 1), m: Date.now() };
  save();
  session.total++;
  if (correct) {
    session.right++;
    session.streak++;
    session.best = Math.max(session.best, session.streak);
  } else {
    session.streak = 0;
  }
}

/* ───────── drawing ───────── */

function groupRule(language, verb) {
  const group = language.groups.find((g) => g.g === verb.g);
  return verb.spell || !group ? '' : group.rule;
}

function conjugationTable(language, verb, tense, highlight) {
  const { config } = language;
  const rows = verb[tense].map((form, person) => {
    const others = form.includes('|')
      ? ` <span class="alt">or ${escapeHtml(form.split('|').slice(1).join(', '))}</span>`
      : '';
    return `<tr${person === highlight ? ' class="hl"' : ''}><td>${escapeHtml(subjectFor(config, verb, tense, person))}</td><td>${escapeHtml(firstForm(form))}${others}</td></tr>`;
  });
  return `<div class="tw vt"><table><thead><tr><th colspan="2">${escapeHtml(verb.inf)} · ${tenseName(config, tense)}</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

function frenchNotes(language, verb, tense) {
  const notes = [];
  if (tense === 'pc') {
    notes.push('Passé composé = **avoir** or **être** in the present + the past participle.');
    if (verb.aux === 'être') {
      notes.push(
        verb.pron
          ? 'Reflexive verbs always take **être**, and the participle agrees with the subject: elle s’est levé**e**.'
          : `**${verb.inf}** takes **être**, so the participle agrees with the subject: elle est ${verb.participle}**e**, ils sont ${verb.participle}**s**.`,
      );
    } else {
      notes.push(`**${verb.inf}** takes **avoir**: no agreement with the subject (elles ont ${verb.participle}).`);
    }
    notes.push(`Participle: **${verb.participle}**.`);
    return notes;
  }
  if (tense === 'fp') {
    notes.push(
      'Futur proche = **aller** in the present + the infinitive' +
        (verb.pron ? ' (the reflexive pronoun goes before the infinitive).' : '.'),
    );
  } else if (tense === 'imp') {
    notes.push(
      verb.g === 'er' && !verb.spell
        ? 'Impératif of -er verbs: the tu form drops its -s.'
        : 'Impératif: tu / nous / vous forms of the present, without the subject.',
    );
    if (verb.pron) notes.push('Reflexive: verb + hyphen + toi / nous / vous.');
  } else if (groupRule(language, verb) && verb.g !== 'irr') {
    notes.push(`${language.config.groupNames[verb.g]} verbs: ${groupRule(language, verb)}`);
  }
  if (verb.note && tense !== 'fp') notes.push(verb.note);
  return notes;
}

function spanishNotes(language, verb, tense) {
  const notes = [];
  if (language.tenseNotes[tense]) notes.push(language.tenseNotes[tense]);
  if (tense === 'pres' && groupRule(language, verb) && ['ar', 'er', 'ir'].includes(verb.g)) {
    notes.push(`${language.config.groupNames[verb.g]} verbs: ${groupRule(language, verb)}`);
  }
  if (verb.note) notes.push(verb.note);
  return notes;
}

function explanation(language, verb, tense) {
  const notes = language.code === 'es' ? spanishNotes(language, verb, tense) : frenchNotes(language, verb, tense);
  return notes.length
    ? `<div class="call tip"><b class="k">Rule</b><div>${notes.map(markup).join('<br>')}</div></div>`
    : '';
}

const toggle = (name, value, on, label) =>
  `<button type="button" class="tchip${on ? ' on' : ''}" data-toggle="${name}" data-v="${value}" aria-pressed="${on}">${label}</button>`;

function settingsPanel(language, pool) {
  const { config, verbs, settings } = language;
  const groupSize = (group) =>
    verbs.filter(
      (verb) =>
        verb.g === group &&
        (settings.includeReflexive || !verb.pron) &&
        (settings.includeSpellingChanges || !verb.spell),
    ).length;
  const verbOptions = config.groups
    .map(([group, label]) => {
      const options = verbs
        .filter((verb) => verb.g === group)
        .map(
          (verb) =>
            `<option value="${escapeHtml(verb.inf)}"${settings.verbFocus === verb.inf ? ' selected' : ''}>${escapeHtml(verb.inf)} · ${escapeHtml(verb.en)}</option>`,
        );
      return `<optgroup label="${escapeHtml(label)}">${options.join('')}</optgroup>`;
    })
    .join('');
  return `
    <div class="panel">
      <div class="panel-h"><div><h2>Conjugation practice</h2><p class="sub">Verbs you get wrong come up more often.</p></div></div>
      <div class="vset">
        <div class="opt"><span class="lbl">Verb groups</span><div class="tchips">${config.groups
          .map(([g, label]) =>
            toggle('verbGroups', g, settings.verbGroups.includes(g), `${label} <small>${groupSize(g)}</small>`),
          )
          .join('')}</div></div>
        <div class="opt"><span class="lbl">Tenses</span><div class="tchips">${config.tenses
          .map(([t, label]) => toggle('verbTenses', t, settings.verbTenses.includes(t), label))
          .join('')}</div></div>
        <div class="opt"><span class="lbl">Include</span><div class="tchips">
          ${config.include.map(([name, label]) => toggle(name, 1, settings[name], label)).join('')}
        </div></div>
        <div class="opt vrow">
          <div><span class="lbl">Practice</span>${segmented(
            'verbMode',
            [
              ['quiz', 'One form at a time'],
              ['table', 'Whole table'],
            ],
            settings.verbMode,
          )}</div>
          <div><label class="lbl" for="vverb">Verb</label><select id="vverb"><option value="">Any verb from the groups above (${pool.length})</option>${verbOptions}</select></div>
        </div>
      </div>
    </div>`;
}

export function renderVerbs() {
  const language = current();
  const pool = verbPool(language);
  const ruleTabs = language.groups
    .map(
      (group, i) =>
        `<button type="button" data-rule="${group.g}" class="${i ? '' : 'on'}">${escapeHtml(language.config.groupNames[group.g])}</button>`,
    )
    .join('');
  $('#verbs').innerHTML = `
    ${settingsPanel(language, pool)}
    <div class="panel drill" id="vdrill" aria-live="polite"></div>
    <div class="panel" id="vstats"></div>
    <details class="panel rules"><summary><h2>How the verb groups work</h2></summary>
      <div class="seg vrtabs" role="tablist">${ruleTabs}</div><div class="gbody" id="vrules"></div></details>`;
  if (language.groups.length) showRules(language.groups[0].g);
  const question = questions[language.code];
  const stillValid =
    question && pool.includes(question.verb) && tensesFor(question.verb, language.settings).includes(question.tense);
  if (stillValid) drawQuestion();
  else nextQuestion();
  renderVerbStats();
}

function showRules(groupId) {
  const language = current();
  const group = language.groups.find((g) => g.g === groupId);
  $('#vrules').innerHTML = group.body.map((block) => noteBlock(block, { lang: language.config.speech })).join('');
  $$('.vrtabs button').forEach((button) => button.classList.toggle('on', button.dataset.rule === groupId));
}

function nextQuestion() {
  const language = current();
  questions[language.code] = pickQuestion(language);
  drawQuestion();
}

const accentButtons = (config) =>
  `<div class="accents">${config.accents.map((char) => `<button type="button" tabindex="-1" data-ch="${char}">${char}</button>`).join('')}</div>`;

function drawTableQuestion(language, question, box, header) {
  const { config } = language;
  const { verb, tense } = question;
  const people = verb[tense].length;
  const rowClass = (result) => {
    if (!result) return '';
    if (result === 'right') return ' ok';
    return config.closeEnough.includes(result) || result === 'accent' ? ' close' : ' bad';
  };
  const rows = [...Array(people).keys()].map((person) => {
    const result = question.result?.[person];
    const correction =
      question.done && result !== 'right'
        ? `<span class="va">${escapeHtml(firstForm(verb[tense][person]))}</span>`
        : '';
    return (
      `<label class="vtr${rowClass(result)}"><span class="vs">${escapeHtml(subjectFor(config, verb, tense, person))}</span>` +
      `<input data-i="${person}" autocapitalize="off" autocorrect="off" spellcheck="false"${question.done ? ' disabled' : ''} value="${escapeHtml(question.inputs?.[person] || '')}">` +
      `${correction}</label>`
    );
  });
  let scoreClass = 'v-wrong';
  if (question.score === people) scoreClass = 'v-right';
  else if (question.score >= people / 2) scoreClass = 'v-close';
  const feedback = question.done
    ? `<div class="verdict ${scoreClass}">${question.score} of ${people} correct</div>${explanation(language, verb, tense)}`
    : accentButtons(config);
  const buttons = question.done
    ? '<button type="button" class="primary" id="vnext">Next verb →</button>'
    : '<button class="primary">Check table</button><button type="button" class="ghost" id="vshow">Show answers</button>';
  box.innerHTML = `${header}
    <p class="vask">Fill in the whole table${tense === 'fp' ? ' (aller + infinitive)' : ''}:</p>
    <form id="vtf" class="vtf" autocomplete="off">${rows.join('')}${feedback}<div class="vbtns">${buttons}</div></form>`;

  const form = $('#vtf');
  form.onsubmit = (event) => {
    event.preventDefault();
    checkTable(false);
  };
  if ($('#vshow')) $('#vshow').onclick = () => checkTable(true);
  if (question.done) $('#vnext').focus();
  else $('input', form).focus();
}

function drawSingleQuestion(language, question, box, header) {
  const { config, code } = language;
  const { verb, tense, person } = question;
  const subject = subjectFor(config, verb, tense, person);
  const blank = `<span class="blank">${question.done ? escapeHtml(firstForm(verb[tense][person])) : '&nbsp;'}</span>`;
  let prompt;
  if (tense === 'imp') prompt = `<span class="subj">${subject}</span> ${blank}${code === 'fr' ? ' !' : ''}`;
  else if (subject.endsWith("'")) prompt = `<span class="subj">${subject}</span>${blank}`;
  else prompt = `<span class="subj">${escapeHtml(subject)}</span> ${blank}`;

  let ask = '';
  if (tense === 'imp') {
    ask = `<p class="vask">Give the order in the ${config.imperativeSubjects[person].slice(1, -1)} form.</p>`;
  } else if (tense === 'fp') {
    ask = '<p class="vask">Say what is going to happen: aller + infinitive.</p>';
  } else if (tense === 'perf') {
    ask = '<p class="vask">haber + participle.</p>';
  } else if (tense === 'pc') {
    ask = '<p class="vask">avoir or être + past participle (with être, make it agree).</p>';
  }

  const answer = phrase(config, verb, tense, person, verb[tense][person]);
  const [verdictClass, verdictText] = question.done ? verdictFor(code, question.result) : ['', ''];
  const input = `<input id="vans" class="input" aria-label="Your answer" placeholder="Type the verb form…" autocapitalize="off" autocorrect="off" spellcheck="false"${
    question.done ? ` disabled value="${escapeHtml(question.input)}"` : ''
  }>`;
  const after = question.done
    ? `<div class="verdict ${verdictClass}">${verdictText} <b>${escapeHtml(answer)}</b>${speakerButton(answer, config.speech)}</div>${explanation(language, verb, tense)}${conjugationTable(language, verb, tense, person)}`
    : `${accentButtons(config)}<div class="sublinks"><button class="ghost" id="vidk">I don’t know</button><button class="ghost" id="vskip">Skip</button></div>`;
  box.innerHTML = `${header}
    <div class="vprompt">${prompt} <span class="vinf">(${escapeHtml(verb.inf)})</span></div>${ask}
    <form id="vf" class="typeform" autocomplete="off">${input}${question.done ? '<button type="button" class="primary" id="vnext">Next →</button>' : '<button class="primary">Check</button>'}</form>
    ${after}`;

  $('#vf').onsubmit = (event) => {
    event.preventDefault();
    checkSingle($('#vans').value);
  };
  if (question.done) {
    $('#vnext').focus();
  } else {
    $('#vans').focus();
    $('#vidk').onclick = () => checkSingle('');
    $('#vskip').onclick = nextQuestion;
  }
}

function drawQuestion() {
  const language = current();
  const { config, settings } = language;
  const question = questions[language.code];
  const box = $('#vdrill');
  if (!question) {
    const onlyImperative = settings.verbTenses.length === 1 && settings.verbTenses[0] === 'imp';
    box.innerHTML = `<p class="sub">Nothing to practise. Pick at least one group and one tense${
      onlyImperative ? ` (${config.nothingHint})` : ''
    }.</p>`;
    return;
  }
  const { verb, tense } = question;
  const header =
    `<div class="vhead"><span class="badge b-new">${config.groupNames[verb.g]}</span><span class="badge b-young">${tenseName(config, tense)}</span>` +
    `<span class="ven"><b>${escapeHtml(verb.inf)}</b> · ${escapeHtml(verb.en)}</span>${speakerButton(verb.inf, config.speech)}</div>`;
  if (settings.verbMode === 'table') drawTableQuestion(language, question, box, header);
  else drawSingleQuestion(language, question, box, header);

  if ($('#vnext')) $('#vnext').onclick = nextQuestion;
  $$('.accents button', box).forEach((button) => {
    button.onmousedown = (event) => {
      event.preventDefault(); // keep focus in the input
      const focused =
        document.activeElement?.tagName === 'INPUT' ? document.activeElement : $('input:not([disabled])', box);
      if (focused) insertAtCursor(focused, button.dataset.ch);
    };
  });
}

function checkSingle(input) {
  const language = current();
  const question = questions[language.code];
  const { verb, tense, person } = question;
  const result = gradeVerb(language.config, input, verb[tense][person], verb);
  Object.assign(question, { done: true, result, input: input.trim() });
  const correct = language.config.closeEnough.includes(result);
  record(language, verb, correct);
  if (!correct) language.session.missed.push(phrase(language.config, verb, tense, person, verb[tense][person]));
  drawQuestion();
  renderVerbStats();
}

/** Check a whole table. `reveal` is "Show answers": empty boxes count as not known. */
function checkTable(reveal) {
  const language = current();
  const { config, session } = language;
  const question = questions[language.code];
  const { verb, tense } = question;
  const inputs = $$('#vtf input').map((input) => input.value);
  question.inputs = inputs;
  question.result = inputs.map((value, person) =>
    reveal && !value.trim() ? 'blank' : gradeVerb(config, value, verb[tense][person], verb),
  );
  question.score = question.result.filter((result) => config.closeEnough.includes(result)).length;
  question.done = true;
  const allCorrect = question.score === inputs.length;
  record(language, verb, allCorrect); // the verb's stats count the table once…
  session.total += inputs.length - 1; // …but the session score counts every form
  session.right += question.score - (allCorrect ? 1 : 0);
  if (!allCorrect) {
    question.result.forEach((result, person) => {
      if (!config.closeEnough.includes(result)) {
        session.missed.push(phrase(config, verb, tense, person, verb[tense][person]));
      }
    });
  }
  drawQuestion();
  renderVerbStats();
}

/* ───────── statistics ───────── */

const percent = (right, total) => (total ? Math.round((100 * right) / total) + '%' : '–');

export function renderVerbStats() {
  if (!$('#vstats')) return;
  const language = current();
  const { config, verbs, settings, session } = language;
  const statsFor = (verb) => state.verbs[config.statsKey(verb.inf)];
  const byGroup = {};
  for (const verb of verbs) {
    const stats = statsFor(verb);
    if (!stats) continue;
    byGroup[verb.g] ??= { r: 0, w: 0 };
    byGroup[verb.g].r += stats.r;
    byGroup[verb.g].w += stats.w;
  }
  const errorRate = (stats) => stats.w / (stats.r + stats.w);
  const weakest = verbs
    .filter((verb) => statsFor(verb)?.w)
    .map((verb) => ({ verb, stats: statsFor(verb) }))
    .sort((a, b) => errorRate(b.stats) - errorRate(a.stats) || b.stats.w - a.stats.w)
    .slice(0, 8);

  const groupTiles = config.groups
    .map(([group, label]) => {
      const stats = byGroup[group] || { r: 0, w: 0 };
      return `<div class="tile"><b>${percent(stats.r, stats.r + stats.w)}</b><span>${escapeHtml(label)}, all time</span></div>`;
    })
    .join('');
  const weak = weakest.length
    ? `<h3>Verbs to work on</h3><div class="tchips">${weakest
        .map(
          ({ verb, stats }) =>
            `<button class="tchip" data-drill="${escapeHtml(verb.inf)}">${escapeHtml(verb.inf)} <small>${stats.w} wrong</small></button>`,
        )
        .join('')}</div><p class="sub" style="margin-top:8px">Click a verb to drill just that one.</p>`
    : '';
  const missed = session.missed.length
    ? `<h3>Missed this session</h3><p class="vmissed">${session.missed.slice(-12).map(escapeHtml).join(' · ')}</p>`
    : '';

  $('#vstats').innerHTML = `
    <div class="panel-h"><h2>Your verbs</h2>${settings.verbFocus ? '<button class="link" id="vany">Back to any verb</button>' : ''}</div>
    <div class="tiles">
      <div class="tile"><b>${session.right} / ${session.total}</b><span>this session</span></div>
      <div class="tile"><b>${session.streak}</b><span>current streak (best ${session.best})</span></div>
      ${groupTiles}
    </div>
    ${weak}${missed}`;

  if ($('#vany')) {
    $('#vany').onclick = () => {
      settings.verbFocus = '';
      save();
      renderVerbs();
    };
  }
  $$('[data-drill]').forEach((button) => {
    button.onclick = () => {
      settings.verbFocus = button.dataset.drill;
      save();
      questions[language.code] = null;
      renderVerbs();
      $('#vdrill').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  });
}

/* ───────── settings ───────── */

$('#verbs').addEventListener('click', (event) => {
  const toggleButton = event.target.closest('[data-toggle]');
  const modeButton = event.target.closest('.seg[data-opt] button');
  const ruleTab = event.target.closest('[data-rule]');
  const language = current();
  const { settings } = language;
  if (toggleButton) {
    const name = toggleButton.dataset.toggle;
    const value = toggleButton.dataset.v;
    if (name === 'verbGroups' || name === 'verbTenses') {
      const selected = new Set(settings[name]);
      if (selected.has(value)) selected.delete(value);
      else selected.add(value);
      settings[name] = [...selected];
    } else {
      settings[name] = !settings[name];
    }
    if (name === 'verbGroups') settings.verbFocus = '';
    save();
    renderVerbs();
    $(`[data-toggle="${name}"][data-v="${value}"]`)?.focus();
  } else if (modeButton) {
    settings.verbMode = modeButton.dataset.v;
    save();
    const question = questions[language.code];
    if (question) Object.assign(question, { done: false, result: null, inputs: null });
    renderVerbs();
  } else if (ruleTab) {
    showRules(ruleTab.dataset.rule);
  }
});

$('#verbs').addEventListener('change', (event) => {
  if (event.target.id !== 'vverb') return;
  const language = current();
  language.settings.verbFocus = event.target.value;
  save();
  questions[language.code] = null;
  renderVerbs();
});
