/*
 * The Numbers & time tab: writing, reading and listening to numbers and times, for French and
 * Spanish. The language rules live in numbers-fr.js and numbers-es.js; each exports a module with:
 *
 *   speech, locale          voice and number formatting
 *   statsPrefix             prefix for this language's keys in state.prac
 *   inWords(n)              the number in words; otherForms(n) lists regional alternatives
 *   spokenTime(q)           what is read aloud for a time question
 *   timeSentence(q)         the full sentence shown in "Read the time"
 *   answerTimes(h, m)       [[label, sentence]] shown with the answer
 *   gradeNumberInWords(input, n, settings), gradeTimeInWords(input, q, settings)
 *   numberTip(n), timeTip(h, m), rules, verdicts, options, and a few labels
 */
import { $, ICONS, escapeHtml, markup, segmented } from './util.js';
import { currentSubject, practiceLanguage, practiceSettings, save, state } from './state.js';
import { canSpeak, speak, speakerButton } from './speech.js';
import { noteBlock } from './grammar.js';
import { FRENCH_NUMBERS } from './numbers-fr.js';
import { SPANISH_NUMBERS } from './numbers-es.js';

const LANGUAGES = { fr: FRENCH_NUMBERS, es: SPANISH_NUMBERS };

const EXERCISES = [
  ['n-write', 'Write it in words', 'Numbers'],
  ['n-read', 'Read the number', 'Numbers'],
  ['n-listen', 'Listen & type', 'Numbers'],
  ['t-say', 'Say the time', 'Time'],
  ['t-read', 'Read the time', 'Time'],
  ['t-listen', 'Listen & type', 'Time'],
];
const RANGES = [
  ['0-20', '0–20'],
  ['21-69', '21–69'],
  ['70-99', '70–99'],
  ['100-999', '100–999'],
  ['1000-9999', '1 000+'],
  ['years', 'Years'],
  ['mix', 'Mixed'],
];
const RANGE_LIMITS = {
  '0-20': [0, 20],
  '21-69': [21, 69],
  '70-99': [70, 99],
  '100-999': [100, 999],
  '1000-9999': [1000, 9999],
  years: [1900, 2035],
};
const MIXED_RANGES = ['0-20', '21-69', '70-99', '70-99', '100-999', '1000-9999', 'years']; // 70–99 twice: the hard part
const TIME_STYLES = [
  ['any', 'Either style'],
  ['everyday', 'Everyday (quarter past, quarter to…)'],
  ['official', 'Official 24 h'],
];
const VERDICTS = {
  right: ['v-right', 'Correct!'],
  accent: ['v-close', 'Almost: check the accents.'],
  plural: [
    'v-close',
    'Almost: watch the plural -s. It’s quatre-vingts and deux cents, but quatre-vingt-un and deux cent un.',
  ],
  h24: ['v-close', 'Right time, but use the 24-hour clock.'],
  format: ['v-wrong', 'Type the time like 14:45.'],
  wrong: ['v-wrong', 'Not quite.'],
  blank: ['v-wrong', 'Here’s the answer.'],
};

const isNumberExercise = (exercise) => exercise.startsWith('n');
const randomBetween = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
const twoDigits = (n) => String(n).padStart(2, '0');

const questions = {}; // per language
const sessions = {}; // per language: { right, total, streak }

function current() {
  const code = practiceLanguage(currentSubject()) ?? 'fr';
  sessions[code] ??= { right: 0, total: 0, streak: 0 };
  return { code, language: LANGUAGES[code], settings: practiceSettings(code), session: sessions[code] };
}

/* ───────── questions ───────── */

