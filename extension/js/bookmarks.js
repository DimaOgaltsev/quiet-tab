// Закладки Chrome: чтение, правка, выбор папок. Копий расширение не держит.
// Удалять закладки страница не умеет намеренно: их можно только убрать с глаз.
import { settings, save } from './settings.js';
import { t } from './i18n.js';
import { h, hostOf, toast } from './ui.js';
import { closeEditor, openEditor } from './editor.js';
import { reorder } from './drag.js';

export const VISITED = 'visited';
export const NEWS = 'news';
// Группы без папки в закладках: каким ключом настроек включаются и как называются.
const SPECIAL = {
  [VISITED]: { setting: 'sites', title: 'mostVisited' },
  [NEWS]: { setting: 'news', title: 'news' },
};
export const removedSpecials = () => Object.keys(SPECIAL).filter((id) => !settings[SPECIAL[id].setting]);

const byId = new Map();
let roots = [];
let folders = []; // [{ node, depth }] в порядке дерева
let links = [];

export const allFolders = () => folders;
export const allLinks = () => links;
export const nodeOf = (id) => byId.get(id);

export const isFolder = (node) => node.url === undefined;
const isUsable = (node) => !isFolder(node) && !/^(javascript|data):/i.test(node.url);
export const titleOf = (node) => node.title || hostOf(node.url) || node.url || t('untitled');
export const linksIn = (folder) => folder.children.filter(isUsable);

export async function loadBookmarks() {
  const [root] = await chrome.bookmarks.getTree();
  byId.clear();
  folders = [];
  links = [];
  roots = root.children;
  const walk = (node, depth) => {
    byId.set(node.id, node);
    if (isFolder(node)) {
      folders.push({ node, depth });
      for (const child of node.children) walk(child, depth + 1);
    } else if (isUsable(node)) {
      links.push(node);
    }
  };
  for (const node of roots) walk(node, 0);
}

// ---------- Какие папки и в каком порядке ----------

// По умолчанию: панель закладок и её папки, а если там пусто, то все корневые папки.
function autoFolders() {
  const bars = roots.filter((node) => node.folderType === 'bookmarks-bar' || node.id === '1');
  const fromBars = bars.flatMap((bar) => [bar, ...bar.children.filter(isFolder)]);
  const filled = (list) => list.filter((node) => linksIn(node).length > 0);
  const chosen = filled(fromBars);
  return chosen.length ? chosen : filled(roots);
}

export function shownFolders() {
  if (!settings.folders) return autoFolders();
  return settings.folders.map((id) => byId.get(id)).filter((node) => node && isFolder(node));
}

// Порядок всех групп. Место посещаемых и новостей помним, даже когда они убраны;
// пока их не двигали, посещаемые идут первыми, а новости последними.
function fullOrder() {
  const ids = shownFolders().map((node) => node.id);
  const order = settings.folders?.filter((id) => id in SPECIAL || ids.includes(id)) ?? ids;
  return [
    ...(order.includes(VISITED) ? [] : [VISITED]),
    ...order,
    ...(order.includes(NEWS) ? [] : [NEWS]),
  ];
}

// Новая группа встаёт в конец, но выше новостей, если они замыкают страницу.
function withLast(id) {
  const order = fullOrder().filter((other) => other !== id);
  order.splice(order.at(-1) === NEWS ? -1 : order.length, 0, id);
  return order;
}

export const groupOrder = () => fullOrder().filter((id) => !removedSpecials().includes(id));

export const moveGroup = (id, neighbour, after) => save({ folders: reorder(fullOrder(), id, neighbour, after) });

// Что видно внутри папки: без убранного, без пустых папок и без тех, что стоят отдельной группой.
export function visibleIn(folder, shownIds) {
  return folder.children.filter((node) => !settings.hiddenLinks.includes(node.id)
    && (isFolder(node)
      ? node.children.length > 0 && !shownIds.has(node.id) && !settings.hiddenGroups.includes(node.id)
      : isUsable(node)));
}

// ---------- Правка ----------

