// Tests for the logic that doesn't need a browser. Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { DAY } from '../static/js/util.js';
import { RATING, blankRecord, cardState, formatInterval, isHard, schedule } from '../static/js/srs.js';
import { articleLanguage, gradeAnswer } from '../static/js/answers.js';
import { cardKey, withDefaults } from '../static/js/state.js';
import { SPANISH_NUMBERS, numberInSpanish } from '../static/js/numbers-es.js';

const NOW = Date.parse('2026-11-19T10:00:00');

test('Good every time, on the due day, grows the interval 1 → 3 → 8 → 20 → 50 days', () => {
  let record = schedule(blankRecord(), RATING.good, NOW); // first learning step
  let now = record.due;
  record = schedule(record, RATING.good, now); // graduates
  const intervals = [record.ivl];
  for (let i = 0; i < 4; i++) {
    now = record.due;
    record = schedule(record, RATING.good, now);
    intervals.push(record.ivl);
  }
  assert.deepEqual(intervals, [1, 3, 8, 20, 50]);
  assert.equal(cardState(record), 'mastered');
});

test('cramming a card early with Easy does not inflate its interval or ease', () => {
  let record = { ...blankRecord(), s: 'review', ivl: 3, ease: 2.5, due: NOW + 3 * DAY, lr: NOW };
  for (let i = 1; i <= 5; i++) record = schedule(record, RATING.easy, NOW + i * 5 * 60 * 1000);
  assert.equal(record.ivl, 3);
  assert.equal(record.ease, 2.5);
});

test('Again on a review card halves the interval and starts relearning', () => {
  const record = schedule({ ...blankRecord(), s: 'review', ivl: 10, ease: 2.5, due: NOW, lr: NOW - 10 * DAY }, 1, NOW);
  assert.equal(record.s, 'learn');
  assert.equal(record.rl, true);
  assert.equal(record.ivl, 5);
  assert.equal(record.lapses, 1);
});

test('formatInterval', () => {
  assert.equal(formatInterval(20 * 1000), '<1m');
  assert.equal(formatInterval(10 * 60 * 1000), '10m');
  assert.equal(formatInterval(4 * DAY), '4d');
});

test('French answers: accents, articles and typos', () => {
  const french = { articles: 'check' };
  assert.equal(gradeAnswer('le coude', 'le coude', french), 'right');
  assert.equal(gradeAnswer('la levre', 'la lèvre', french), 'accent');
  assert.equal(gradeAnswer('coude', 'le coude', french), 'article');
  assert.equal(gradeAnswer('le coudde', 'le coude', french), 'typo');
  assert.equal(gradeAnswer("l'actrice", "l'acteur / l'actrice", french), 'right');
  assert.equal(gradeAnswer('', 'le coude', french), 'blank');
});

test('English answers for French cards ignore articles', () => {
  assert.equal(gradeAnswer('elbow', 'the elbow', { articles: 'ignore' }), 'right');
  assert.equal(gradeAnswer('cancel an appointment', 'to cancel an appointment', { articles: 'ignore' }), 'right');
});

test('other subjects: plain matching with typo tolerance, no article rules', () => {
  assert.equal(gradeAnswer('mitochondria', 'Mitochondria', {}), 'right');
  assert.equal(gradeAnswer('mitochondira', 'mitochondria', {}), 'typo');
  assert.equal(gradeAnswer('cell', 'the cell', {}), 'wrong');
});

test('card keys match the French-only version, so progress carries over', () => {
  assert.equal(cardKey({ course: 15, front: 'le coude' }), '15|le coude');
});

