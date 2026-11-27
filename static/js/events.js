/*
 * A tiny publish / subscribe hub, so modules can announce changes without importing each other.
 *
 *   'progress-changed'  a card was rated, progress was imported, reset or synced from another device
 *   'content-changed'   subjects, courses or cards were added, edited or removed
 *   'account-changed'   the user signed in or out
 */
const listeners = new Map();

export function on(event, listener) {
  if (!listeners.has(event)) listeners.set(event, []);
  listeners.get(event).push(listener);
}

export function emit(event, detail) {
  for (const listener of listeners.get(event) ?? []) listener(detail);
}
