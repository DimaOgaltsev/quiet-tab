// Нижняя часть страницы: посещаемые сайты и папки закладок.
import { settings, save, onSettings } from './settings.js';
import { t, locale } from './i18n.js';
import { $, h, icon, favicon, toast } from './ui.js';
import { dropZone } from './drag.js';
import {
  NEWS, VISITED, addGroup, allFolders, allLinks, editBookmark, groupOrder, groupTitle, hideGroup, hideNode, isFolder,
  loadBookmarks, moveGroup, nodeOf, renameGroup, titleOf, toggleCollapsed, visibleIn,
} from './bookmarks.js';
import { editSite, hideSite, loadVisited, moveSite, visitedSites } from './visited.js';
import { feedOf, smaller } from './feeds.js';
import {
  addSources, defaultSources, findPicture, newsState, onNews, opened, rate, refreshNews, rememberPicture, removeSource,
  topicNames, topStories,
} from './news.js';

const PREVIEW_COUNT = 8;
const NEWS_COUNT = 6;
const box = $('#groups');

// ---------- Строки ----------

const tool = (name, label, title, onclick) => h('button', {
  type: 'button', className: 'quiet', title: label, 'aria-label': t('named', label, title), onclick,
}, icon(name));

function linkRow({ kind, id, url, title, onEdit, onHide, hideLabel }) {
  return h('li', { className: 'link line', data: { drag: kind, id, url, title } },
    h('a', { href: url, target: settings.newTab ? '_blank' : '', title: `${title}\n${url}` },
      favicon(url, title),
      h('span', { className: 'label' }, title)),
    h('span', { className: 'tools' },
      tool('edit', t('edit'), title, onEdit),
      tool('close', hideLabel, title, onHide)));
}

const bookmarkRow = (node) => linkRow({
  kind: 'link', id: node.id, url: node.url, title: titleOf(node),
  onEdit: () => editBookmark(node), onHide: () => hideNode(node), hideLabel: t('removeFromPage'),
});

const siteRow = (site) => linkRow({
  kind: 'site', id: site.key, url: site.url, title: site.title,
  onEdit: () => editSite(site), onHide: () => hideSite(site), hideLabel: t('neverShow'),
});

function toggleExpanded(id) {
  const { expanded } = settings;
  save({ expanded: expanded.includes(id) ? expanded.filter((other) => other !== id) : [...expanded, id] });
}

function subfolder(node, shownIds) {
  const title = titleOf(node);
  const open = settings.expanded.includes(node.id);
  return h('li', { className: 'subfolder' },
    h('div', { className: 'line' },
      h('button', {
        type: 'button', className: 'subfolder-head', 'aria-expanded': String(open),
        data: { toggle: node.id }, onclick: () => toggleExpanded(node.id),
      }, icon('chevron'), h('span', { className: 'label' }, title)),
      h('span', { className: 'tools' }, tool('close', t('removeFromPage'), title, () => hideNode(node)))),
    open && h('ul', {}, ...bookmarkRows(node, shownIds)));
}

const bookmarkRows = (folder, shownIds) => visibleIn(folder, shownIds)
  .map((node) => (isFolder(node) ? subfolder(node, shownIds) : bookmarkRow(node)));

// ---------- Группы ----------

function group({ id, items, limit = Infinity, empty, action }) {
  const title = groupTitle(id);
  const folded = settings.collapsed.includes(id);
  const head = h('header', { className: 'group-head', draggable: true, data: { drag: 'group', id } },
    h('h2', {}, h('button', {
      type: 'button', className: 'fold', 'aria-expanded': String(!folded), data: { toggle: `fold:${id}` },
      title: t(folded ? 'unfoldGroup' : 'foldGroup'), onclick: () => toggleCollapsed(id),
    }, h('span', { className: 'label' }, title), folded && h('span', { className: 'note' }, String(items.length)), icon('chevron'))),
    h('span', { className: 'group-tools' },
      tool('edit', t('renameGroup'), title, () => renameGroup(id)),
      tool('close', t('removeGroup'), title, () => hideGroup(id))),
    action);
  const section = h('section', { className: 'group', data: { id }, 'aria-label': title }, head);
  if (folded) {
    section.classList.add('is-folded');
    return section;
  }

  const extra = items.length - limit;
  const open = settings.expanded.includes(id);
  // Ради одной строки кнопку «Ещё» не заводим: она занимает столько же места.
  section.append(h('ul', {}, ...(open || extra <= 1 ? items : items.slice(0, limit))));
  if (items.length === 0) section.append(...empty);
  if (extra > 1) {
    section.append(h('button', {
      type: 'button', className: 'more', 'aria-expanded': String(open),
      data: { toggle: id }, onclick: () => toggleExpanded(id),
    }, open ? t('less') : t('more', extra)));
  }
  return section;
}

