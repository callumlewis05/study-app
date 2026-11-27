/*
 * Accounts and progress sync.
 *
 * Progress always lives in localStorage. When signed in, it is also merged with the copy on the
 * server: every card / verb / grammar entry carries a modification time and the newer one wins,
 * so studying on two devices never loses work.
 */
import { $, $$, escapeHtml, toast } from './util.js';
import { emit } from './events.js';
import { freshState, onSave, replaceState, saveLocal, state } from './state.js';

const SYNC_DELAY = 1200; // ms after the last change
const SYNC_INTERVAL = 60 * 1000;
const MAX_CONFLICT_RETRIES = 3;

let user = null; // { username } when signed in
let syncTimer = null;
let syncing = false;
let syncAgain = false;
let lastSync = 0;
let syncError = '';

export const currentUser = () => user;

/** Call the server's JSON API; throws an Error with the server's message (and .status) on failure. */
export async function api(path, method = 'GET', body = undefined) {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const failure = new Error(json.error || `Request failed (${response.status})`);
    failure.status = response.status;
    throw failure;
  }
  return json;
}

/* ───────── merging ───────── */

/** When an entry was last changed: entries are timestamps (grammar) or objects with m / lr. */
const modifiedTime = (entry) => {
  if (entry == null) return -1;
  if (typeof entry === 'number') return Math.abs(entry);
  return entry.m || entry.lr || 0;
};

/** For each key keep the newer entry, dropping anything from before the last reset. */
function pickNewer(server = {}, local = {}, resetAt = 0) {
  const merged = {};
  for (const key of new Set([...Object.keys(server), ...Object.keys(local)])) {
    const a = server[key];
    const b = local[key];
    const newer = modifiedTime(b) >= modifiedTime(a) ? b : a;
    if (newer != null && modifiedTime(newer) >= resetAt) merged[key] = newer;
  }
  return merged;
}

/** Daily counts have no timestamps: take the larger count, unless one side was reset more recently. */
function mergeDays(server, local) {
  const serverReset = server.resetAt || 0;
  const localReset = local.resetAt || 0;
  if (serverReset > localReset) return { ...server.days };
  if (localReset > serverReset) return { ...local.days };
  const days = { ...(server.days || {}) };
  for (const [day, count] of Object.entries(local.days || {})) days[day] = Math.max(days[day] || 0, count);
  return days;
}

/** Merge the server's copy with this browser's. This browser's settings always win. */
function mergeState(server, local) {
  if (!server) return local;
  const resetAt = Math.max(server.resetAt || 0, local.resetAt || 0);
  return {
    ...local,
    resetAt,
    cards: pickNewer(server.cards, local.cards, resetAt),
    gram: pickNewer(server.gram, local.gram, resetAt),
    verbs: pickNewer(server.verbs, local.verbs, resetAt),
    prac: pickNewer(server.prac, local.prac, resetAt),
    lessons: pickNewer(server.lessons, local.lessons, resetAt),
    days: mergeDays(server, local),
  };
}

/** Everything that counts as progress (settings excluded), for spotting changes. */
export const progressOf = (s) => JSON.stringify([s.cards, s.gram, s.verbs, s.prac, s.lessons ?? {}, s.days, s.resetAt]);

/* ───────── syncing ───────── */

export function syncSoon() {
  if (!user) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, SYNC_DELAY);
}
onSave(syncSoon);

async function pushMerged() {
  for (let attempt = 0; ; attempt++) {
    const server = await api('/api/progress');
    const merged = { ...mergeState(server.data, state), owner: user.username };
    try {
      if (!server.data || progressOf(server.data) !== progressOf(merged)) {
        await api('/api/progress', 'PUT', { data: merged, rev: server.rev });
      }
      // Merge again in case progress changed locally while we were waiting for the server.
      replaceState({ ...mergeState(merged, state), owner: user.username });
      saveLocal();
      return;
    } catch (failure) {
      // 409: someone else wrote in between, so fetch and merge again.
      if (failure.status !== 409 || attempt >= MAX_CONFLICT_RETRIES) throw failure;
    }
  }
}

export async function syncNow() {
  if (!user) return;
  if (syncing) {
    syncAgain = true;
    return;
  }
  syncing = true;
  syncAgain = false;
  renderAccountButton();
  const before = progressOf(state);
  try {
    await pushMerged();
    syncError = '';
    lastSync = Date.now();
    if (progressOf(state) !== before) emit('progress-changed', { source: 'sync' });
  } catch (failure) {
    if (failure.status === 401) {
      user = null;
      syncError = '';
      toast('You’ve been signed out. Sign in again to keep syncing.');
      emit('account-changed');
    } else if (navigator.onLine === false) {
      syncError = 'You’re offline. Changes are saved in this browser and will sync later.';
    } else {
      syncError = 'Couldn’t reach the server. Changes are saved in this browser.';
    }
  } finally {
    syncing = false;
    renderAccountButton();
    if (syncAgain) syncSoon();
  }
}