function newQuestion({ code, settings }) {
  const previous = questions[code];
  const exercise = settings.numberExercise;
  let question;
  if (isNumberExercise(exercise)) {
    let range = settings.numberRange;
    if (range === 'mix') range = MIXED_RANGES[randomBetween(0, MIXED_RANGES.length - 1)];
    const [low, high] = RANGE_LIMITS[range];
    let number = randomBetween(low, high);
    if (previous && previous.number === number) number = randomBetween(low, high);
    question = { exercise, number };
  } else {
    const hour = randomBetween(0, 23);
    const minute = Math.random() < 0.75 ? randomBetween(0, 11) * 5 : randomBetween(0, 59); // mostly round minutes
    question = { exercise, hour, minute, style: Math.random() < 0.5 ? 'everyday' : 'official' };
  }
  question.done = false;
  questions[code] = question;
}

const spokenPhrase = (language, q) =>
  isNumberExercise(q.exercise) ? language.inWords(q.number) : language.spokenTime(q);

/* ───────── grading (digits are the same in every language) ───────── */

function gradeNumberInDigits(input, number) {
  const digits = input.replace(/[\s'’.,]/g, '');
  if (!digits) return 'blank';
  return /^\d+$/.test(digits) && Number(digits) === number ? 'right' : 'wrong';
}

function parseTime(input) {
  const match = input.trim().match(/^(\d{1,2})\s*(?:[:h.]\s*(\d{1,2})?)?\s*$/i);
  return match ? { hour: Number(match[1]), minute: match[2] ? Number(match[2]) : 0 } : null;
}

function gradeTimeInDigits(input, q) {
  if (!input.trim()) return 'blank';
  const time = parseTime(input);
  if (!time) return 'format';
  if (time.hour === q.hour && time.minute === q.minute) return 'right';
  if (time.hour % 12 === q.hour % 12 && time.minute === q.minute) return 'h24';
  return 'wrong';
}

/* ───────── drawing ───────── */

function clockSvg(hour, minute) {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;
  const tick = (i) => {
    const inner = i % 3 ? 50 : 46;
    const angle = (i * 30 * Math.PI) / 180;
    const point = (radius) => [(60 + radius * Math.sin(angle)).toFixed(1), (60 - radius * Math.cos(angle)).toFixed(1)];
    const [x1, y1] = point(inner);
    const [x2, y2] = point(54);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${i % 3 ? 'tk' : 'tk q'}"/>`;
  };
  return (
    `<svg class="clock" viewBox="0 0 120 120" role="img" aria-label="Clock showing ${twoDigits(hour)}:${twoDigits(minute)}">` +
    `<circle cx="60" cy="60" r="57" class="cf"/>${[...Array(12).keys()].map(tick).join('')}` +
    `<line x1="60" y1="60" x2="60" y2="30" class="hh" transform="rotate(${hourAngle} 60 60)"/>` +
    `<line x1="60" y1="60" x2="60" y2="14" class="mh" transform="rotate(${minuteAngle} 60 60)"/>` +
    '<circle cx="60" cy="60" r="3.5" class="cc"/></svg>'
  );
}

function optionsPanel({ language, settings }) {
  const group = (label, html) => `<div class="nexg"><span class="lbl">${label}</span>${html}</div>`;
  const exerciseGroup = (name) =>
    group(
      name,
      segmented(
        'numberExercise',
        EXERCISES.filter(([, , g]) => g === name).map(([value, label]) => [value, label]),
        settings.numberExercise,
        'nopt',
      ),
    );
  const numbers = isNumberExercise(settings.numberExercise);
  let extra = '';
  if (numbers) extra += group('Range', segmented('numberRange', RANGES, settings.numberRange, 'nopt'));
  if (settings.numberExercise === 't-say') {
    extra += group('Accept', segmented('timeStyle', TIME_STYLES, settings.timeStyle, 'nopt'));
  }
  for (const [name, label, choices, shownFor] of language.options) {
    if ((shownFor === 'numbers') === numbers) extra += group(label, segmented(name, choices, settings[name], 'nopt'));
  }
  return `
    <div class="panel">
      <div class="panel-h"><div><h2>Numbers &amp; time</h2><p class="sub">${language.intro}</p></div></div>
      <div class="nexs">${exerciseGroup('Numbers')}${exerciseGroup('Time')}</div>
      <div class="nexs" style="margin-top:12px">${extra}</div>
    </div>`;
}

export function renderNumbers() {
  const context = current();
  const { code, language, settings } = context;
  $('#numbers').innerHTML = `
    ${optionsPanel(context)}
    <div class="panel drill" id="ndrill" aria-live="polite"></div>
    <details class="panel rules"><summary><h2>${language.title}</h2></summary>
      <div class="gbody">${language.rules.map((block) => noteBlock(block, { lang: language.speech })).join('')}</div></details>`;
  if (!questions[code] || questions[code].exercise !== settings.numberExercise) newQuestion(context);
  drawQuestion();
}

function promptFor({ language, settings }, q) {
  const style = settings.timeStyle;
  switch (q.exercise) {
    case 'n-write':
      return `<div class="nbig">${q.number.toLocaleString(language.locale)}</div><p class="vask">Write this number in words.</p>`;
    case 'n-read':
      return `<div class="nwords">${escapeHtml(language.inWords(q.number))}</div><p class="vask">Type the number in digits.</p>`;
    case 't-say': {
      let styleHint = '';
      if (style === 'everyday') styleHint = ', everyday style';
      else if (style === 'official') styleHint = ', official 24-hour style';
      return (
        `<div class="tbox">${clockSvg(q.hour, q.minute)}<div class="nbig">${twoDigits(q.hour)}:${twoDigits(q.minute)}</div></div>` +
        `<p class="vask">${language.timeQuestion} Write the time in words${styleHint}.</p>`
      );
    }
    case 't-read':
      return `<div class="nwords">${escapeHtml(language.timeSentence(q))}</div><p class="vask">Type the time as hh:mm (24-hour clock).</p>`;
    default: {
      const ask =
        q.exercise === 'n-listen'
          ? 'Type the number you hear, in digits.'
          : 'Type the time you hear as hh:mm (24-hour clock).';
      return `<button class="primary nplay" id="nplay">${ICONS.speaker} Play again</button><p class="vask">${ask}</p>`;
    }
  }
}

function drawQuestion() {
  const context = current();
  const { code, language, session } = context;
  const q = questions[code];
  const box = $('#ndrill');
  const listening = q.exercise.endsWith('listen');
  const writingWords = q.exercise === 'n-write' || q.exercise === 't-say';
  const stats = state.prac[language.statsPrefix + q.exercise];
  const allTime = stats && stats.r + stats.w ? Math.round((100 * stats.r) / (stats.r + stats.w)) + '%' : '·';
  const score =
    `<div class="nscore"><span>Session <b>${session.right} / ${session.total}</b></span>` +
    `<span>Streak <b>${session.streak}</b></span><span>All time <b>${allTime}</b></span></div>`;

  if (listening && !canSpeak) {
    box.innerHTML = `${score}<p class="sub">Your browser doesn’t support speech, so listening exercises aren’t available. Try another exercise.</p>`;
    return;
  }
  let placeholder = 'e.g. 14:45';
  if (writingWords) placeholder = language.wordsPlaceholder;
  else if (isNumberExercise(q.exercise)) placeholder = 'e.g. 97';
  const inputMode = writingWords ? '' : ` inputmode="${isNumberExercise(q.exercise) ? 'numeric' : 'text'}"`;
  const input = `<input id="nans" class="input" aria-label="Your answer" placeholder="${placeholder}" autocapitalize="off" autocorrect="off" spellcheck="false"${inputMode}${
    q.done ? ` disabled value="${escapeHtml(q.input)}"` : ''
  }>`;
  const after = q.done
    ? feedback(language, q)
    : '<div class="sublinks"><button class="ghost" id="nidk">I don’t know</button><button class="ghost" id="nskip">Skip</button></div>';
  box.innerHTML = `${score}${promptFor(context, q)}
    <form id="nf" class="typeform" autocomplete="off">${input}${q.done ? '<button type="button" class="primary" id="nnext">Next →</button>' : '<button class="primary">Check</button>'}</form>
    ${after}`;

  if (listening && !q.done) setTimeout(() => speak(spokenPhrase(language, q), language.speech), 150);
  if ($('#nplay')) $('#nplay').onclick = () => speak(spokenPhrase(language, q), language.speech);
  $('#nf').onsubmit = (event) => {
    event.preventDefault();
    checkAnswer($('#nans').value);
  };
  const next = () => {
    newQuestion(current());
    drawQuestion();
  };
  if (q.done) {
    $('#nnext').onclick = next;
    $('#nnext').focus();
  } else {
    $('#nans').focus();
    $('#nidk').onclick = () => checkAnswer('');
    $('#nskip').onclick = next;
  }
}

function feedback(language, q) {
  const [className, message] = language.verdicts[q.result] ?? VERDICTS[q.result];
  const say = (text) => speakerButton(text, language.speech);
  let answer;
  if (isNumberExercise(q.exercise)) {
    const words = language.inWords(q.number);
    const others = language
      .otherForms(q.number)
      .map(([label, form]) => `<div class="nalt">${label}: ${escapeHtml(form)}</div>`)
      .join('');
    answer = `<b>${q.number.toLocaleString(language.locale)}</b> = <b>${escapeHtml(words)}</b>${say(words)}${others}`;
  } else {
    const sentences = language
      .answerTimes(q.hour, q.minute)
      .map(([label, sentence]) => `<div class="nalt">${label}: <b>${escapeHtml(sentence)}</b>${say(sentence)}</div>`)
      .join('');
    answer = `<b>${twoDigits(q.hour)}:${twoDigits(q.minute)}</b>${sentences}`;
  }
  const wrote = q.input && q.result !== 'right' ? ` You wrote <s>${escapeHtml(q.input)}</s>` : '';
  const tip = isNumberExercise(q.exercise) ? language.numberTip(q.number) : language.timeTip(q.hour, q.minute);
  const rule = tip ? `<div class="call tip"><b class="k">Rule</b><div>${markup(tip)}</div></div>` : '';
  return `<div class="verdict ${className}">${message}${wrote}</div><div class="nans">${answer}</div>${rule}`;
}

function checkAnswer(input) {
  const { code, language, settings, session } = current();
  const q = questions[code];
  if (q.exercise === 'n-write') q.result = language.gradeNumberInWords(input, q.number, settings);
  else if (isNumberExercise(q.exercise)) q.result = gradeNumberInDigits(input, q.number);
  else if (q.exercise === 't-say') q.result = language.gradeTimeInWords(input, q, settings);
  else q.result = gradeTimeInDigits(input, q);
  q.input = input.trim();
  q.done = true;

  const correct = ['right', 'accent'].includes(q.result);
  const key = language.statsPrefix + q.exercise;
  const stats = state.prac[key] || { r: 0, w: 0 };
  state.prac[key] = { r: stats.r + (correct ? 1 : 0), w: stats.w + (correct ? 0 : 1), m: Date.now() };
  save();
  session.total++;
  if (correct) {
    session.right++;
    session.streak++;
  } else {
    session.streak = 0;
  }
  drawQuestion();
}

$('#numbers').addEventListener('click', (event) => {
  const button = event.target.closest('.seg[data-nopt] button');
  if (!button) return;
  const { code, settings } = current();
  const name = button.parentElement.dataset.nopt;
  let value = button.dataset.v;
  if (value === 'true' || value === 'false') value = value === 'true';
  settings[name] = value;
  save();
  if (name === 'numberExercise' || name === 'numberRange') questions[code] = null; // a new kind of question
  renderNumbers();
  $(`.seg[data-nopt="${name}"] button.on`)?.focus();
});