test('settings from the French-only version are upgraded, not lost', () => {
  const old = {
    cards: { '15|le coude': { s: 'review' } },
    days: { '2026-11-18': 256 },
    set: {
      courses: [15, 16],
      mode: 'due',
      dir: 'en',
      ans: 'type',
      newLim: 10,
      cardLim: 20,
      nex: 't-say',
      tab: 'grammar',
    },
  };
  const upgraded = withDefaults(old);
  assert.deepEqual(upgraded.cards, old.cards);
  assert.deepEqual(upgraded.days, old.days);
  assert.equal(upgraded.set, undefined);
  assert.deepEqual(upgraded.settings.courses, { 1: [15, 16] });
  assert.equal(upgraded.settings.studyMode, 'due');
  assert.equal(upgraded.settings.direction, 'back');
  assert.equal(upgraded.settings.answerBy, 'type');
  assert.equal(upgraded.settings.newPerSession, 10);
  assert.equal(upgraded.settings.cardsPerSession, 20);
  assert.equal(upgraded.settings.practice.fr.numberExercise, 't-say');
  assert.equal(upgraded.settings.numberExercise, undefined);
  assert.equal(upgraded.settings.tab, 'grammar');
  assert.equal(upgraded.settings.subject, null); // opens on the subject picker the first time
});

test('Spanish answers: articles, accents, ¿¡ punctuation and gendered forms', () => {
  const spanish = { articles: 'check', language: 'es' };
  assert.equal(gradeAnswer('el plazo', 'el plazo', spanish), 'right');
  assert.equal(gradeAnswer('plazo', 'el plazo', spanish), 'article');
  assert.equal(gradeAnswer('la reunion', 'la reunión', spanish), 'accent');
  assert.equal(gradeAnswer('Que te parece', '¿Qué te parece?', spanish), 'accent');
  assert.equal(gradeAnswer('¿Qué te parece?', '¿Qué te parece?', spanish), 'right');
  assert.equal(gradeAnswer('tímida', 'tímido / tímida', spanish), 'right');
  assert.equal(gradeAnswer('deadline', 'the deadline', { articles: 'ignore', language: 'es' }), 'right');
});

test('the answer-checking language comes from the subject', () => {
  assert.equal(articleLanguage({ kind: 'french', speech_lang: 'fr-FR' }), 'fr');
  assert.equal(articleLanguage({ kind: 'cards', speech_lang: 'es-ES' }), 'es');
  assert.equal(articleLanguage({ kind: 'cards', speech_lang: 'de-DE' }), null);
  assert.equal(articleLanguage({ kind: 'cards', speech_lang: '' }), null);
});

test('practice settings saved at the top level (before Spanish verbs) move under practice.fr', () => {
  const saved = { cards: {}, settings: { subject: 1, verbMode: 'table', verbGroups: ['ir'], timeStyle: 'official' } };
  const upgraded = withDefaults(saved);
  assert.equal(upgraded.settings.practice.fr.verbMode, 'table');
  assert.deepEqual(upgraded.settings.practice.fr.verbGroups, ['ir']);
  assert.equal(upgraded.settings.practice.fr.timeStyle, 'official');
  assert.deepEqual(upgraded.settings.practice.es.verbGroups, ['ar', 'er', 'ir', 'stem', 'irr']);
  assert.equal(upgraded.settings.verbMode, undefined);
});

test('Spanish numbers in words', () => {
  const cases = {
    16: 'dieciséis',
    21: 'veintiuno',
    22: 'veintidós',
    31: 'treinta y uno',
    100: 'cien',
    101: 'ciento uno',
    500: 'quinientos',
    777: 'setecientos setenta y siete',
    1000: 'mil',
    1995: 'mil novecientos noventa y cinco',
    2024: 'dos mil veinticuatro',
    21000: 'veintiún mil',
    31000: 'treinta y un mil',
    101000: 'ciento un mil',
  };
  for (const [n, words] of Object.entries(cases)) assert.equal(numberInSpanish(Number(n)), words);
  assert.equal(SPANISH_NUMBERS.gradeNumberInWords('dieciseis', 16), 'accent');
  assert.equal(SPANISH_NUMBERS.gradeNumberInWords('ciento', 100), 'form');
});

