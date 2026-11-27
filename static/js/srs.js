/*
 * Spaced repetition, in the style of Anki.
 *
 * New cards go through short learning steps (1 min, then 10 min) and then "graduate" to review,
 * with intervals in days that grow each time you remember them. Rating a review card Again sends
 * it back through a relearning step and halves its interval.
 *
 * A card's review record (stored in state.cards[cardKey], and synced between devices):
 *   s       stage: 'new' | 'learn' | 'review'
 *   ivl     current interval in days
 *   ease    ease factor: how much the interval grows after a Good rating
 *   due     when the card is next due (ms timestamp)
 *   reps    number of times rated
 *   lapses  times forgotten after graduating
 *   last    the last rating: 1 Again, 2 Hard, 3 Good, 4 Easy
 *   lr      when it was last rated
 *   step    position in the learning steps
 *   rl      true while relearning after a lapse
 *   gs      good streak: Good / Easy ratings in a row (see RECOVERY_STREAK)
 *   gt      when the good streak last went up
 *   m       last modified, so the newest copy wins when merging devices
 */
import { DAY, MINUTE, endOfDay } from './util.js';
import { state } from './state.js';

export const RATING = { again: 1, hard: 2, good: 3, easy: 4 };
export const RATING_LABELS = ['', 'Again', 'Hard', 'Good', 'Easy'];

const LEARNING_STEPS = [1, 10]; // minutes
const RELEARNING_STEPS = [10]; // minutes
const MAX_INTERVAL = 365; // days
const MIN_EASE = 1.3;
const MASTERED_INTERVAL = 21; // days: "mastered" means the next review is at least 3 weeks away
// After this many Good / Easy ratings in a row, a card's slate is wiped clean: its forget count goes
// back to 0 and its ease up to at least RECOVERED_EASE, so it leaves "Difficult words" (see isHard).
const RECOVERY_STREAK = 3;
const RECOVERED_EASE = 2.2;
const STREAK_SPACING = 6 * 60 * MINUTE; // only one Good / Easy every 6 hours counts towards the streak

export const blankRecord = () => ({
  s: 'new',
  ivl: 0,
  ease: 2.5,
  due: 0,
  reps: 0,
  lapses: 0,
  last: 0,
  lr: 0,
  step: 0,
  rl: false,
  gs: 0,
  gt: 0,
});

export const recordFor = (key) => state.cards[key] || blankRecord();

/** Move a card into review with an interval of `days`. */
function graduate(record, days, now) {
  record.s = 'review';
  record.rl = false;
  record.step = 0;
  record.ivl = Math.min(MAX_INTERVAL, Math.max(1, Math.round(days)));
  record.due = now + record.ivl * DAY;
  return record;
}

/** A card that is new, learning or relearning: step through the short learning intervals. */
function scheduleLearning(old, record, rating, now) {
  const steps = old.rl ? RELEARNING_STEPS : LEARNING_STEPS;
  const step = old.s === 'new' ? 0 : old.step;
  record.step = step;

  if (rating === RATING.again) {
    record.s = 'learn';
    record.step = 0;
    record.due = now + steps[0] * MINUTE;
  } else if (rating === RATING.hard) {
    // Repeat the current step, a little later than Again.
    const current = steps[Math.min(step, steps.length - 1)];
    const next = steps[step + 1] ?? current;
    record.s = 'learn';
    record.due = now + Math.round((current + next) / 2) * MINUTE;
  } else if (rating === RATING.good) {
    if (step + 1 >= steps.length) return graduate(record, old.rl ? Math.max(1, old.ivl) : 1, now);
    record.s = 'learn';
    record.step = step + 1;
    record.due = now + steps[step + 1] * MINUTE;
  } else {
    graduate(record, old.rl ? Math.max(2, old.ivl + 1) : 4, now);
  }
  return record;
}

