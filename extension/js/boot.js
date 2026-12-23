// Обычный (не модульный) скрипт в <head>: выполняется до первой отрисовки,
// поэтому тема и состав страницы не «мигают» при открытии вкладки.
(() => {
  const KEY = 'settings';
  const defaults = {
    theme: 'auto',      // auto | light | dark
    tone: 'mist',       // mist | sage | linen | clay | graphite
    photo: null,        // { version, preview }, сам файл лежит в IndexedDB
    dim: 65,            // насколько приглушить фото, %
    scale: 'm',         // s | m | l
    clock: true,
    search: true,
    shelf: true,        // полоса «Мои сайты»
    pins: [],           // [{ id, url, title }] по порядку
    sites: true,        // группа «Часто посещаемые»
    siteCount: 8,
    siteOrder: [],      // порядок посещаемых, ключ — имя сайта
    siteEdits: {},      // { ключ: { url, title } }
    newTab: false,
    folders: null,      // null: папки выбираются автоматически; иначе id групп по порядку
    collapsed: [],      // id свёрнутых групп
    hiddenGroups: [],   // id папок, убранных со страницы целиком
    groupNames: {},     // свои названия групп, которые нельзя переименовать в Chrome
    expanded: [],       // id раскрытых групп и вложенных папок
    hiddenSites: [],    // адреса, убранные из посещаемых
    hiddenLinks: [],    // id закладок и папок, убранных со страницы (в Chrome они остаются)
  };

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch {
      return null;
    }
  }

  function apply(s) {
    const root = document.documentElement;
    root.dataset.theme = s.theme;
    root.dataset.tone = s.tone;
    root.dataset.scale = s.scale;
    for (const part of ['clock', 'search', 'shelf', 'photo']) {
      root.toggleAttribute(`data-${part}`, Boolean(s[part]));
    }
    root.style.setProperty('--dim', `${s.dim}%`);
    root.style.setProperty('--preview', s.photo ? `url("${s.photo.preview}")` : 'none');
  }

  const stored = read();
  const settings = { ...defaults, ...stored };
  apply(settings);
  globalThis.startPage = { KEY, defaults, settings, read, apply, isFresh: !stored };
})();
