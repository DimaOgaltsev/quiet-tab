// Нижняя часть страницы: посещаемые сайты и папки закладок.
import { settings, save, onSettings } from './settings.js';
import { $, h, icon, favicon, toast } from './ui.js';
import { dropZone, reorder } from './drag.js';
import {
  VISITED, allFolders, allLinks, editBookmark, groupOrder, hideNode, isFolder, loadBookmarks, nodeOf, titleOf, visibleIn,
} from './bookmarks.js';
import { editSite, hideSite, loadVisited, moveSite, visitedSites } from './visited.js';

const PREVIEW_COUNT = 8;
const box = $('#groups');

// ---------- Строки ----------

const tool = (name, label, title, onclick) => h('button', {
  type: 'button', className: 'quiet', title: label, 'aria-label': `${label}: «${title}»`, onclick,
}, icon(name));

function linkRow({ kind, id, url, title, onEdit, onHide, hideLabel }) {
  return h('li', { className: 'link line', data: { drag: kind, id, url, title } },
    h('a', { href: url, target: settings.newTab ? '_blank' : '', title: `${title}\n${url}` },
      favicon(url, title),
      h('span', { className: 'label' }, title)),
    h('span', { className: 'tools' },
      tool('edit', 'Изменить', title, onEdit),
      tool('close', hideLabel, title, onHide)));
}

const bookmarkRow = (node) => linkRow({
  kind: 'link', id: node.id, url: node.url, title: titleOf(node),
  onEdit: () => editBookmark(node), onHide: () => hideNode(node), hideLabel: 'Убрать со страницы',
});

const siteRow = (site) => linkRow({
  kind: 'site', id: site.key, url: site.url, title: site.title,
  onEdit: () => editSite(site), onHide: () => hideSite(site), hideLabel: 'Больше не показывать',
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
      h('span', { className: 'tools' }, tool('close', 'Убрать со страницы', title, () => hideNode(node)))),
    open && h('ul', {}, ...bookmarkRows(node, shownIds)));
}

const bookmarkRows = (folder, shownIds) => visibleIn(folder, shownIds)
  .map((node) => (isFolder(node) ? subfolder(node, shownIds) : bookmarkRow(node)));

// ---------- Группы ----------

function group({ id, title, items, limit = Infinity, emptyText, onAdd }) {
  const extra = items.length - limit;
  const open = settings.expanded.includes(id);
  // Ради одной строки кнопку «Ещё» не заводим: она занимает столько же места.
  const visible = open || extra <= 1 ? items : items.slice(0, limit);
  return h('section', { className: 'group', data: { id }, 'aria-label': title },
    h('header', { className: 'group-head', draggable: true, data: { drag: 'group', id } },
      h('h2', { title: 'Перетащите, чтобы поменять порядок' }, title),
      onAdd && h('button', {
        type: 'button', className: 'quiet', title: 'Добавить закладку',
        'aria-label': `Добавить закладку в «${title}»`, onclick: onAdd,
      }, icon('plus'))),
    h('ul', {}, ...visible),
    items.length === 0 && h('p', { className: 'hint' }, emptyText),
    extra > 1 && h('button', {
      type: 'button', className: 'more', 'aria-expanded': String(open),
      data: { toggle: id }, onclick: () => toggleExpanded(id),
    }, open ? 'Свернуть' : `Ещё ${extra}`));
}

const visitedGroup = () => group({
  id: VISITED,
  title: 'Часто посещаемые',
  items: visitedSites().map(siteRow),
  emptyText: 'Здесь появятся сайты, которые вы открываете чаще всего.',
});

const bookmarkGroup = (folder, shownIds) => group({
  id: folder.id,
  title: titleOf(folder),
  items: bookmarkRows(folder, shownIds),
  limit: PREVIEW_COUNT,
  emptyText: linksHidden(folder) ? 'Все закладки этой папки убраны со страницы.' : 'В этой папке пока нет закладок.',
  onAdd: folder.unmodifiable ? null : () => editBookmark(null, folder.id),
});

const linksHidden = (folder) => folder.children.some((node) => settings.hiddenLinks.includes(node.id));

function emptyState() {
  const none = allLinks().length === 0;
  return h('div', { className: 'empty' },
    h('p', {}, none
      ? 'Закладок пока нет. Добавьте первую: она появится и здесь, и в самом Chrome.'
      : 'Ни одна папка не выбрана. Отметьте в настройках те, что нужны под рукой.'),
    none
      ? h('button', { type: 'button', className: 'button', onclick: () => editBookmark(null, allFolders()[0]?.node.id) }, 'Добавить закладку')
      : h('button', { type: 'button', className: 'button', onclick: () => $('#panel').showPopover() }, 'Выбрать папки'));
}

async function render() {
  await loadVisited();
  const ids = groupOrder();
  const shown = new Set(ids);
  const nodes = ids.map((id) => (id === VISITED ? visitedGroup() : bookmarkGroup(nodeOf(id), shown)));
  if (!ids.some((id) => id !== VISITED)) nodes.push(emptyState());

  const focused = box.contains(document.activeElement) && document.activeElement.dataset.toggle;
  box.replaceChildren(...nodes);
  if (focused) box.querySelector(`[data-toggle="${CSS.escape(focused)}"]`)?.focus();
}

// ---------- Перетаскивание ----------

dropZone(box, {
  locate(event, source) {
    const over = event.target.closest('.group');
    if (!over) return null;
    const { id } = over.dataset;
    if (source.kind === 'group') {
      const rect = over.getBoundingClientRect();
      return source.id === id ? null : { node: over, after: event.clientX > rect.left + rect.width / 2 };
    }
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
    if (source.kind === 'group') return save({ folders: reorder(groupOrder(), source.id, id, after) });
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
      toast('Chrome не разрешает менять эту папку.');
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
  s.folders, s.expanded, s.newTab, s.hiddenLinks, s.pins, s.sites, s.siteCount, s.siteOrder, s.siteEdits, s.hiddenSites,
]);
let look = lookOf(settings);
onSettings(() => {
  if (look !== (look = lookOf(settings))) render();
});

await loadBookmarks();
await render();
