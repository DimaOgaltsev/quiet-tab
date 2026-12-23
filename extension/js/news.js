// Новости: загрузка лент, краткая суть и подбор под предпочтения. Всё считается в браузере, никуда не отправляется.
import { settings, save } from './settings.js';
import { t, language } from './i18n.js';
import { toast } from './ui.js';
import { load, loadUntil } from './net.js';
import { FEEDS, feedOf, topicsOf } from './feeds.js';

const KEY = 'news';
// Новости, сохранённые другой версией, загружаем заново: у неё могли быть другие разрешения и разбор лент.
const { version: VERSION, content_security_policy: POLICY } = chrome.runtime.getManifest();
const MINUTE = 60_000;
const PER_FEED = 40;
const GIST = 220; // знаков в кратком изложении
const listeners = new Set();
const loading = new Set();

export const onNews = (listener) => listeners.add(listener);
const announce = () => { for (const listener of listeners) listener(); };

// { id ленты: { version, next: когда обновить, failed, stories: [{ url, title, text, time, topics, image, checked }] } }
// checked: картинку уже искали, image — рабочий адрес или '', если её нет. До этого image — адрес из ленты.
function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

const sources = () => (settings.newsSources ?? []).filter(feedOf);

// ---------- Разбор ленты ----------

// В заголовках и описаниях лент бывает разметка. Берём из неё только текст.
function plain(markup) {
  const { body } = new DOMParser().parseFromString(markup.replaceAll('<', ' <'), 'text/html');
  for (const node of body.querySelectorAll('script, style, figure')) node.remove();
  return body.textContent.replace(/\s+/g, ' ').replace(/ ([.,;:!?»”)])/g, '$1').replace(/([«“(]) /g, '$1').trim();
}

const NOISE = [
  /\s*(Читать (далее|дальше|полностью)|Read more|Continue reading|Read the full story)[\s\S]*$/,
  /\s*The post [\s\S]* appeared first on [\s\S]*$/,
  /\s*Источник(и)? (изображени[яй]|фото)\s*:[\s\S]*$/i,
];

// Суть: первые целые предложения описания, пока помещаются.
export function gist(description, title) {
  let text = NOISE.reduce((rest, noise) => rest.replace(noise, ''), description);
  if (text.startsWith(title)) text = text.slice(title.length).replace(/^[\s.:–—-]+/, '');
  let result = '';
  for (const { segment } of new Intl.Segmenter(language(), { granularity: 'sentence' }).segment(text)) {
    if ((result + segment).trimEnd().length > GIST) break;
    result += segment;
  }
  if (result || !text) return result.trim();
  return `${text.slice(0, GIST).replace(/[\s,;:–—-]+\S*$/, '')}…`;
}

// Картинки берём только с адресов, разрешённых в manifest.json: остальные браузер не пустит.
const allowed = POLICY.extension_pages
  .match(/img-src ([^;]*)/)[1].split(' ').filter((start) => start.startsWith('https:'))
  .map((start) => start.replace(/\/?$/, '/'));
const isPicture = (url) => allowed.some((start) => url?.startsWith(start)) && !/\.(mp4|webm|mp3)\b/i.test(url);

function pictureIn(item, markup) {
  const attached = ['media:thumbnail', 'media:content', 'enclosure']
    .flatMap((name) => [...item.getElementsByTagName(name)].map((node) => node.getAttribute('url')));
  return attached.find(isPicture)
    ?? [...new DOMParser().parseFromString(markup, 'text/html').images].map((img) => img.getAttribute('src')).find(isPicture);
}

