import { $ } from './ui.js';

const time = new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' });
const weekday = new Intl.DateTimeFormat('ru', { weekday: 'long' });
const day = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' });

function show() {
  const now = new Date();
  $('#time').textContent = time.format(now);
  $('#weekday').textContent = weekday.format(now);
  $('#day').textContent = day.format(now);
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
