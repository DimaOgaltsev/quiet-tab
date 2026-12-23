// Погода на четыре дня от Open-Meteo. Пока город не выбран, в сеть ничего не уходит.
import { settings, save, onSettings } from './settings.js';
import { t, language, locale } from './i18n.js';
import { $, h, icon } from './ui.js';
import { load } from './net.js';

const KEY = 'weather';
const DAYS = 4;
const HOUR = 3_600_000;
const box = $('#weather');
const dialog = $('#city');
const form = $('form', dialog);

// ---------- Прогноз ----------

let failed = false;
let loading = false;

const placeOf = (city) => `${city.lat},${city.lon}`;

// { place, at, offset, days: [{ date, code, max, min }] } или null, если прогноза для этого города нет.
function cached() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved?.place === placeOf(settings.city) ? saved : null;
  } catch {
    return null;
  }
}

async function refresh() {
  const { city } = settings;
  if (!settings.weather || !city || loading || Date.now() - (cached()?.at ?? 0) < HOUR) return;
  loading = true;
  try {
    const query = new URLSearchParams({
      latitude: city.lat, longitude: city.lon, timezone: 'auto', forecast_days: 7, // запас на дни без интернета
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    });
    const { daily, utc_offset_seconds: offset } = await (await load(`https://api.open-meteo.com/v1/forecast?${query}`)).json();
    const days = daily.time.map((date, i) => ({
      date, code: daily.weather_code[i], max: daily.temperature_2m_max[i], min: daily.temperature_2m_min[i],
    }));
    localStorage.setItem(KEY, JSON.stringify({ place: placeOf(city), at: Date.now(), offset, days }));
    failed = false;
  } catch {
    failed = true;
  }
  loading = false;
  render();
  if (settings.city && placeOf(settings.city) !== placeOf(city)) refresh(); // город сменили, пока шёл ответ
}

// Коды погоды ВМО: https://open-meteo.com/en/docs
function skyOf(code) {
  if (code === 0) return 'clear';
  if (code <= 2) return 'partly';
  if (code === 3) return 'overcast';
  if (code <= 48) return 'fog';
  if (code >= 95) return 'storm';
  return (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'snow' : 'rain';
}

function degrees(celsius) {
  const value = Math.round(settings.degrees === 'f' ? celsius * 1.8 + 32 : celsius) || 0; // без «−0»
  return `${String(value).replace('-', '−')}°`;
}

function dayCell(day, date, index) {
  const name = index === 0 ? t('today')
    : new Intl.DateTimeFormat(locale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(date));
  if (!day) return h('li', {}, h('span', { className: 'note' }, name), h('span', { className: 'icon' }), h('span', {}, '–'));
  const sky = skyOf(day.code);
  const [max, min] = [degrees(day.max), degrees(day.min)];
  return h('li', { title: t('dayForecast', t(sky), min, max) },
    h('span', { className: 'note' }, name),
    icon(sky),
    h('span', {}, max, h('span', { className: 'note' }, min)));
}

function render() {
  if (!settings.weather) return box.replaceChildren();
  if (!settings.city) {
    return box.replaceChildren(h('button', { type: 'button', className: 'text-button', onclick: chooseCity }, icon('partly'), t('addWeather')));
  }
  const forecast = cached();
  const offset = forecast?.offset ?? new Date().getTimezoneOffset() * -60;
  const dates = Array.from({ length: DAYS }, (_, i) => new Date(Date.now() + offset * 1000 + i * 24 * HOUR).toISOString().slice(0, 10));
  const days = dates.map((date) => forecast?.days.find((day) => day.date === date));
  box.replaceChildren(
    h('ul', {}, ...days.map((day, i) => dayCell(day, dates[i], i))),
    h('p', { className: 'note' },
      h('button', { type: 'button', title: t('changeCity'), onclick: chooseCity }, settings.city.name),
      ' · ',
      failed && !days[0] ? t('weatherFailed') : h('a', { href: 'https://open-meteo.com/' }, 'Open-Meteo')));
}

// ---------- Выбор города ----------

const list = $('#city-list');
const say = (message) => { $('#city-error').textContent = message; };

export function chooseCity() {
  form.reset();
  list.replaceChildren();
  say('');
  dialog.showModal();
}

function pick({ name, latitude, longitude }) {
  save({ city: { name, lat: latitude, lon: longitude }, weather: true });
  dialog.close();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = form.elements.city.value.trim();
  say('');
  try {
    const query = new URLSearchParams({ name, count: 6, language: language() });
    const { results = [] } = await (await load(`https://geocoding-api.open-meteo.com/v1/search?${query}`)).json();
    list.replaceChildren(...results.map((city) => {
      const place = [...new Set([city.name, city.admin1, city.country])].filter(Boolean).join(', ');
      return h('li', {},
        h('span', { className: 'label', title: place }, place),
        h('button', { type: 'button', className: 'button', 'aria-label': t('named', t('choose'), place), onclick: () => pick(city) }, t('choose')));
    }));
    if (results.length === 0) say(t('cityNotFound'));
  } catch {
    say(t('cityFailed'));
  }
});
$('#city-cancel').addEventListener('click', () => dialog.close());

// ---------- Обновления ----------

const lookOf = (s) => JSON.stringify([s.lang, s.weather, s.city, s.degrees]);
let look = lookOf(settings);
onSettings(() => {
  if (look === (look = lookOf(settings))) return;
  render();
  refresh();
});
function wake() {
  if (document.hidden) return;
  render();
  refresh();
}
document.addEventListener('visibilitychange', wake);
setInterval(wake, HOUR / 4);
render();
refresh();