export function editBookmark(node, parentId = node?.parentId) {
  openEditor({
    heading: t(node ? 'editBookmark' : 'newBookmark'),
    note: t(node ? 'editBookmarkNote' : 'newBookmarkNote'),
    title: node?.title,
    url: node?.url,
    parentId,
    folders: folders
      .filter((folder) => !folder.node.unmodifiable)
      .map((folder) => ({ id: folder.node.id, label: '\u2003'.repeat(folder.depth) + titleOf(folder.node) })),
    async save({ title, url, parentId: target }) {
      if (!node) return chrome.bookmarks.create({ parentId: target, title, url });
      await chrome.bookmarks.update(node.id, { title, url });
      if (target !== node.parentId) await chrome.bookmarks.move(node.id, { parentId: target });
    },
  });
}

// ---------- Группы ----------

export const groupTitle = (id) => settings.groupNames[id]
  ?? (SPECIAL[id] ? t(SPECIAL[id].title) : titleOf(byId.get(id)));

export function showGroup(id) {
  if (SPECIAL[id]) return save({ [SPECIAL[id].setting]: true });
  save({
    folders: withLast(id),
    hiddenGroups: settings.hiddenGroups.filter((other) => other !== id),
    hiddenLinks: settings.hiddenLinks.filter((other) => other !== id),
  });
}

export function hideGroup(id) {
  const { folders: order, hiddenGroups, sites, news } = settings;
  const title = groupTitle(id);
  if (SPECIAL[id]) save({ folders: fullOrder(), [SPECIAL[id].setting]: false });
  else save({ folders: fullOrder().filter((other) => other !== id), hiddenGroups: [...hiddenGroups, id] });
  toast(t(SPECIAL[id] ? 'specialRemoved' : 'groupRemoved', title), {
    label: t('restore'), run: () => save({ folders: order, hiddenGroups, sites, news }),
  });
}

export function toggleCollapsed(id) {
  const { collapsed } = settings;
  save({ collapsed: collapsed.includes(id) ? collapsed.filter((other) => other !== id) : [...collapsed, id] });
}

export function renameGroup(id) {
  // Корневые папки Chrome переименовать не даёт, поэтому их название меняется только здесь.
  const local = id in SPECIAL || byId.get(id).unmodifiable || roots.includes(byId.get(id));
  openEditor({
    heading: t('groupName'),
    note: t(local ? 'groupNameLocal' : 'groupNameChrome'),
    title: groupTitle(id),
    askUrl: false,
    save: ({ title }) => (local
      ? save({ groupNames: { ...settings.groupNames, [id]: title } })
      : chrome.bookmarks.update(id, { title })),
  });
}

async function createGroup({ title }) {
  const others = roots.filter((node) => node.folderType === 'other' || node.id === '2');
  const parent = others.find((node) => node.syncing) ?? others[0] ?? roots[0];
  const { id } = await chrome.bookmarks.create({ parentId: parent.id, title });
  save({ folders: withLast(id) });
}

// Группы, которых сейчас нет на странице: сначала убранные, затем остальные непустые папки.
function absentGroups() {
  const shown = new Set(groupOrder());
  const ids = folders.map(({ node }) => node.id).filter((id) => !shown.has(id));
  const removed = ids.filter((id) => settings.hiddenGroups.includes(id));
  const rest = ids.filter((id) => !removed.includes(id) && linksIn(byId.get(id)).length > 0);
  return [...removedSpecials(), ...removed, ...rest];
}

export function addGroup() {
  const absent = absentGroups();
  const row = (id) => h('li', {},
    h('span', { className: 'label', title: groupTitle(id) }, groupTitle(id)),
    !SPECIAL[id] && h('span', { className: 'note' }, String(linksIn(byId.get(id)).length)),
    h('button', {
      type: 'button', className: 'button', 'aria-label': t('named', t('show'), groupTitle(id)),
      onclick: () => { closeEditor(); showGroup(id); },
    }, t('show')));
  openEditor({
    heading: t('newGroup'),
    note: t('newGroupNote'),
    askUrl: false,
    action: t('create'),
    more: absent.length ? [h('h3', {}, t('existingGroups')), h('ul', { className: 'pick-list' }, ...absent.map(row))] : [],
    save: createGroup,
  });
}

// ---------- Убрать и вернуть закладку ----------

export const showNode = (id) => save({ hiddenLinks: settings.hiddenLinks.filter((other) => other !== id) });

export function hideNode(node) {
  save({ hiddenLinks: [...settings.hiddenLinks, node.id] });
  toast(t('bookmarkHidden', titleOf(node)), {
    label: t('restore'), run: () => showNode(node.id),
  });
}
