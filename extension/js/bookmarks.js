// Закладки Chrome: чтение, правка, выбор папок. Копий расширение не держит.
// Удалять закладки страница не умеет намеренно: их можно только убрать с глаз.
import { settings, save } from './settings.js';
import { hostOf, toast } from './ui.js';
import { openEditor } from './editor.js';

export const VISITED = 'visited'; // место группы посещаемых среди папок

const byId = new Map();
let roots = [];
let folders = []; // [{ node, depth }] в порядке дерева
let links = [];

export const allFolders = () => folders;
export const allLinks = () => links;
export const nodeOf = (id) => byId.get(id);

export const isFolder = (node) => node.url === undefined;
const isUsable = (node) => !isFolder(node) && !/^(javascript|data):/i.test(node.url);
export const titleOf = (node) => node.title || hostOf(node.url) || node.url || 'Без названия';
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

// Порядок групп на странице вместе с посещаемыми (пока их не двигали, они первые).
export function groupOrder() {
  const ids = shownFolders().map((node) => node.id);
  if (!settings.sites) return ids;
  const saved = (settings.folders ?? []).filter((id) => id === VISITED || ids.includes(id));
  ids.splice(Math.max(saved.indexOf(VISITED), 0), 0, VISITED);
  return ids;
}

export function toggleFolder(id, on) {
  const ids = groupOrder().filter((other) => other !== id);
  save({ folders: on ? [...ids, id] : ids });
}

// Что видно внутри папки: без убранного, без пустых папок и без тех, что стоят отдельной группой.
export function visibleIn(folder, shownIds) {
  return folder.children.filter((node) => !settings.hiddenLinks.includes(node.id)
    && (isFolder(node) ? node.children.length > 0 && !shownIds.has(node.id) : isUsable(node)));
}

// ---------- Правка ----------

export function editBookmark(node, parentId = node?.parentId) {
  openEditor({
    heading: node ? 'Изменить закладку' : 'Новая закладка',
    note: node ? 'Закладка изменится и в самом Chrome.' : 'Закладка появится и в самом Chrome.',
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

export const showNode = (id) => save({ hiddenLinks: settings.hiddenLinks.filter((other) => other !== id) });

export function hideNode(node) {
  save({ hiddenLinks: [...settings.hiddenLinks, node.id] });
  toast(`«${titleOf(node)}» больше не видно здесь. В закладках Chrome всё осталось.`, {
    label: 'Вернуть', run: () => showNode(node.id),
  });
}
