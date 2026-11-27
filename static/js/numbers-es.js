/* Spanish numbers and times in words, how to grade them, and the notes for the Numbers & time tab. */
import { normalize, removeAccents } from './answers.js';

// prettier-ignore
const UNITS = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete',
  'veintiocho', 'veintinueve',
];
const TENS = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
// prettier-ignore
const HUNDREDS = {
  1: 'ciento', 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos',
  6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos',
};

/** 0–99: one word up to 29 (veintidós), then tens + "y" + unit (treinta y uno). */
function upTo99(n) {
  if (n < 30) return UNITS[n];
  const unit = n % 10;
  return unit ? `${TENS[Math.floor(n / 10)]} y ${UNITS[unit]}` : TENS[n / 10];
}

/** 0–999: "cien" on its own, "ciento" before another number. */
function upTo999(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (!hundreds) return upTo99(rest);
  if (n === 100) return 'cien';
  return rest ? `${HUNDREDS[hundreds]} ${upTo99(rest)}` : HUNDREDS[hundreds];
}

/** Any number below a million in Spanish words. Before "mil", uno → un: veintiún mil. */
export function numberInSpanish(n) {
  if (n < 1000) return upTo999(n);
  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;
  const shortened = upTo999(thousands)
    .replace(/veintiuno$/, 'veintiún')
    .replace(/uno$/, 'un');
  const word = thousands === 1 ? 'mil' : `${shortened} mil`;
  return rest ? `${word} ${upTo999(rest)}` : word;
}

/* ───────── time ───────── */

/** "la una", "las dos"… on the 12-hour clock. */
function clockHour(hour) {
  const twelve = hour % 12 || 12;
  return twelve === 1 ? 'la una' : `las ${numberInSpanish(twelve)}`;
}
const isOne = (hour) => hour % 12 === 1;

/** Everyday time, without the verb: "las tres y cuarto", "las cinco menos diez". */
function everydayTime(hour, minute) {
  if (minute > 30) {
    const next = (hour + 1) % 24;
    const until = 60 - minute;
    return `${clockHour(next)} menos ${until === 15 ? 'cuarto' : numberInSpanish(until)}`;
  }
  if (minute === 0) return clockHour(hour);
  if (minute === 15) return `${clockHour(hour)} y cuarto`;
  if (minute === 30) return `${clockHour(hour)} y media`;
  return `${clockHour(hour)} y ${numberInSpanish(minute)}`;
}

/** The usual part of the day, and every one that is acceptable for that hour. */
function partsOfDay(hour) {
  if (hour === 0) return ['de la noche', 'de la madrugada'];
  if (hour < 5) return ['de la madrugada', 'de la noche'];
  if (hour < 6) return ['de la madrugada', 'de la mañana'];
  if (hour < 12) return ['de la mañana'];
  if (hour === 12) return ['del mediodía', 'de la tarde'];
  if (hour < 14) return ['de la tarde', 'del mediodía'];
  if (hour < 20) return ['de la tarde'];
  if (hour < 21) return ['de la tarde', 'de la noche'];
  return ['de la noche'];
}

/** The hour the everyday time is said with, whose part of the day it takes. */
const shownHour = (hour, minute) => (minute > 30 ? (hour + 1) % 24 : hour);

function everydaySentence(hour, minute) {
  const said = shownHour(hour, minute);
  const verb = isOne(said) ? 'Es' : 'Son';
  return `${verb} ${everydayTime(hour, minute)} ${partsOfDay(hour)[0]}.`;
}

/** Official 24-hour time: "las quince treinta", "las nueve cero cinco", "las veintiuna horas". */
function officialHour(hour) {
  if (hour === 1) return 'la una';
  return `las ${hour === 21 ? 'veintiuna' : numberInSpanish(hour)}`; // horas is feminine: veintiuna
}
function officialTime(hour, minute) {
  if (!minute) return hour === 1 ? 'la una' : `${officialHour(hour)} horas`;
  return `${officialHour(hour)} ${minute < 10 ? 'cero ' : ''}${numberInSpanish(minute)}`;
}
const officialSentence = (hour, minute) => `${hour === 1 ? 'Es' : 'Son'} ${officialTime(hour, minute)}.`;

/* ───────── grading ───────── */

