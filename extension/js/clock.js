import { locale } from './i18n.js';
import { onSettings } from './settings.js';
import { $ } from './ui.js';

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
