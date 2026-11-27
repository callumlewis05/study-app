/* French numbers and times in words, how to grade them, and the notes for the Numbers & time tab. */
import { normalize, removeAccents } from './answers.js';

// prettier-ignore
const UNITS = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
  'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf',
];
const TENS = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
const SWISS_TENS = { 7: 'septante', 8: 'huitante', 9: 'nonante' };

/** 0–99 in words. `swiss` uses septante / huitante / nonante. */
function upTo99(n, swiss) {
  if (n < 20) return UNITS[n];
  const tens = Math.floor(n / 10);
  const unit = n % 10;
  const join = (word) => {
    if (unit === 0) return word;
    return unit === 1 ? `${word} et un` : `${word}-${UNITS[unit]}`;
  };
  if (swiss && tens >= 7) return join(SWISS_TENS[tens]);
  if (tens < 7) return join(TENS[tens]);
  if (tens === 7) return n === 71 ? 'soixante et onze' : 'soixante-' + UNITS[n - 60];
  return n === 80 ? 'quatre-vingts' : 'quatre-vingt-' + UNITS[n - 80];
}

function upTo999(n, swiss) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (!hundreds) return upTo99(rest, swiss);
  const word = hundreds === 1 ? 'cent' : UNITS[hundreds] + ' cent';
  if (rest) return word + ' ' + upTo99(rest, swiss);
  return hundreds > 1 ? word + 's' : word; // deux cents, but cent
}

/** Any number below a million in French words. */
export function numberInFrench(n, swiss = false) {
  if (n < 1000) return upTo999(n, swiss);
  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;
  // "mille" never takes -s, and the number before it loses its plural -s: deux cent mille.
  const word = thousands === 1 ? 'mille' : upTo999(thousands, swiss).replace(/(cent|vingt)s$/, '$1') + ' mille';
  return rest ? word + ' ' + upTo999(rest, swiss) : word;
}

/* ───────── time ───────── */

const hoursInFrench = (hour) => {
  if (hour === 0) return 'zéro heure';
  if (hour === 1) return 'une heure';
  if (hour === 21) return 'vingt et une heures';
  return numberInFrench(hour) + ' heures';
};
const hourName = (hour) => {
  if (hour === 0) return 'minuit';
  if (hour === 12) return 'midi';
  return hoursInFrench(hour % 12);
};

/** Official 24-hour time: "quatorze heures dix". */
const officialTime = (hour, minute) => hoursInFrench(hour) + (minute ? ' ' + numberInFrench(minute) : '');

/** Everyday time: "trois heures moins le quart". After half past, count down to the next hour. */
function everydayTime(hour, minute) {
  const shownHour = minute > 30 ? (hour + 1) % 24 : hour;
  const name = hourName(shownHour);
  const noonOrMidnight = shownHour === 0 || shownHour === 12;
  if (minute === 0) return name;
  if (minute === 15) return name + ' et quart';
  if (minute === 30) return name + (noonOrMidnight ? ' et demi' : ' et demie');
  if (minute < 30) return name + ' ' + numberInFrench(minute);
  if (minute === 45) return name + ' moins le quart';
  return name + ' moins ' + numberInFrench(60 - minute);
}

function partOfDay(hour, minute) {
  const shownHour = minute > 30 ? (hour + 1) % 24 : hour;
  if (shownHour === 0 || shownHour === 12) return '';
  if (hour < 12) return 'du matin';
  return hour < 18 ? "de l'après-midi" : 'du soir';
}
const everydayTimeInFull = (hour, minute) => {
  const part = partOfDay(hour, minute);
  return everydayTime(hour, minute) + (part ? ' ' + part : '');
};

/* ───────── grading ───────── */

const wordsOnly = (text) => normalize(text).replace(/-/g, ' ').replace(/\s+/g, ' ').trim();

