// Часто посещаемые сайты: один сайт — одна строка.
// Сначала берём готовый список Chrome (в нём не больше десяти адресов). Если после закреплённых
// и убранных сайтов строк не хватает, добираем из истории за последние три месяца.
import { settings, save } from './settings.js';
import { hostOf, shortName, siteKey, toast } from './ui.js';
import { openEditor } from './editor.js';
import { reorder } from './drag.js';

const PERIOD = 90 * 24 * 60 * 60 * 1000;
const MIN_VISITS = 3;
const isWeb = (url) => /^https?:/.test(url);
let top = null;
let past = null;

function rankHistory(items) {
  const hosts = new Map();
  for (const item of items) {
    if (!isWeb(item.url)) continue;
    const key = siteKey(item.url);
    const host = hosts.get(key) ?? { visits: 0, best: item };
    host.visits += item.visitCount;
    if (item.visitCount > host.best.visitCount) host.best = item;
    hosts.set(key, host);
  }
  return [...hosts.values()]
    .filter((host) => host.visits >= MIN_VISITS)
    .sort((a, b) => b.visits - a.visits)
    .map(({ best }) => {
      const { origin, search } = new URL(best.url);
      // Разовые страницы и поисковые запросы не показываем, ведём на главную сайта.
      const lasting = best.visitCount >= MIN_VISITS && !search;
      return lasting ? { url: best.url, title: best.title } : { url: `${origin}/`, title: '' };
    });
}

function pick() {
  const seen = new Set([...settings.hiddenSites, ...settings.pins.map((pin) => pin.url)].map(siteKey));
  const found = [];
  for (const site of [...top, ...(past ?? [])]) {
    if (found.length === settings.siteCount) break;
    const key = siteKey(site.url);
    if (seen.has(key)) continue;
    seen.add(key);
    found.push({ key, url: site.url, title: shortName(site.title, site.url), ...settings.siteEdits[key] });
  }
  return found;
}

export async function loadVisited() {
  if (!settings.sites) return;
  // Chrome может посчитать частым сайтом и саму эту страницу, нужны только обычные сайты.
  top ??= (await chrome.topSites.get()).filter((site) => isWeb(site.url));
  if (past || pick().length === settings.siteCount) return;
  past = rankHistory(await chrome.history.search({ text: '', startTime: Date.now() - PERIOD, maxResults: 2000 }));
}

export function visitedSites() {
  const place = (site) => {
    const at = settings.siteOrder.indexOf(site.key);
    return at < 0 ? Infinity : at;
  };
  return pick().sort((a, b) => place(a) - place(b) || 0);
}

export function moveSite(key, neighbour, after) {
  save({ siteOrder: reorder(visitedSites().map((site) => site.key), key, neighbour, after) });
}

export function editSite(site) {
  openEditor({
    heading: 'Изменить сайт',
    note: 'Изменится только строка на этой странице.',
    ...site,
    save: ({ url, title }) => save({ siteEdits: { ...settings.siteEdits, [site.key]: { url, title } } }),
  });
}

export const showSite = (url) => save({ hiddenSites: settings.hiddenSites.filter((other) => other !== url) });

export function hideSite(site) {
  // Запоминаем исходный сайт, даже если адрес строки потом изменили.
  const url = siteKey(site.url) === site.key ? site.url : `https://${site.key}/`;
  save({ hiddenSites: [...settings.hiddenSites, url] });
  toast(`«${site.title}» больше не появится в посещаемых`, { label: 'Вернуть', run: () => showSite(url) });
}

export const hiddenSiteName = (url) => settings.siteEdits[siteKey(url)]?.title ?? hostOf(url);
