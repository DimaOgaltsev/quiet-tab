// Одно поле: закладки находятся по мере ввода, Enter ищет в поисковике,
// который выбран в настройках Chrome.
import { settings } from './settings.js';
import { t } from './i18n.js';
import { $, h, icon, favicon, hostOf, openUrl } from './ui.js';
import { allLinks, titleOf } from './bookmarks.js';

const LIMIT = 6;
const ZONES = 'com|org|net|io|dev|app|ai|me|info|biz|edu|gov|tv|co|ru|su|рф|by|kz|ua|uz|ge|am|eu|uk|de|fr|it|es|pl|us';
const DOMAIN = new RegExp(`^([\\p{L}\\d-]+\\.)+(${ZONES})(:\\d+)?([/?#]\\S*)?$`, 'iu');

const input = $('#query');
const list = $('#results');
let rows = []; // [{ run }]
let active = 0;

function asUrl(text) {
  if (/^(https?|chrome|file):\/\/\S+$/i.test(text)) return text;
  if (/^localhost(:\d+)?(\/\S*)?$/i.test(text)) return `http://${text}`;
  return DOMAIN.test(text) ? `https://${text}` : null;
}

function rank(node, words) {
  const title = titleOf(node).toLowerCase();
  const address = node.url.toLowerCase();
  if (!words.every((word) => title.includes(word) || address.includes(word))) return 0;
  if (title.startsWith(words[0])) return 4;
  if (title.includes(` ${words[0]}`)) return 3;
  if (title.includes(words[0])) return 2;
  return 1;
}

function findBookmarks(text) {
  const words = text.toLowerCase().split(/\s+/);
  return allLinks()
    .map((node) => ({ node, score: rank(node, words) }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, LIMIT)
    .map((match) => match.node);
}

function setActive(index) {
  active = (index + rows.length) % rows.length;
  [...list.children].forEach((row, i) => row.setAttribute('aria-selected', String(i === active)));
  input.setAttribute('aria-activedescendant', `result-${active}`);
}

function close() {
  rows = [];
  list.hidden = true;
  list.replaceChildren();
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
}

function update() {
  const text = input.value.trim();
  if (!text) return close();

  const url = asUrl(text);
  rows = [
    url
      ? { view: [icon('open'), t('openAddress', text)], run: (newTab) => openUrl(url, newTab) }
      : {
          view: [icon('search'), t('searchFor', text)],
          run: (newTab) => chrome.search.query({ text, disposition: newTab ? 'NEW_TAB' : 'CURRENT_TAB' }),
        },
    ...findBookmarks(text).map((node) => ({
      view: [favicon(node.url, titleOf(node)), titleOf(node), hostOf(node.url)],
      run: (newTab) => openUrl(node.url, newTab),
    })),
  ];
  list.replaceChildren(...rows.map(({ view: [picture, label, note], run }, i) => h('li', {
    id: `result-${i}`, role: 'option',
    onpointermove: () => active !== i && setActive(i),
    onclick: (event) => run(settings.newTab || event.ctrlKey || event.metaKey),
  }, picture, h('span', { className: 'label' }, label), note && h('span', { className: 'note' }, note))));
  list.hidden = false;
  input.setAttribute('aria-expanded', 'true');
  setActive(0);
}

input.addEventListener('input', update);
input.addEventListener('focus', update);
input.addEventListener('blur', close);
list.addEventListener('pointerdown', (event) => event.preventDefault()); // не терять фокус до клика

input.addEventListener('keydown', (event) => {
  if (event.isComposing || rows.length === 0) return;
  if (event.key === 'ArrowDown') setActive(active + 1);
  else if (event.key === 'ArrowUp') setActive(active - 1);
  else if (event.key === 'Enter') rows[active].run(settings.newTab || event.ctrlKey || event.metaKey);
  else if (event.key === 'Escape') { input.value = ''; close(); }
  else return;
  event.preventDefault();
});
