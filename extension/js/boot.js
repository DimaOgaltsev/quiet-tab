// Обычный (не модульный) скрипт в <head>: выполняется до первой отрисовки,
// поэтому тема и состав страницы не «мигают» при открытии вкладки.
(() => {
  const KEY = 'settings';
  const defaults = {
    lang: 'auto',       // auto | ru | en
    theme: 'auto',      // auto | light | dark
    tone: 'mist',       // mist | sage | linen | clay | graphite
    photo: null,        // { version, preview }, сам файл лежит в IndexedDB
    dim: 65,            // насколько приглушить фото, %
    scale: 'm',         // s | m | l
    clock: true,
    search: true,
    weather: true,      // без города вместо прогноза стоит кнопка «Добавить погоду»
    city: null,         // { name, lat, lon }
    degrees: 'c',       // c | f
    shelf: true,        // полоса «Мои сайты»
    pins: [],           // [{ id, url, title }] по порядку
    sites: true,        // группа «Часто посещаемые»
    news: true,         // группа «Новости»
    newsSources: null,  // id лент; null: новости ещё не включали
    newsTaste: {},      // { тема или лента: вес }, больше нуля — показывать чаще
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

  // До версии 1.3 страница была только на русском: тем, кто уже ею пользуется, язык не меняем.
  const restore = (saved) => ({ ...defaults, ...(saved && { lang: 'ru' }), ...saved });

  function apply(s) {
    const root = document.documentElement;
    root.lang = s.lang !== 'auto' ? s.lang : /^ru\b/.test(chrome.i18n.getUILanguage()) ? 'ru' : 'en';
    root.dataset.theme = s.theme;
    root.dataset.tone = s.tone;
    root.dataset.scale = s.scale;
    for (const part of ['clock', 'weather', 'search', 'shelf', 'photo']) {
      root.toggleAttribute(`data-${part}`, Boolean(s[part]));
    }
    root.style.setProperty('--dim', `${s.dim}%`);
    root.style.setProperty('--preview', s.photo ? `url("${s.photo.preview}")` : 'none');
  }

  const stored = read();
  const settings = restore(stored);
  apply(settings);
  globalThis.startPage = { KEY, settings, read, restore, apply, isFresh: !stored };
})();