function parse(xml, feed) {
  const page = new DOMParser().parseFromString(xml, 'text/xml');
  const stories = [];
  for (const item of [...page.querySelectorAll('item, entry')].slice(0, PER_FEED)) {
    const field = (...names) => names.map((name) => item.getElementsByTagName(name)[0]?.textContent.trim()).find(Boolean) ?? '';
    const url = item.querySelector('link[rel="alternate"][href], link[href]')?.getAttribute('href') ?? field('link', 'guid');
    const time = Date.parse(field('pubDate', 'published', 'updated', 'dc:date'));
    const title = plain(field('title'));
    if (!title || !time || !/^https?:\/\//.test(url)) continue;
    const text = gist(plain(field('description', 'summary', 'content', 'content:encoded')), title);
    const labels = [...item.getElementsByTagName('category')].map((node) => node.getAttribute('term') ?? node.textContent).join(' ');
    const image = pictureIn(item, `${field('description', 'summary')} ${field('content:encoded', 'content')}`);
    stories.push({ url, title, text, time, topics: topicsOf(`${title} ${title} ${text} ${labels}`, feed), ...(image && { image }) });
  }
  if (stories.length === 0) throw new Error(`empty feed: ${feed.url}`);
  return stories;
}

// ---------- Загрузка ----------

async function refreshFeed(id) {
  loading.add(id);
  let result;
  try {
    const feed = feedOf(id);
    const stories = parse(await (await load(feed.url)).text(), feed);
    const old = read()[id];
    const known = new Map(old?.version === VERSION ? old.stories.map((story) => [story.url, story]) : []);
    result = {
      next: Date.now() + 30 * MINUTE,
      stories: stories.map((story) => {
        const { image, checked } = known.get(story.url) ?? {};
        return checked ? { ...story, image, checked } : story;
      }),
    };
  } catch {
    result = { next: Date.now() + 2 * MINUTE, failed: true, stories: read()[id]?.stories ?? [] };
  }
  loading.delete(id);
  localStorage.setItem(KEY, JSON.stringify({ ...read(), [id]: { version: VERSION, ...result } }));
}

export async function refreshNews() {
  if (!settings.news) return;
  const saved = read();
  const stale = sources().filter((id) => !loading.has(id) && !(saved[id]?.version === VERSION && saved[id].next > Date.now()));
  if (stale.length === 0) return;
  await Promise.all(stale.map(refreshFeed));
  announce();
}

// ---------- Картинки ----------

export function rememberPicture({ source, url }, image) {
  const saved = read();
  const story = saved[source]?.stories.find((other) => other.url === url);
  if (!story) return;
  Object.assign(story, { image, checked: true });
  localStorage.setItem(KEY, JSON.stringify(saved));
}

const MARK = /<meta[^>]+og:image["'][^>]*>/i;
const searches = new Map();

async function search(story) {
  try {
    const { origin } = new URL(story.url);
    if (!await chrome.permissions.contains({ origins: [`${origin}/*`] })) return '';
    const page = new DOMParser().parseFromString(await loadUntil(story.url, MARK), 'text/html');
    const url = page.querySelector('meta[property="og:image"], meta[name="og:image"]')?.content;
    if (isPicture(url)) return url;
    rememberPicture(story, '');
  } catch { /* нет связи: попробуем в следующей вкладке */ }
  return '';
}

// Картинка, которую издание указало на странице статьи.
export function findPicture(story) {
  if (!searches.has(story.url)) searches.set(story.url, search(story));
  return searches.get(story.url);
}

// off: ещё не включали, none: убраны все источники, loading, failed, ready
export function newsState() {
  if (!settings.newsSources) return 'off';
  if (sources().length === 0) return 'none';
  const saved = read();
  if (sources().some((id) => saved[id]?.stories.length)) return 'ready';
  return sources().every((id) => saved[id]?.failed) ? 'failed' : 'loading';
}

// ---------- Подбор ----------

const wordsOf = (title) => new Set(title.toLowerCase().match(/[\p{L}\d]{4,}/gu));

function isRepeat(story, chosen) {
  const words = wordsOf(story.title);
  return chosen.some((other) => {
    if (other.url === story.url) return true;
    const common = [...wordsOf(other.title)].filter((word) => words.has(word)).length;
    return common > 2 && common / words.size > 0.6;
  });
}

// Свежие и интересные идут первыми. Каждая следующая новость из той же ленты или на ту же тему
// немного теряет в весе, чтобы любимая тема преобладала, но не вытесняла всё остальное.
export function topStories(count) {
  const saved = read();
  const taste = (key) => settings.newsTaste[key] ?? 0;
  const pool = sources().flatMap((id) => (saved[id]?.stories ?? []).map((story) => {
    const hours = Math.max(0, Date.now() - story.time) / (60 * MINUTE);
    const liking = Math.max(...story.topics.map(taste)) + Math.min(0, ...story.topics.map(taste)) + taste(id);
    return { ...story, source: id, score: 2 ** (liking - hours / 12) * (story.text ? 1 : 0.4) };
  }));
  const chosen = [];
  while (chosen.length < count && pool.length) {
    const worth = (story) => chosen.reduce((score, other) => score
      * (other.source === story.source ? 0.65 : 1)
      * (other.topics[0] === story.topics[0] ? 0.85 : 1), story.score);
    const best = pool.reduce((a, b) => (worth(b) > worth(a) ? b : a));
    pool.splice(pool.indexOf(best), 1);
    if (!isRepeat(best, chosen)) chosen.push(best);
  }
  return chosen;
}

// ---------- Предпочтения ----------

const LIMIT = 3;

function teach(keys, step, max = LIMIT) {
  const newsTaste = { ...settings.newsTaste };
  for (const key of keys) {
    const now = newsTaste[key] ?? 0;
    newsTaste[key] = step > 0 ? Math.max(now, Math.min(max, now + step)) : Math.max(-LIMIT, now + step);
  }
  save({ newsTaste });
}

export const topicNames = (story) => story.topics.map((topic) => t(topic)).join(', ');

export function rate(story, liked) {
  const { newsTaste } = settings;
  teach(story.topics, liked ? 1 : -1);
  toast(t(liked ? 'moreLater' : 'lessLater', topicNames(story)), { label: t('cancel'), run: () => save({ newsTaste }) });
}

// Открытая новость говорит об интересе слабее оценки и сама по себе выше единицы вес не поднимает.
export const opened = (story) => teach(story.topics, 0.2, 1);

export const tasteOf = (topic) => Math.sign(Math.trunc(settings.newsTaste[topic] ?? 0));

// Щелчок по теме в настройках: чаще → реже → как обычно.
export function cycleTaste(topic) {
  const next = { 0: 2, 1: -2, '-1': 0 }[tasteOf(topic)];
  save({ newsTaste: { ...settings.newsTaste, [topic]: next } });
}

// ---------- Источники ----------

const originsOf = (id) => [feedOf(id).url, feedOf(id).site].filter(Boolean).map((url) => `${new URL(url).origin}/*`);

export const defaultSources = () => FEEDS.filter((feed) => feed.on && feed.lang === language()).map((feed) => feed.id);

// Вызывать прямо из обработчика щелчка: иначе Chrome не покажет запрос разрешения.
export async function addSources(ids) {
  const allowed = await chrome.permissions.request({ origins: [...new Set(ids.flatMap(originsOf))] });
  if (!allowed) return toast(t('newsDenied'));
  const saved = read();
  for (const id of ids) if (saved[id]?.failed) delete saved[id]; // повторить сразу, не дожидаясь срока
  localStorage.setItem(KEY, JSON.stringify(saved));
  save({ news: true, newsSources: [...new Set([...sources(), ...ids])] });
  refreshNews();
}

export function removeSource(id) {
  const left = sources().filter((other) => other !== id);
  save({ newsSources: left });
  const needed = left.flatMap(originsOf);
  const origins = originsOf(id).filter((origin) => !needed.includes(origin));
  if (origins.length) chrome.permissions.remove({ origins });
  toast(t('sourceRemoved', feedOf(id).name), { label: t('restore'), run: () => addSources([id]) });
}