function gradeNumberInWords(input, number, settings) {
  const answer = wordsOnly(input);
  if (!answer) return 'blank';
  const accepted = [numberInFrench(number)];
  if (settings.acceptSwissNumbers) accepted.push(numberInFrench(number, true));
  if (number >= 1100 && number < 2000) {
    // Years and numbers like 1 500 can also be said in hundreds: quinze cents.
    const rest = number % 100;
    const hundreds = upTo99(Math.floor(number / 100)) + ' cent';
    accepted.push(rest ? hundreds + ' ' + upTo99(rest) : hundreds + 's');
    if (settings.acceptSwissNumbers && rest) accepted.push(hundreds + ' ' + upTo99(rest, true));
  }
  for (const option of accepted) {
    const target = normalize(option).replace(/-/g, ' ');
    if (answer === target) return 'right';
    if (removeAccents(answer) === removeAccents(target)) return 'accent';
  }
  const withoutPlurals = (text) => removeAccents(wordsOnly(text)).replace(/\b(vingt|cent)s\b/g, '$1');
  if (accepted.some((option) => withoutPlurals(option) === withoutPlurals(answer))) return 'plural';
  return 'wrong';
}

const PART_OF_DAY = / (du matin|de l'apres midi|du soir)$/;

function gradeTimeInWords(input, q, settings) {
  const raw = wordsOnly(input)
    .replace(/^il est /, '')
    .replace(/ pile$/, '')
    .trim();
  if (!raw) return 'blank';
  const comparable = (text) => removeAccents(text).replace(/ une$/, ' un'); // "une heure" / "vingt et une"
  const typed = comparable(raw);
  const typedPart = (typed.match(PART_OF_DAY) || [])[1] || '';
  const typedTime = typed.replace(PART_OF_DAY, '');
  const typedTimeWithAccents = (typedPart ? raw.slice(0, raw.length - typedPart.length - 1) : raw).replace(
    / une$/,
    ' un',
  );
  const expectedPart = removeAccents(partOfDay(q.hour, q.minute)).replace(/-/g, ' ');

  const style = settings.timeStyle;
  const candidates = [];
  if (style !== 'everyday') candidates.push([officialTime(q.hour, q.minute), 'official']);
  if (style !== 'official') {
    candidates.push([everydayTime(q.hour, q.minute), 'everyday']);
    if (q.minute) candidates.push([hourName(q.hour) + ' ' + numberInFrench(q.minute), 'everyday']); // "deux heures quarante"
    if (q.minute === 30 && (q.hour === 0 || q.hour === 12)) {
      candidates.push([hourName(q.hour) + ' et demie', 'everyday']);
    }
  }
  for (const [candidate, kind] of candidates) {
    const target = normalize(candidate).replace(/-/g, ' ');
    if (comparable(target) !== typedTime) continue;
    if (typedPart && (kind === 'official' || typedPart !== expectedPart)) return 'suffix';
    return target === typedTimeWithAccents ? 'right' : 'accent';
  }
  return 'wrong';
}

/* ───────── tips and notes ───────── */

function numberTip(number) {
  const lastTwo = number % 100;
  if ((number >= 70 && number < 100) || lastTwo >= 70) {
    if (lastTwo < 80) return '70–79 = soixante + 10–19: soixante-dix, soixante et onze, soixante-douze…';
    if (lastTwo < 90) return '80 = quatre-vingts (4 × 20). Lose the -s when a number follows: quatre-vingt-trois.';
    return '90–99 = quatre-vingt + 10–19: quatre-vingt-dix, quatre-vingt-onze…';
  }
  if ([21, 31, 41, 51, 61].includes(lastTwo)) {
    return '21, 31, 41, 51 and 61 use **et un**; other units take a hyphen (vingt-deux).';
  }
  if (number >= 200 && number % 100 === 0 && number < 1000) {
    return '**cents** takes -s only when nothing follows: deux cents, but deux cent un.';
  }
  if (number >= 1000) {
    return '**mille** never takes -s: deux mille. Years are said in full: dix-neuf cent quatre-vingt-dix or mille neuf cent quatre-vingt-dix.';
  }
  return '';
}

function timeTip(hour, minute) {
  let tip = '';
  if (minute > 30) tip = `After half past, count down to the next hour with **moins**: ${everydayTime(hour, minute)}.`;
  else if (minute === 30) tip = 'Half past = **et demie** (but midi / minuit **et demi**).';
  else if (minute === 15) tip = 'Quarter past = **et quart**.';
  if (hour === 0 || hour === 12) {
    tip += (tip ? ' ' : '') + '12:00 is **midi** and 0:00 is **minuit**; official time says douze heures / zéro heure.';
  }
  return tip;
}

const RULES = [
  { h: '0 to 69' },
  { p: 'Learn 0–16 by heart (zéro … seize). From 17 to 19 it is **dix + unit**: dix-sept, dix-huit, dix-neuf.' },
  {
    p: 'Tens: vingt, trente, quarante, cinquante, soixante. Units join with a hyphen (vingt-deux, trente-cinq), except **1**, which uses **et**: vingt **et un**, trente **et un** … soixante **et un**.',
  },
  { h: '70 to 99: counting in twenties' },
  {
    table: [
      ['Number', 'France', 'Switzerland / Belgium'],
      ['70', 'soixante-dix (60 + 10)', 'septante'],
      ['71', 'soixante **et onze**', 'septante et un'],
      ['75', 'soixante-quinze', 'septante-cinq'],
      ['80', 'quatre-vingt**s** (4 × 20)', 'quatre-vingts (Geneva) / huitante (Vaud)'],
      ['81', 'quatre-vingt-un (no et!)', 'quatre-vingt-un / huitante et un'],
      ['90', 'quatre-vingt-dix', 'nonante'],
      ['99', 'quatre-vingt-dix-neuf', 'nonante-neuf'],
    ],
  },
  {
    warn: '**quatre-vingts** keeps its -s only when nothing follows: quatre-vingts, but quatre-vingt-deux. 81 and 91 have **no et**: quatre-vingt-un, quatre-vingt-onze.',
  },
  { h: 'Hundreds and thousands' },
  {
    list: [
      '**cent** (not *un cent*): cent, cent un, cent vingt.',
      '**cents** takes -s when multiplied and nothing follows: deux cent**s**, but deux cent trois.',
      '**mille** never changes: mille, deux mille, trois mille cinq cents.',
      'Digits are grouped with a space: 12 500. The decimal sign is a comma: 3,5 (trois virgule cinq).',
    ],
  },
  {
    tip: 'Since the 1990 spelling reform you may also hyphenate every part: vingt-et-un, deux-cent-trois. Both spellings are accepted here.',
  },
  { h: 'Telling the time' },
  {
    table: [
      ['Time', 'Everyday', 'Official (24 h)'],
      ['8:15', 'huit heures et quart', 'huit heures quinze'],
      ['8:30', 'huit heures et demie', 'huit heures trente'],
      ['8:45', 'neuf heures moins le quart', 'huit heures quarante-cinq'],
      ['12:00', 'midi', 'douze heures'],
      ['14:10', 'deux heures dix de l’après-midi', 'quatorze heures dix'],
      ['0:30', 'minuit et demi', 'zéro heure trente'],
    ],
  },
  {
    p: 'Everyday style uses a 12-hour clock with **du matin, de l’après-midi, du soir** if needed. Official style (timetables, appointments) uses the 24-hour clock and plain minutes.',
  },
];

/** The French language module for the Numbers & time tab (see numbers.js for the interface). */
export const FRENCH_NUMBERS = {
  speech: 'fr-FR',
  locale: 'fr-FR',
  statsPrefix: '', // progress keys from the French-only version
  title: 'How French numbers &amp; time work',
  intro: 'Write, read and listen. The listening exercises use your browser’s French voice.',
  wordsPlaceholder: 'Écrivez en lettres…',
  timeQuestion: 'Quelle heure est-il ?',
  inWords: (n) => numberInFrench(n),
  otherForms: (n) => {
    const swiss = numberInFrench(n, true);
    return swiss !== numberInFrench(n) ? [['Swiss / Belgian', swiss]] : [];
  },
  /** What is said aloud for a time question (q.style is 'everyday' or 'official'). */
  spokenTime: (q) => (q.style === 'official' ? officialTime(q.hour, q.minute) : everydayTimeInFull(q.hour, q.minute)),
  timeSentence: (q) => `Il est ${FRENCH_NUMBERS.spokenTime(q)}.`,
  answerTimes: (hour, minute) => [
    ['Everyday', `Il est ${everydayTimeInFull(hour, minute)}.`],
    ['Official', `Il est ${officialTime(hour, minute)}.`],
  ],
  gradeNumberInWords,
  gradeTimeInWords,
  numberTip,
  timeTip,
  rules: RULES,
  verdicts: { suffix: ['v-close', 'Check the part of the day (du matin / de l’après-midi / du soir).'] },
  /** Extra option groups: [setting name, label, options, shown for numbers / time]. */
  options: [
    [
      'acceptSwissNumbers',
      'Swiss &amp; Belgian forms',
      [
        [true, 'Accept septante, huitante, nonante'],
        [false, 'France only'],
      ],
      'numbers',
    ],
  ],
};
