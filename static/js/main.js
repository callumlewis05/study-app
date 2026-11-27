/* Entry point: load the content, restore progress, connect the tabs and start syncing. */
import { $ } from './util.js';
import { on } from './events.js';
import { currentSubject, loadState, setContent, state } from './state.js';
import { initAccount, renderAccountButton } from './sync.js';
import {
  currentView,
  refreshView,
  registerView,
  renderHeader,
  renderHeaderCounts,
  showHome,
  showTab,
} from './shell.js';
import { renderFlashcardsTab } from './flashcards.js';
import { refreshEditor } from './editor.js';
import { renderHome } from './home.js';
import { renderGrammar } from './grammar.js';
import { renderVerbStats, renderVerbs } from './verbs.js';
import { renderNumbers } from './numbers.js';
import { renderProgress } from './progress.js';
import { renderRoadmap } from './roadmap.js';

/* Each view's render function gets { refresh: true } when it is redrawn in place (e.g. after a sync)
   rather than opened, so views with a question in progress can leave it alone. */
registerView('home', renderHome);
registerView('study', renderFlashcardsTab);
registerView('verbs', (options) => (options?.refresh ? renderVerbStats() : renderVerbs()));
registerView('numbers', (options) => options?.refresh || renderNumbers());
registerView('grammar', renderGrammar);
registerView('progress', renderProgress);
registerView('roadmap', renderRoadmap);

on('progress-changed', (detail) => {
  if (detail?.source === 'study') {
    renderHeaderCounts();
  } // a study session redraws itself
  else refreshView();
});
on('content-changed', renderHeader); // a renamed subject changes the title, not just the counts
on('account-changed', () => {
  renderAccountButton();
  refreshEditor();
  if (['home', 'progress'].includes(currentView())) refreshView();
});

function showLoadError() {
  $('main').innerHTML =
    '<div class="panel"><h2>Couldn’t load your subjects</h2><p class="sub">Make sure the Flask server is running, then reload.</p></div>';
}

async function start() {
  try {
    const response = await fetch('/api/data');
    if (!response.ok) throw new Error(`Server error ${response.status}`);
    setContent(await response.json());
  } catch {
    showLoadError();
    return;
  }
  loadState();
  if (currentSubject()) showTab(state.settings.tab || 'study');
  else showHome(); // first visit, or the saved subject was deleted
  renderAccountButton();
  initAccount();
}

start();