/** Forget this browser's progress (keeping its settings), e.g. after signing out. */
function clearLocalProgress() {
  const settings = state.settings;
  replaceState({ ...freshState(), settings });
  saveLocal();
}

/** The server says the session ended (e.g. a 401 while editing): show the user as signed out. */
export function handleSignedOut() {
  user = null;
  renderAccountButton();
  emit('account-changed');
}

async function signedIn(account, isNewAccount) {
  user = account;
  const hasLocalProgress = progressOf(state) !== progressOf(freshState());
  if (state.owner && state.owner.toLowerCase() !== account.username.toLowerCase()) {
    clearLocalProgress(); // this browser's progress belongs to another account
  } else if (hasLocalProgress && !state.owner && !isNewAccount) {
    toast('Your progress in this browser was added to your account');
  }
  state.owner = account.username;
  saveLocal();
  await syncNow();
  emit('account-changed');
  emit('progress-changed', { source: 'sync' });
}

async function signOut() {
  try {
    await api('/api/logout', 'POST', {});
  } catch {
    // Signing out locally is what matters; the server session will expire anyway.
  }
  user = null;
  clearLocalProgress();
  emit('account-changed', { signedOut: true });
  emit('progress-changed', { source: 'sync' });
  renderAccountButton();
  toast('Signed out');
}

/* ───────── account button & dialog ───────── */

function timeAgo(time) {
  const seconds = Math.round((Date.now() - time) / 1000);
  if (seconds < 10) return 'just now';
  if (seconds < 60) return seconds + ' s ago';
  if (seconds < 3600) return Math.round(seconds / 60) + ' min ago';
  return Math.round(seconds / 3600) + ' h ago';
}

function syncStatus() {
  if (syncError) return syncError;
  if (syncing) return 'Syncing…';
  return lastSync ? 'Synced ' + timeAgo(lastSync) : 'Signed in';
}

export function renderAccountButton() {
  const button = $('#acct');
  if (!user) {
    button.innerHTML = 'Sign in';
    button.classList.remove('in');
    button.title = 'Sign in to sync your progress and edit cards';
    return;
  }
  const dot = syncError ? 'err' : syncing ? 'busy' : 'ok';
  button.classList.add('in');
  button.innerHTML =
    `<span class="av">${escapeHtml(user.username[0].toUpperCase())}</span>` +
    `<span class="un">${escapeHtml(user.username)}</span><i class="dot ${dot}"></i>`;
  button.title = syncStatus();
  if ($('#auth').open && $('#authbox').dataset.mode === 'account') showAuthDialog('account');
}

function accountView(form, errorMessage) {
  const status = syncError
    ? syncError
    : syncing
      ? 'Syncing…'
      : lastSync
        ? `All progress synced ${timeAgo(lastSync)}.`
        : '';
  form.innerHTML = `
    <div class="dlg-h"><h2 id="auth-title">Your account</h2><button class="ghost" value="close" aria-label="Close">✕</button></div>
    <p>Signed in as <b>${escapeHtml(user.username)}</b>.</p>
    <p class="sub">${escapeHtml(status)}</p>
    <div class="actions" style="margin-top:8px">
      <button type="button" class="btn" id="dsync">Sync now</button>
      <button type="button" class="btn" id="dout">Sign out</button>
    </div>
    <details class="dsec">
      <summary>Change password</summary>
      <label>Current password<input type="password" id="pcur" autocomplete="current-password"></label>
      <label>New password<input type="password" id="pnew" autocomplete="new-password" minlength="8"></label>
      <button type="button" class="btn" id="dpw">Update password</button>
    </details>
    <details class="dsec">
      <summary class="danger">Delete account</summary>
      <p class="sub">This permanently deletes your account and the progress stored on the server. Progress in this browser is also cleared.</p>
      <label>Password<input type="password" id="pdel" autocomplete="current-password"></label>
      <button type="button" class="btn danger" id="ddel">Delete my account</button>
    </details>
    <p class="err" role="alert">${escapeHtml(errorMessage)}</p>`;

  $('#dsync').onclick = () => syncNow();
  $('#dout').onclick = () => {
    $('#auth').close();
    signOut();
  };
  $('#dpw').onclick = async () => {
    try {
      await api('/api/password', 'POST', { current: $('#pcur').value, new: $('#pnew').value });
      toast('Password updated');
      showAuthDialog('account');
    } catch (failure) {
      showAuthDialog('account', failure.message);
      $$('details.dsec')[0].open = true;
    }
  };
  $('#ddel').onclick = async () => {
    if (!confirm('Delete your account and all its progress? This cannot be undone.')) return;
    try {
      await api('/api/delete-account', 'POST', { password: $('#pdel').value });
      $('#auth').close();
      user = null;
      clearLocalProgress();
      emit('account-changed', { signedOut: true });
      emit('progress-changed', { source: 'sync' });
      renderAccountButton();
      toast('Account deleted');
    } catch (failure) {
      showAuthDialog('account', failure.message);
      $$('details.dsec')[1].open = true;
    }
  };
}