const wordsOnly = (text) => normalize(text).replace(/-/g, ' ').replace(/\s+/g, ' ').trim();

function gradeNumberInWords(input, number) {
  const answer = wordsOnly(input);
  if (!answer) return 'blank';
  const target = numberInSpanish(number);
  if (answer === target) return 'right';
  if (removeAccents(answer) === removeAccents(target)) return 'accent';
  // "veintiuno mil", "ciento" alone, "cien y…": the right number with the wrong short form.
  const loose = (text) =>
    removeAccents(text)
      .replace(/\b(veintiun|veintiuno)\b/g, 'veintiun')
      .replace(/\buno mil\b/g, 'un mil')
      .replace(/\bcien\b/g, 'ciento');
  if (loose(answer) === loose(target)) return 'form';
  return 'wrong';
}

const PART_OF_DAY = / (de la madrugada|de la manana|del mediodia|de la tarde|de la noche)$/;

function gradeTimeInWords(input, q, settings) {
  const raw = wordsOnly(input)
    .replace(/^(son|es) /, '')
    .replace(/ en punto$/, '')
    .trim();
  if (!raw) return 'blank';
  const typed = removeAccents(raw);
  const typedPart = (typed.match(PART_OF_DAY) || [])[1] || '';
  const typedTime = typed.replace(PART_OF_DAY, '');
  const typedTimeWithAccents = typedPart ? raw.slice(0, raw.length - typedPart.length - 1) : raw;
  const allowedParts = partsOfDay(q.hour).map(removeAccents);

  const style = settings.timeStyle;
  const candidates = [];
  if (style !== 'everyday') {
    const official = officialTime(q.hour, q.minute);
    candidates.push([official, 'official']);
    if (!q.minute) {
      candidates.push([officialHour(q.hour), 'official']);
    } // "las quince", without "horas"
    else candidates.push([`${officialHour(q.hour)} y ${numberInSpanish(q.minute)}`, 'official']); // "las quince y diez"
  }
  if (style !== 'official') {
    candidates.push([everydayTime(q.hour, q.minute), 'everyday']);
    // Common in Latin America: always count forwards, "las tres y cuarenta".
    if (q.minute > 30) candidates.push([`${clockHour(q.hour)} y ${numberInSpanish(q.minute)}`, 'everyday']);
    if (q.minute === 15 || q.minute === 30) {
      candidates.push([`${clockHour(q.hour)} y ${numberInSpanish(q.minute)}`, 'everyday']);
    }
    if (!q.minute && q.hour === 12) candidates.push(['mediodía', 'noon'], ['el mediodía', 'noon']);
    if (!q.minute && q.hour === 0) candidates.push(['medianoche', 'noon'], ['la medianoche', 'noon']);
  }
  for (const [candidate, kind] of candidates) {
    const target = normalize(candidate);
    if (removeAccents(target) !== typedTime) continue;
    if (typedPart && (kind !== 'everyday' || !allowedParts.includes(typedPart))) return 'suffix';
    return target === typedTimeWithAccents ? 'right' : 'accent';
  }
  return 'wrong';
}

/* ───────── tips and notes ───────── */

function numberTip(number) {
  const lastTwo = number % 100;
  if (number >= 1000 && Math.floor(number / 1000) % 10 === 1 && Math.floor(number / 1000) !== 11) {
    return 'Before **mil**, uno shortens to **un**: veintiún mil, treinta y un mil. A thousand on its own is just **mil**.';
  }
  if (number >= 1000) return '**mil** never takes "un" and never goes plural: mil, dos mil, diez mil.';
  if (number === 100) return '**cien** on its own; **ciento** before another number: ciento cinco.';
  if ([5, 7, 9].includes(Math.floor(number / 100))) {
    return '**quinientos** (500), **setecientos** (700) and **novecientos** (900) are irregular.';
  }
  if (number > 100 && lastTwo) return 'No "y" after the hundreds: ciento **cinco**, doscientos **treinta y dos**.';
  if (lastTwo >= 16 && lastTwo <= 29) {
    return '16–29 are written as one word. Watch the accents: dieciséis, veintidós, veintitrés, veintiséis.';
  }
  if (lastTwo > 30 && lastTwo % 10) return 'From 31 on, tens and units are joined with **y**: treinta **y** uno.';
  return '';
}