const hint = (text) => h('p', { className: 'hint' }, text);

const visitedGroup = () => group({
  id: VISITED,
  items: visitedSites().map(siteRow),
  empty: [hint(t('mostVisitedEmpty'))],
});

const bookmarkGroup = (folder, shownIds) => group({
  id: folder.id,
  items: bookmarkRows(folder, shownIds),
  limit: PREVIEW_COUNT,
  empty: [hint(t(linksHidden(folder) ? 'groupAllHidden' : 'groupEmpty'))],
  action: folder.unmodifiable ? null : tool('plus', t('addToGroup'), titleOf(folder), () => editBookmark(null, folder.id)),
});

const linksHidden = (folder) => folder.children.some((node) => settings.hiddenLinks.includes(node.id));

// ---------- Новости ----------

function timeAgo(time) {
  const minutes = Math.max(1, Math.round((Date.now() - time) / 60_000));
  const [amount, unit] = minutes < 60 ? [minutes, 'minute'] : minutes < 60 * 24 ? [Math.round(minutes / 60), 'hour'] : [Math.round(minutes / 60 / 24), 'day'];
  return new Intl.RelativeTimeFormat(locale(), { style: 'short', numeric: 'auto' }).format(-amount, unit);
}

const paint = (box, src) => new Promise((resolve) => {
  const img = h('img', {
    alt: '', draggable: false, loading: 'lazy', referrerPolicy: 'no-referrer', src,
    onload: () => { box.classList.add('is-loaded'); resolve(true); },
    onerror: () => { img.remove(); resolve(false); },
  });
  box.append(img);
});

// Карточка появляется сразу, картинка подгружается потом: из ленты, а если там нет или не открылась,
// то со страницы статьи. Нет и там — остаётся значок темы.
async function illustrate(card, story) {
  const box = $('.story-picture', card);
  if (story.checked) return story.image && paint(box, story.image);
  for (const find of [() => story.image, () => findPicture(story)]) {
    const url = await find();
    if (!url) continue;
    for (const version of new Set([smaller(url), url])) {
      if (await paint(box, version)) return rememberPicture(story, version);
    }
  }
}

function storyCard(story) {
  const { name } = feedOf(story.source);
  const topics = topicNames(story);
  const button = (picture, label, onclick) => h('button', { type: 'button', className: 'quiet', title: label, 'aria-label': label, onclick }, icon(picture));
  return h('li', { className: 'story' },
    h('a', {
      href: story.url, target: settings.newTab ? '_blank' : '', title: story.title,
      onclick: () => opened(story), onauxclick: () => opened(story),
    },
    h('span', { className: 'story-head' },
      h('span', { className: 'story-picture' }, icon(`topic-${story.topics[0]}`)),
      h('span', { className: 'story-title' }, story.title)),
    story.text && h('span', { className: 'story-text' }, story.text)),
    h('footer', {},
      h('span', { className: 'note label' }, `${name} · ${timeAgo(story.time)}`),
      h('span', { className: 'story-tools' },
        button('like', t('moreLike', topics), () => rate(story, true)),
        button('dislike', t('lessLike', topics), () => rate(story, false)),
        button('close', t('removeSource', name), () => removeSource(story.source)))));
}

function openNewsSettings() {
  $('#panel').showPopover();
  $('#news-section').scrollIntoView();
}

function newsGroup() {
  const state = newsState();
  const button = (label, onclick) => h('button', { type: 'button', className: 'button', onclick }, label);
  const empty = {
    off: () => [hint(t('newsIntro')), button(t('enableNews'), () => addSources(defaultSources()))],
    none: () => [hint(t('noSources')), button(t('chooseSources'), openNewsSettings)],
    loading: () => [hint(t('newsLoading'))],
    failed: () => [hint(t('newsFailed')), button(t('retry'), () => addSources(settings.newsSources))],
  }[state];
  const stories = state === 'ready' ? topStories(NEWS_COUNT * 2) : [];
  const cards = stories.map(storyCard);
  const section = group({
    id: NEWS,
    items: cards,
    limit: NEWS_COUNT,
    empty: empty?.(),
    action: state === 'off' ? null : tool('tune', t('tuneNews'), groupTitle(NEWS), openNewsSettings),
  });
  section.classList.add('is-wide');
  stories.forEach((story, i) => { if (section.contains(cards[i])) illustrate(cards[i], story); });
  return section;
}

// Свежие новости подставляются на место прежних, если их сейчас не читают.
onNews(() => {
  const old = box.querySelector(`[data-id="${NEWS}"]`);
  if (!old || old.matches(':hover, :focus-within') && old.querySelector('.story')) return;
  const section = newsGroup();
  old.replaceWith(section);
  pack([section]);
  sizes.observe(section);
});