function signInView(form, mode, errorMessage) {
  const signingUp = mode === 'signup';
  const willMerge = progressOf(state) !== progressOf(freshState()) && !state.owner;
  form.innerHTML = `
    <div class="dlg-h">
      <h2 id="auth-title">${signingUp ? 'Create an account' : 'Sign in'}</h2>
      <button class="ghost" value="close" aria-label="Close" formnovalidate>✕</button>
    </div>
    <p class="sub">Keep your progress in sync across browsers and devices, and add your own subjects and cards.</p>
    <div class="seg dseg">
      <button type="button" data-m="signin" class="${signingUp ? '' : 'on'}">Sign in</button>
      <button type="button" data-m="signup" class="${signingUp ? 'on' : ''}">Create account</button>
    </div>
    <label>Username<input name="username" id="au" autocomplete="username" required minlength="3" maxlength="32"
      pattern="[A-Za-z0-9_.\\-]+" autocapitalize="off" spellcheck="false"></label>
    <label>Password<input name="password" id="ap" type="password"
      autocomplete="${signingUp ? 'new-password' : 'current-password'}" required${signingUp ? ' minlength="8"' : ''}></label>
    ${
      signingUp
        ? `<label>Confirm password<input id="ap2" type="password" autocomplete="new-password" required minlength="8"></label>
           <p class="sub">3–32 characters: letters, numbers, . _ -. Passwords need at least 8 characters.</p>`
        : ''
    }
    ${willMerge ? '<p class="sub">The progress you’ve made in this browser will be added to the account.</p>' : ''}
    <p class="err" role="alert">${escapeHtml(errorMessage)}</p>
    <div class="actions"><button class="primary" id="asub" value="go">${signingUp ? 'Create account' : 'Sign in'}</button></div>`;
  $$('.dseg button', form).forEach((button) => (button.onclick = () => showAuthDialog(button.dataset.m)));
  $('#au').focus();
}

/** Fill the account dialog: 'signin', 'signup' or (when signed in) 'account'. */
export function showAuthDialog(mode, errorMessage = '') {
  const form = $('#authbox');
  form.dataset.mode = mode;
  if (mode === 'account') accountView(form, errorMessage);
  else signInView(form, mode, errorMessage);
}

/** Open the sign-in (or account) dialog. */
export function openAccountDialog() {
  showAuthDialog(user ? 'account' : 'signin');
  $('#auth').showModal();
}

$('#authbox').addEventListener('submit', async (event) => {
  if (event.submitter?.value === 'close') return; // let the ✕ close the dialog
  event.preventDefault();
  const form = $('#authbox');
  const mode = form.dataset.mode;
  if (mode === 'account') return;
  const username = $('#au').value.trim();
  const password = $('#ap').value;
  if (mode === 'signup' && password !== $('#ap2').value) {
    $('.err', form).textContent = 'The passwords don’t match.';
    return;
  }
  $('#asub').disabled = true;
  try {
    const result = await api(mode === 'signup' ? '/api/signup' : '/api/login', 'POST', { username, password });
    $('#auth').close();
    await signedIn(result.user, mode === 'signup');
    toast(
      mode === 'signup' ? 'Account created. Your progress will now sync.' : `Welcome back, ${result.user.username}!`,
    );
  } catch (failure) {
    $('.err', form).textContent = failure.message;
    $('#asub').disabled = false;
  }
});
$('#acct').onclick = openAccountDialog;
$('#auth').addEventListener('click', (event) => {
  if (event.target === $('#auth')) $('#auth').close(); // a click on the backdrop
});

export async function initAccount() {
  try {
    const result = await api('/api/me');
    if (result.user) await signedIn(result.user, false);
  } catch {
    // Offline or server unavailable: carry on with this browser's progress.
  }
  renderAccountButton();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncNow();
  });
  addEventListener('online', () => syncNow());
  setInterval(() => {
    if (document.visibilityState === 'visible') syncNow();
  }, SYNC_INTERVAL);
}