function timeTip(hour, minute) {
  let tip = '';
  if (minute > 30) tip = `After half past, count down to the next hour with **menos**: ${everydayTime(hour, minute)}.`;
  else if (minute === 30) tip = 'Half past = **y media**.';
  else if (minute === 15) tip = 'Quarter past = **y cuarto**; quarter to = **menos cuarto**.';
  if (isOne(shownHour(hour, minute))) {
    tip += (tip ? ' ' : '') + 'One o’clock is singular: **Es la una**, but **Son las dos**.';
  }
  return tip;
}

const RULES = [
  { h: '0 to 99' },
  {
    p: '0–15 are learned by heart (cero … quince). **16–29 are one word**: dieciséis, diecisiete… veinte, veintiuno, veintidós.',
  },
  { p: 'From 31, tens and units are joined with **y**: treinta y uno, cuarenta y cinco, noventa y nueve.' },
  { warn: 'Accents: diec**i**séis, veintid**ó**s, veintitr**é**s, veintis**é**is (and veinti**ú**n before a noun).' },
  { h: 'Hundreds and thousands' },
  {
    table: [
      ['Number', 'Spanish', 'Note'],
      ['100', 'cien', 'on its own'],
      ['105', 'ciento cinco', 'ciento before another number, no "y"'],
      ['200', 'doscientos', 'agree with feminine nouns: doscientas personas'],
      ['500', '**quinientos**', 'irregular'],
      ['700', '**setecientos**', 'irregular'],
      ['900', '**novecientos**', 'irregular'],
      ['1 000', 'mil', 'never *un mil*'],
      ['21 000', 'veintiún mil', 'uno → un before mil'],
    ],
  },
  {
    tip: 'Spain writes thousands with a dot and decimals with a comma: 12.500 and 3,5 (tres coma cinco). Years are read as numbers: 1995 = mil novecientos noventa y cinco.',
  },
  { h: 'Telling the time' },
  {
    p: '**Es la una** (one o’clock is singular), **son las dos, las tres…** Add minutes with **y** up to half past, and count down to the next hour with **menos** after it.',
  },
  {
    table: [
      ['Time', 'Everyday', 'Official (24 h)'],
      ['8:15', 'las ocho y cuarto', 'las ocho quince'],
      ['8:30', 'las ocho y media', 'las ocho treinta'],
      ['8:45', 'las nueve menos cuarto', 'las ocho cuarenta y cinco'],
      ['13:00', 'la una de la tarde', 'las trece horas'],
      ['21:05', 'las nueve y cinco de la noche', 'las veintiuna cero cinco'],
      ['0:00', 'las doce de la noche / medianoche', 'las cero horas'],
    ],
  },
  {
    p: 'Parts of the day: **de la madrugada** (early hours), **de la mañana** (until midday), **de la tarde** (afternoon and early evening), **de la noche** (night). *¿A qué hora?* → **a las** ocho.',
  },
  {
    tip: 'In much of Latin America people count forwards instead: las tres y cuarenta (for 3:40). Both are accepted here.',
  },
];

/** The Spanish language module for the Numbers & time tab (see numbers.js for the interface). */
export const SPANISH_NUMBERS = {
  speech: 'es-ES',
  locale: 'es-ES',
  statsPrefix: 'es:',
  title: 'How Spanish numbers &amp; time work',
  intro: 'Write, read and listen. The listening exercises use your browser’s Spanish voice.',
  wordsPlaceholder: 'Escribe en letras…',
  timeQuestion: '¿Qué hora es?',
  inWords: numberInSpanish,
  otherForms: () => [],
  spokenTime: (q) => (q.style === 'official' ? officialSentence(q.hour, q.minute) : everydaySentence(q.hour, q.minute)),
  timeSentence: (q) => SPANISH_NUMBERS.spokenTime(q),
  answerTimes: (hour, minute) => [
    ['Everyday', everydaySentence(hour, minute)],
    ['Official', officialSentence(hour, minute)],
  ],
  gradeNumberInWords,
  gradeTimeInWords,
  numberTip,
  timeTip,
  rules: RULES,
  verdicts: {
    suffix: ['v-close', 'Check the part of the day (de la mañana / de la tarde / de la noche).'],
    form: ['v-close', 'Almost: check the short forms (cien / ciento, veintiún mil).'],
  },
  options: [],
};
