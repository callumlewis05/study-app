/* Small DOM, text and date helpers shared by every module. */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const MINUTE = 60 * 1000;
export const DAY = 24 * 60 * MINUTE;

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Make text safe to put inside HTML, including attribute values. */
export const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (char) => HTML_ESCAPES[char]);

/** The light markup used in grammar notes: **bold**, *italic*, ✗ for wrong and ✓ for right. */
export function markup(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/✗/g, '<span class="x">✗</span>')
    .replace(/✓/g, '<span class="ok">✓</span>');
}

/** Shuffle an array in place (Fisher–Yates) and return it. */
export function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** "1 card", "3 cards". */
export const plural = (count, word, pluralWord = word + 's') => `${count} ${count === 1 ? word : pluralWord}`;

/** A local calendar date as "YYYY-MM-DD", used as the key for daily review counts. */
export function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export const todayKey = () => dateKey(new Date());

/** The last millisecond of the local day containing `time`. */
export function endOfDay(time = Date.now()) {
  const date = new Date(time);
  date.setHours(23, 59, 59, 999);
  return date.getTime();
}

/** Show a short message at the bottom of the screen. */
export function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove('on'), 2200);
}

export const ICONS = {
  speaker:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>' +
    '<path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  chevron:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
};

/**
 * A segmented control: a row of buttons where one is selected.
 * `options` is a list of [value, label]; the group carries `data-<attribute>="<name>"` so a
 * delegated click handler can tell which setting it controls.
 */
export function segmented(name, options, current, attribute = 'opt') {
  const buttons = options.map(([value, label]) => {
    const on = String(current) === String(value);
    return `<button type="button" data-v="${escapeHtml(value)}" class="${on ? 'on' : ''}" aria-pressed="${on}">${label}</button>`;
  });
  return `<div class="seg" role="group" data-${attribute}="${name}">${buttons.join('')}</div>`;
}

/** Insert text at the cursor of an input, replacing any selection. */
export function insertAtCursor(input, text) {
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  input.value = input.value.slice(0, start) + text + input.value.slice(end);
  input.selectionStart = input.selectionEnd = start + text.length;
}