/** A card in review. Reviewing early (before it's due) only credits the time that has actually passed. */
function scheduleReview(old, record, rating, now) {
  if (rating === RATING.again) {
    record.lapses++;
    record.ease = Math.max(MIN_EASE, old.ease - 0.2);
    record.s = 'learn';
    record.rl = true;
    record.step = 0;
    record.ivl = Math.max(1, Math.round(old.ivl * 0.5));
    record.due = now + RELEARNING_STEPS[0] * MINUTE;
    return record;
  }

  const early = old.due > endOfDay(now);
  const elapsedDays = Math.max(0, (now - old.lr) / DAY);
  const base = early ? Math.min(elapsedDays, old.ivl) : old.ivl;
  const goodInterval = Math.round(Math.max(base * old.ease, early ? old.ivl : old.ivl + 1));

  if (rating === RATING.good) return graduate(record, goodInterval, now);

  if (rating === RATING.hard) {
    record.ease = Math.max(MIN_EASE, old.ease - 0.15);
    const hardInterval = early ? base * 1.2 : Math.max(old.ivl + 1, old.ivl * 1.2);
    return graduate(record, Math.min(goodInterval, Math.round(hardInterval)), now);
  }

  // Easy. An early Easy doesn't raise the ease, so cramming can't inflate intervals.
  const easyInterval = Math.round(base * old.ease * 1.3);
  if (early) return graduate(record, Math.max(goodInterval, easyInterval), now);
  record.ease = old.ease + 0.15;
  return graduate(record, Math.max(goodInterval + 1, easyInterval), now);
}

/**
 * Count Good / Easy ratings in a row; Again or Hard starts again from 0. Only one Good / Easy every
 * 6 hours counts, so repeating a card several times in one sitting can't clear it on its own.
 */
function updateGoodStreak(old, record, rating, now) {
  if (rating <= RATING.hard) {
    record.gs = 0;
    record.gt = 0; // the next Good counts straight away
  } else if (!old.gt || now - old.gt >= STREAK_SPACING) {
    record.gs = (old.gs || 0) + 1;
    record.gt = now;
  }
  if (record.gs >= RECOVERY_STREAK) {
    record.lapses = 0;
    record.ease = Math.max(record.ease, RECOVERED_EASE);
    record.gs = 0;
  }
  return record;
}

/** The record after rating a card (1–4); the original is not changed. */
export function schedule(old, rating, now = Date.now()) {
  const record = { ...old, reps: old.reps + 1, last: rating, lr: now };
  const scheduled =
    old.s === 'review' ? scheduleReview(old, record, rating, now) : scheduleLearning(old, record, rating, now);
  return updateGoodStreak(old, scheduled, rating, now);
}

/** "<1m", "10m", "3h", "4d", "2.5mo", "1.2y". */
export function formatInterval(ms) {
  const minutes = Math.round(ms / MINUTE);
  if (minutes < 1) return '<1m';
  if (minutes < 60) return minutes + 'm';
  const hours = Math.round(ms / 36e5);
  if (hours < 24) return hours + 'h';
  const days = Math.round(ms / DAY);
  if (days < 31) return days + 'd';
  if (days < 365) return +(days / 30).toFixed(1) + 'mo';
  return +(days / 365).toFixed(1) + 'y';
}

/** The stage shown to the user: new, learning, reviewing (young) or mastered. */
export function cardState(record) {
  if (record.s === 'new') return 'new';
  if (record.s === 'learn') return 'learn';
  return record.ivl >= MASTERED_INTERVAL ? 'mastered' : 'young';
}
export const STATE_LABELS = { new: 'New', learn: 'Learning', young: 'Reviewing', mastered: 'Mastered' };

export const isDue = (record) => record.s === 'learn' || (record.s === 'review' && record.due <= endOfDay());

/** Cards rated Again or Hard last time, forgotten twice or more, or with a low ease. */
export const isHard = (record) =>
  record.s !== 'new' && (record.last === 1 || record.last === 2 || record.lapses >= 2 || record.ease < 2.2);

/** A coloured label for a card's stage, optionally with its interval ("Reviewing · 8d"). */
export function stateBadge(record, { withInterval = true } = {}) {
  const stage = cardState(record);
  const interval = withInterval && record.s === 'review' ? ' · ' + formatInterval(record.ivl * DAY) : '';
  return `<span class="badge b-${stage}">${STATE_LABELS[stage]}${interval}</span>`;
}