test('Spanish time in words', () => {
  const [[, everyday], [, official]] = SPANISH_NUMBERS.answerTimes(13, 15);
  assert.equal(everyday, 'Es la una y cuarto de la tarde.');
  assert.equal(official, 'Son las trece quince.');
  assert.equal(SPANISH_NUMBERS.answerTimes(8, 45)[0][1], 'Son las nueve menos cuarto de la mañana.');
  assert.equal(SPANISH_NUMBERS.answerTimes(0, 0)[0][1], 'Son las doce de la noche.');
  assert.equal(SPANISH_NUMBERS.answerTimes(21, 5)[1][1], 'Son las veintiuna cero cinco.');
  assert.equal(SPANISH_NUMBERS.answerTimes(15, 0)[1][1], 'Son las quince horas.');

  const grade = (text, hour, minute, timeStyle = 'any') =>
    SPANISH_NUMBERS.gradeTimeInWords(text, { hour, minute }, { timeStyle });
  assert.equal(grade('Son las tres y cuarto', 15, 15), 'right');
  assert.equal(grade('las tres y cuarto de la tarde', 15, 15), 'right');
  assert.equal(grade('las tres y cuarto de la noche', 15, 15), 'suffix');
  assert.equal(grade('las quince y quince', 15, 15), 'right');
  assert.equal(grade('las cuatro menos veinte', 15, 40), 'right');
  assert.equal(grade('las tres y cuarenta', 15, 40), 'right'); // Latin American style
  assert.equal(grade('es la una', 13, 0), 'right');
  assert.equal(grade('mediodia', 12, 0), 'accent');
  assert.equal(grade('las tres y cuarto', 15, 15, 'official'), 'wrong');
});

test('three Good / Easy ratings in a row take a card out of Difficult words', () => {
  // A card forgotten twice, with a low ease: difficult whatever its last rating.
  let record = { ...blankRecord(), s: 'review', ivl: 2, ease: 1.9, lapses: 2, last: 3, due: NOW, lr: NOW - 2 * DAY };
  assert.equal(isHard(record), true);
  let now = NOW;
  for (let i = 1; i <= 2; i++) {
    record = schedule(record, RATING.good, now);
    assert.equal(record.gs, i);
    assert.equal(isHard(record), true); // still difficult after 1 and 2
    now = record.due;
  }
  record = schedule(record, RATING.easy, now);
  assert.equal(record.lapses, 0);
  assert.ok(record.ease >= 2.2);
  assert.equal(isHard(record), false);
});

test('Again or Hard restarts the good streak', () => {
  let record = { ...blankRecord(), s: 'review', ivl: 5, ease: 2.0, lapses: 3, due: NOW, lr: NOW - 5 * DAY, gs: 2 };
  record = schedule(record, RATING.hard, NOW);
  assert.equal(record.gs, 0);
  assert.equal(record.lapses, 3);
});

test('only one Good / Easy every 6 hours counts, due or not', () => {
  const HOUR = 60 * 60 * 1000;
  let record = { ...blankRecord(), s: 'review', ivl: 20, ease: 2.0, lapses: 2, due: NOW + 20 * DAY, lr: NOW };
  record = schedule(record, RATING.good, NOW); // reviewed early: still counts
  assert.equal(record.gs, 1);
  record = schedule(record, RATING.good, NOW + 5 * 60 * 1000); // 5 minutes later: doesn't count
  assert.equal(record.gs, 1);
  record = schedule(record, RATING.easy, NOW + 6 * HOUR); // 6 hours after the first: counts
  assert.equal(record.gs, 2);
  record = schedule(record, RATING.good, NOW + 12 * HOUR);
  assert.equal(record.lapses, 0); // three in a row, half a day apart: no longer difficult
  assert.equal(isHard(record), false);
});

test('a high ease is not lowered by the recovery', () => {
  let record = { ...blankRecord(), s: 'review', ivl: 10, ease: 2.8, lapses: 2, due: NOW, lr: NOW - 10 * DAY, gs: 2 };
  record = schedule(record, RATING.good, NOW);
  assert.equal(record.ease, 2.8);
  assert.equal(record.lapses, 0);
});
