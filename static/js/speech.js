/* Reading text aloud with the browser's built-in speech synthesis. */
import { ICONS, escapeHtml } from './util.js';

export const canSpeak = 'speechSynthesis' in window;
const SPEECH_RATE = 0.92;

// Languages offered for subjects' pronunciation (the French subject always uses fr-FR).
export const SPEECH_LANGUAGES = [
  ['', 'None'],
  ['fr-FR', 'French'],
  ['en-GB', 'English (UK)'],
  ['en-US', 'English (US)'],
  ['de-DE', 'German'],
  ['es-ES', 'Spanish'],
  ['it-IT', 'Italian'],
  ['pt-PT', 'Portuguese'],
  ['nl-NL', 'Dutch'],
  ['sv-SE', 'Swedish'],
  ['pl-PL', 'Polish'],
  ['ru-RU', 'Russian'],
  ['el-GR', 'Greek'],
  ['ja-JP', 'Japanese'],
  ['zh-CN', 'Chinese (Mandarin)'],
  ['ko-KR', 'Korean'],
  ['ar-SA', 'Arabic'],
];

/*
 * Prefer the most natural-sounding voice for the language: premium / enhanced / neural voices,
 * then Google's online voices. macOS's novelty "Eloquence" voices sound robotic, so avoid them.
 */
function voiceScore(voice, lang) {
  const exactLanguage = voice.lang.replace('_', '-').toLowerCase() === lang.toLowerCase();
  let score = exactLanguage ? 3 : 1;
  if (/premium/i.test(voice.name)) score += 12;
  else if (/enhanced|amélioré|natural|neural|online/i.test(voice.name)) score += 10;
  else if (/google/i.test(voice.name)) score += 6;
  if (/eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|mère|père/i.test(voice.name)) score -= 8;
  return score;
}

const bestVoices = new Map(); // language → chosen voice (or null)

function voiceFor(lang) {
  if (!bestVoices.has(lang)) {
    const prefix = lang.split('-')[0].toLowerCase();
    const candidates = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(prefix));
    candidates.sort((a, b) => voiceScore(b, lang) - voiceScore(a, lang));
    bestVoices.set(lang, candidates[0] ?? null);
  }
  return bestVoices.get(lang);
}

if (canSpeak) {
  speechSynthesis.onvoiceschanged = () => bestVoices.clear(); // voices load asynchronously
} else {
  document.body.classList.add('notts');
}

/** Tidy card text for speaking: drop gender / grammar notes and read "a / b" as a list. */
function speakableText(text, lang) {
  let spoken = text;
  if (lang.startsWith('fr')) spoken = spoken.replace(/\((m|f|e|ne|s|es)\)/g, '').replace(/\+\s*infinitif/, '');
  return spoken
    .replace(/\s*\/\s*/g, ', ')
    .replace(/…|___/g, ' ')
    .trim();
}

export function speak(text, lang = 'fr-FR') {
  if (!canSpeak || !text || !lang) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(speakableText(text, lang));
  utterance.lang = lang;
  const voice = voiceFor(lang);
  if (voice) utterance.voice = voice;
  utterance.rate = SPEECH_RATE;
  speechSynthesis.speak(utterance);
}

/** A small 🔊 button; clicking it reads `text` aloud (handled below for the whole page). */
export function speakerButton(text, lang = 'fr-FR') {
  if (!lang) return '';
  const safe = escapeHtml(text);
  return `<button class="spk" data-say="${safe}" data-lang="${escapeHtml(lang)}" aria-label="Listen: ${safe}" title="Listen">${ICONS.speaker}</button>`;
}

document.addEventListener(
  'click',
  (event) => {
    const button = event.target.closest('[data-say]');
    if (!button) return;
    event.stopPropagation(); // don't also flip the flashcard underneath
    speak(button.dataset.say, button.dataset.lang);
  },
  true,
);