function emptyState() {
  const none = allLinks().length === 0;
  return h('div', { className: 'empty' },
    h('p', {}, t(none ? 'noBookmarks' : 'noFolders')),
    none
      ? h('button', { type: 'button', className: 'button', onclick: () => editBookmark(null, allFolders()[0]?.node.id) }, t('addBookmark'))
      : h('button', { type: 'button', className: 'button', onclick: () => $('#panel').showPopover() }, t('chooseFolders')));
}

// Группы разной высоты стоят плотно, без пустот под короткими: сетка состоит из строк в один пиксель,
// и каждая группа занимает их столько, какова её высота.
function pack(nodes) {
  const gap = parseFloat(getComputedStyle(box).getPropertyValue('--gap')) * parseFloat(getComputedStyle(document.documentElement).fontSize);
  const heights = nodes.map((node) => node.offsetHeight);
  nodes.forEach((node, i) => { node.style.gridRowEnd = `span ${Math.ceil(heights[i] + gap)}`; });
}
const sizes = new ResizeObserver((entries) => pack(entries.map((entry) => entry.target)));

async function render() {
  await loadVisited();
  const ids = groupOrder();
  const shown = new Set(ids);
  const special = { [VISITED]: visitedGroup, [NEWS]: newsGroup };
  const nodes = ids.map((id) => special[id]?.() ?? bookmarkGroup(nodeOf(id), shown));
  const last = [h('button', { type: 'button', className: 'text-button', id: 'group-add', onclick: addGroup }, icon('plus'), t('addGroup'))];
  if (ids.every((id) => special[id])) last.unshift(emptyState());
  nodes.splice(ids.at(-1) === NEWS ? -1 : nodes.length, 0, ...last); // новости во всю ширину остаются в самом низу

  const focused = box.contains(document.activeElement) && document.activeElement.dataset.toggle;
  sizes.disconnect();
  box.replaceChildren(...nodes);
  pack(nodes);
  for (const node of nodes) sizes.observe(node);
  if (focused) box.querySelector(`[data-toggle="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
}

// ---------- Перетаскивание ----------

dropZone(box, {
  locate(event, source) {
    const over = event.target.closest('.group');
    if (!over) return null;
    const { id } = over.dataset;
    if (source.kind === 'group') {
      const rect = over.getBoundingClientRect();
      const after = over.classList.contains('is-wide')
        ? event.clientY > rect.top + rect.height / 2 : event.clientX > rect.left + rect.width / 2;
      return source.id === id ? null : { node: over, after };
    }
    if (id === NEWS) return null;
    // В посещаемых меняется только порядок, в папку можно бросить закладку или посещаемый сайт.
    const allowed = id === VISITED ? source.kind === 'site' : source.kind !== 'pin';
    if (!allowed) return null;
    const row = event.target.closest('.link');
    if (!row) return id === VISITED ? null : { node: over, after: null };
    if (row.dataset.id === source.id) return null;
    const rect = row.getBoundingClientRect();
    return { node: row, after: event.clientY > rect.top + rect.height / 2 };
  },
  async drop(source, { node, after }) {
    const { id } = node.dataset;
    if (source.kind === 'group') return moveGroup(source.id, id, after);
    if (node.dataset.drag === 'site') return moveSite(source.id, id, after);

    const target = nodeOf(id);
    if (!target) return;
    const place = isFolder(target)
      ? { parentId: target.id }
      : { parentId: target.parentId, index: target.index + (after ? 1 : 0) };
    try {
      if (source.kind === 'link') await chrome.bookmarks.move(source.id, place);
      else await chrome.bookmarks.create({ ...place, title: source.title, url: source.url });
    } catch {
      toast(t('folderLocked'));
    }
  },
});

// ---------- Обновления ----------

const listeners = new Set();
export function onBookmarks(listener) {
  listeners.add(listener);
}

let queued;
function refresh() {
  clearTimeout(queued);
  queued = setTimeout(async () => {
    await loadBookmarks();
    await render();
    for (const listener of listeners) listener();
  }, 30);
}
for (const name of ['onCreated', 'onRemoved', 'onChanged', 'onMoved', 'onChildrenReordered', 'onImportEnded']) {
  chrome.bookmarks[name].addListener(refresh);
}

const lookOf = (s) => JSON.stringify([
  s.lang, s.folders, s.collapsed, s.hiddenGroups, s.groupNames, s.expanded, s.newTab, s.hiddenLinks, s.pins, s.sites, s.siteCount, s.siteOrder, s.siteEdits, s.hiddenSites, s.news, s.newsSources, s.newsTaste,
]);
let look = lookOf(settings);
onSettings(() => {
  if (look === (look = lookOf(settings))) return;
  render();
  refreshNews();
});

await loadBookmarks();
await render();
refreshNews();
document.addEventListener('visibilitychange', () => document.hidden || refreshNews());
