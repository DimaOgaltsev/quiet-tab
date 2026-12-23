// Панель настроек. Поля формы называются так же, как ключи настроек.
import { settings, save, onSettings } from './settings.js';
import { t, language } from './i18n.js';
import { $, h } from './ui.js';
import {
  allFolders, groupTitle, hideGroup, linksIn, nodeOf, removedSpecials, showGroup, showNode, shownFolders, titleOf,
} from './bookmarks.js';
import { onBookmarks } from './groups.js';
import { hiddenSiteName, showSite } from './visited.js';
import { setPhoto, removePhoto } from './photo.js';
import { chooseCity } from './weather.js';
import { FEEDS, TOPICS } from './feeds.js';
import { addSources, cycleTaste, removeSource, tasteOf } from './news.js';

const panel = $('#panel');
const form = $('form', panel);
const picker = $('#photo-file');

function fill() {
  for (const field of form.elements) {
    if (!(field.name in settings)) continue;
    if (field.type === 'radio') field.checked = field.value === settings[field.name];
    else if (field.type === 'checkbox') field.checked = settings[field.name];
    else field.value = settings[field.name];
  }
  $('#photo-pick').textContent = t(settings.photo ? 'replacePhoto' : 'choosePhoto');
  $('#photo-remove').hidden = !settings.photo;
  $('#dim-row').hidden = !settings.photo;
  $('#count-row').hidden = !settings.sites;
  $('#count-value').textContent = settings.siteCount;
  $('#city-row').hidden = $('#degrees-row').hidden = !settings.weather;
  $('#city-name').textContent = settings.city?.name ?? '';
  $('#city-pick').textContent = t(settings.city ? 'edit' : 'choose');
  $('#news-section').hidden = !settings.news;
  $('#dim-value').textContent = `${settings.dim}%`;
}

function fillHidden() {
  const row = (title, note, restore) => h('li', {},
    h('span', { className: 'label', title }, title),
    h('span', { className: 'note' }, note),
    h('button', { type: 'button', className: 'button', 'aria-label': t('named', t('restore'), title), onclick: restore }, t('restore')));
  const groups = [...removedSpecials(), ...settings.hiddenGroups.filter(nodeOf)];
  const rows = [
    ...groups.map((id) => row(groupTitle(id), t('kindGroup'), () => showGroup(id))),
    ...settings.hiddenSites.map((url) => row(hiddenSiteName(url), t('kindSite'), () => showSite(url))),
    ...settings.hiddenLinks.map(nodeOf).filter(Boolean)
      .map((node) => row(titleOf(node), t(node.url === undefined ? 'kindFolder' : 'kindBookmark'), () => showNode(node.id))),
  ];
  $('#hidden-list').replaceChildren(...rows);
  $('#hidden-section').hidden = rows.length === 0;
}

function fillFolders() {
  const shown = new Set(shownFolders().map((node) => node.id));
  const focused = document.activeElement?.dataset?.folder;
  $('#folders').replaceChildren(...allFolders().map(({ node, depth }) => {
    const row = h('label', { className: 'check' },
      h('input', { type: 'checkbox', checked: shown.has(node.id), data: { folder: node.id } }),
      h('span', { className: 'label' }, titleOf(node)),
      h('span', { className: 'note' }, String(linksIn(node).length)));
    row.style.setProperty('--depth', depth);
    return row;
  }));
  if (focused) $(`[data-folder="${CSS.escape(focused)}"]`, panel)?.focus({ preventScroll: true });
}

function fillNews() {
  const active = settings.newsSources ?? [];
  const focused = document.activeElement?.dataset;
  const own = (feed) => (feed.lang === language() ? 0 : 1); // сначала ленты на языке страницы
  $('#feeds').replaceChildren(...[...FEEDS].sort((a, b) => own(a) - own(b)).map((feed) => h('label', { className: 'check' },
    h('input', { type: 'checkbox', checked: active.includes(feed.id), data: { feed: feed.id } }),
    h('span', { className: 'label' }, feed.name),
    h('span', { className: 'note' }, t(feed.topic)))));
  $('#topics').replaceChildren(...TOPICS.map((topic) => {
    const taste = tasteOf(topic);
    return h('button', {
      type: 'button', className: 'chip', data: { topic, taste }, onclick: () => cycleTaste(topic),
    }, t(topic), taste !== 0 && h('span', { className: 'note' }, t(taste > 0 ? 'moreOften' : 'lessOften')));
  }));
  for (const key of ['feed', 'topic']) {
    if (focused?.[key]) $(`[data-${key}="${focused[key]}"]`, panel)?.focus({ preventScroll: true });
  }
}

form.addEventListener('input', ({ target }) => {
  const { folder } = target.dataset;
  if (folder) return target.checked ? showGroup(folder) : hideGroup(folder);
  const { feed } = target.dataset;
  if (feed) return target.checked ? addSources([feed]).then(fillNews) : removeSource(feed);
  if (!(target.name in settings)) return;
  const value = target.type === 'checkbox' ? target.checked
    : target.type === 'range' ? Number(target.value) : target.value;
  save({ [target.name]: value });
});
form.addEventListener('submit', (event) => event.preventDefault());

$('#photo-pick').addEventListener('click', () => picker.click());
picker.addEventListener('change', () => {
  if (picker.files[0]) setPhoto(picker.files[0]);
  picker.value = '';
});
$('#photo-remove').addEventListener('click', removePhoto);
$('#city-pick').addEventListener('click', chooseCity);
$('#manager').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://bookmarks' }));

const isOpen = () => panel.matches(':popover-open');
const sync = () => { fill(); fillFolders(); fillNews(); fillHidden(); };
panel.addEventListener('beforetoggle', (event) => event.newState === 'open' && sync());
onSettings(() => isOpen() && sync());
onBookmarks(() => isOpen() && sync());
