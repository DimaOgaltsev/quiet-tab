import { language } from './i18n.js';
import { onSettings } from './settings.js';
import { $ } from './ui.js';

// Привычный вид времени и даты зависит от страны: 17:05 или 5:05, 23 December или December 23.
function locale() {
  const browser = chrome.i18n.getUILanguage();
  if (browser.startsWith(language())) return browser;
  return language() === 'ru' ? 'ru' : 'en-GB';
}

function show() {
  const now = new Date();
  const format = (options) => new Intl.DateTimeFormat(locale(), options);
  $('#time').textContent = format({ timeStyle: 'short' }).formatToParts(now)
    .filter(({ type }) => type !== 'dayPeriod').map(({ value }) => value).join('').trim();
  $('#weekday').textContent = format({ weekday: 'long' }).format(now);
  $('#day').textContent = format({ day: 'numeric', month: 'long' }).format(now);
}

function tick() {
  show();
  setTimeout(tick, 60_000 - (Date.now() % 60_000) + 20);
}

tick();
// В фоновых вкладках таймеры притормаживают, поэтому сверяемся при возвращении.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) show();
});
onSettings(show);
