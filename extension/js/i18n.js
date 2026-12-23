// Все надписи страницы на двух языках. Текущий язык стоит в <html lang>, его выставляет boot.js.
// Подключён с blocking="render": первая отрисовка ждёт перевода, и надписи не мигают.
import { settings, onSettings } from './settings.js';

const LANGUAGES = ['ru', 'en'];
const TEXT = {
  pageTitle: ['Новая вкладка', 'New tab'],
  named: [(action, title) => `${action}: «${title}»`, (action, title) => `${action}: “${title}”`],

  // Общие действия
  add: ['Добавить', 'Add'],
  edit: ['Изменить', 'Edit'],
  remove: ['Убрать', 'Remove'],
  restore: ['Вернуть', 'Restore'],
  show: ['Показать', 'Show'],
  save: ['Сохранить', 'Save'],
  cancel: ['Отмена', 'Cancel'],
  close: ['Закрыть', 'Close'],
  create: ['Создать', 'Create'],
  removeFromPage: ['Убрать со страницы', 'Remove from the page'],

  // Поиск
  searchHint: ['Поиск в интернете и закладках', 'Search the web and bookmarks'],
  suggestions: ['Варианты', 'Suggestions'],
  openAddress: [(text) => `Открыть ${text}`, (text) => `Open ${text}`],
  searchFor: [(text) => `Искать «${text}»`, (text) => `Search for “${text}”`],
  cannotOpen: [
    'Chrome не разрешает открыть этот адрес отсюда. Скопируйте его в адресную строку.',
    'Chrome does not allow opening this address from here. Copy it to the address bar.',
  ],

  // Погода
  weather: ['Погода', 'Weather'],
  addWeather: ['Добавить погоду', 'Add weather'],
  city: ['Город', 'City'],
  cityTitle: ['Город для погоды', 'City for the weather'],
  cityNote: [
    'Прогноз даёт Open-Meteo. Сервис получит название из поиска и координаты города. Ваше местоположение страница не определяет.',
    'The forecast comes from Open-Meteo. The service receives the name you search for and the coordinates of the city. The page does not detect your location.',
  ],
  cityNotFound: ['Такого города не нашлось. Проверьте название.', 'No such city was found. Check the spelling.'],
  cityFailed: ['Поиск не ответил. Проверьте интернет и попробуйте ещё раз.', 'The search did not respond. Check your connection and try again.'],
  changeCity: ['Сменить город', 'Change city'],
  find: ['Найти', 'Find'],
  choose: ['Выбрать', 'Choose'],
  degrees: ['Градусы', 'Degrees'],
  today: ['сегодня', 'Today'],
  weatherFailed: ['прогноз не загрузился', 'the forecast did not load'],
  dayForecast: [(sky, min, max) => `${sky}, от ${min} до ${max}`, (sky, min, max) => `${sky}, ${min} to ${max}`],
  clear: ['Ясно', 'Clear'],
  partly: ['Переменная облачность', 'Partly cloudy'],
  overcast: ['Пасмурно', 'Overcast'],
  fog: ['Туман', 'Fog'],
  rain: ['Дождь', 'Rain'],
  snow: ['Снег', 'Snow'],
  storm: ['Гроза', 'Thunderstorm'],

  // Новости
  news: ['Новости', 'News'],
  newsIntro: [
    'Короткие новости на темы, которые вам интересны. Chrome спросит разрешение читать ленты изданий.',
    'Short news on the topics you care about. Chrome will ask for permission to read the feeds.',
  ],
  enableNews: ['Включить новости', 'Turn on news'],
  newsDenied: ['Без разрешения Chrome новости не загрузить.', 'News cannot load without permission from Chrome.'],
  newsLoading: ['Загружаю новости…', 'Loading news…'],
  newsFailed: ['Новости не загрузились. Проверьте интернет.', 'News did not load. Check your connection.'],
  retry: ['Повторить', 'Try again'],
  noSources: ['Источников не осталось. Выберите хотя бы один в настройках.', 'No sources left. Choose at least one in the settings.'],
  chooseSources: ['Выбрать источники', 'Choose sources'],
  tuneNews: ['Настроить новости', 'News settings'],
  moreLike: [(topics) => `Больше такого: ${topics}`, (topics) => `More like this: ${topics}`],
  lessLike: [(topics) => `Меньше такого: ${topics}`, (topics) => `Less like this: ${topics}`],
  moreLater: [(topics) => `Таких новостей будет больше: ${topics}`, (topics) => `You will see more of this: ${topics}`],
  lessLater: [(topics) => `Таких новостей будет меньше: ${topics}`, (topics) => `You will see less of this: ${topics}`],
  removeSource: [(name) => `Убрать источник «${name}»`, (name) => `Remove the source “${name}”`],
  sourceRemoved: [(name) => `Новостей от «${name}» больше не будет`, (name) => `No more news from “${name}”`],
  sources: ['Источники', 'Sources'],
  topics: ['Темы', 'Topics'],
  topicsNote: [
    'Щелчок по теме: чаще, ещё один: реже, третий: как обычно. Оценки и открытые новости тоже учитываются.',
    'Click a topic to see it more often, again for less often, and once more to reset. Your ratings and the news you open count too.',
  ],
  moreOften: ['чаще', 'more often'],
  lessOften: ['реже', 'less often'],
  ai: ['ИИ', 'AI'],
  tech: ['Технологии', 'Technology'],
  science: ['Наука', 'Science'],
  space: ['Космос', 'Space'],
  health: ['Здоровье', 'Health'],
  business: ['Бизнес', 'Business'],
  world: ['Политика и мир', 'Politics and world'],
  culture: ['Культура', 'Culture'],
  games: ['Игры', 'Games'],
  sport: ['Спорт', 'Sport'],

  // Мои сайты
  mySites: ['Мои сайты', 'My sites'],
  mySitesHint: [
    'Это место для ваших сайтов. Нажмите «Добавить» или перетащите сюда ссылку из списков ниже.',
    'This is the place for your sites. Click “Add” or drag a link here from the lists below.',
  ],
  newSite: ['Новый сайт', 'New site'],
  editSite: ['Изменить сайт', 'Edit site'],
  pinRemoved: [(title) => `«${title}» убран из ваших сайтов`, (title) => `“${title}” removed from your sites`],

  // Часто посещаемые
  mostVisited: ['Часто посещаемые', 'Most visited'],
  mostVisitedEmpty: ['Здесь появятся сайты, которые вы открываете чаще всего.', 'The sites you open most often will appear here.'],
  editSiteNote: ['Изменится только строка на этой странице.', 'Only the row on this page will change.'],
  neverShow: ['Больше не показывать', 'Don’t show again'],
  siteHidden: [
    (title) => `«${title}» больше не появится в посещаемых`,
    (title) => `“${title}” will no longer appear in most visited`,
  ],

  // Закладки
  untitled: ['Без названия', 'Untitled'],
  newBookmark: ['Новая закладка', 'New bookmark'],
  newBookmarkNote: ['Закладка появится и в самом Chrome.', 'The bookmark will be added to Chrome too.'],
  editBookmark: ['Изменить закладку', 'Edit bookmark'],
  editBookmarkNote: ['Закладка изменится и в самом Chrome.', 'The bookmark will change in Chrome too.'],
  addBookmark: ['Добавить закладку', 'Add bookmark'],
  bookmarkHidden: [
    (title) => `«${title}» больше не видно здесь. В закладках Chrome всё осталось.`,
    (title) => `“${title}” is no longer shown here. It is still in your Chrome bookmarks.`,
  ],
  folderLocked: ['Chrome не разрешает менять эту папку.', 'Chrome does not allow changing this folder.'],

  // Группы
  addGroup: ['Добавить группу', 'Add group'],
  newGroup: ['Новая группа', 'New group'],
  newGroupNote: ['В закладках Chrome появится папка с этим названием.', 'A folder with this name will be added to your Chrome bookmarks.'],
  existingGroups: ['Или показать готовую', 'Or show an existing one'],
  groupName: ['Название группы', 'Group name'],
  groupNameHint: ['Например, «Работа»', 'For example, “Work”'],
  groupNameLocal: ['Название изменится только на этой странице.', 'The name will change only on this page.'],
  groupNameChrome: ['Папка переименуется и в самом Chrome.', 'The folder will be renamed in Chrome too.'],
  renameGroup: ['Переименовать группу', 'Rename group'],
  removeGroup: ['Убрать группу со страницы', 'Remove group from the page'],
  addToGroup: ['Добавить закладку в группу', 'Add a bookmark to the group'],
  foldGroup: ['Свернуть. Перетащите, чтобы поменять порядок', 'Collapse. Drag to reorder'],
  unfoldGroup: ['Развернуть. Перетащите, чтобы поменять порядок', 'Expand. Drag to reorder'],
  more: [(count) => `Ещё ${count}`, (count) => `${count} more`],
  less: ['Свернуть', 'Show less'],
  specialRemoved: [
    (title) => `Группа «${title}» убрана со страницы.`,
    (title) => `The “${title}” group is removed from the page.`,
  ],
  groupRemoved: [
    (title) => `Группа «${title}» убрана со страницы. Папка и закладки в Chrome остались.`,
    (title) => `The “${title}” group is removed from the page. The folder and its bookmarks are still in Chrome.`,
  ],
  groupEmpty: ['Пока пусто. Нажмите «+» или перетащите сюда ссылку.', 'Empty for now. Click “+” or drag a link here.'],
  groupAllHidden: ['Все закладки этой папки убраны со страницы.', 'All bookmarks in this folder are removed from the page.'],
  noBookmarks: [
    'Закладок пока нет. Добавьте первую: она появится и здесь, и в самом Chrome.',
    'No bookmarks yet. Add the first one: it will appear both here and in Chrome.',
  ],
  noFolders: [
    'Папок с закладками на странице нет. Добавьте группу или отметьте нужные папки в настройках.',
    'There are no bookmark folders on the page. Add a group or select folders in the settings.',
  ],
  chooseFolders: ['Выбрать папки', 'Choose folders'],

  // Окно правки
  address: ['Адрес', 'Address'],
  name: ['Название', 'Name'],
  folder: ['Папка', 'Folder'],
  nameHint: ['Если не заполнить, будет имя сайта', 'Leave empty to use the site name'],
  badAddress: [
    'Проверьте адрес. Он выглядит так: example.com или https://example.com/page',
    'Check the address. It should look like example.com or https://example.com/page',
  ],
  noGroupName: ['Введите название группы.', 'Enter a group name.'],
  bookmarkNotSaved: [
    'Chrome не сохранил закладку. Попробуйте выбрать другую папку.',
    'Chrome did not save the bookmark. Try choosing another folder.',
  ],
  folderNotSaved: ['Chrome не сохранил папку. Попробуйте ещё раз.', 'Chrome did not save the folder. Try again.'],

  // Настройки
  settings: ['Настройки', 'Settings'],
  auto: ['Авто', 'Auto'],
  appearance: ['Оформление', 'Appearance'],
  theme: ['Тема', 'Theme'],
  light: ['Светлая', 'Light'],
  dark: ['Тёмная', 'Dark'],
  tone: ['Оттенок', 'Tint'],
  mist: ['Туман', 'Mist'],
  sage: ['Шалфей', 'Sage'],
  linen: ['Лён', 'Linen'],
  clay: ['Глина', 'Clay'],
  graphite: ['Графит', 'Graphite'],
  size: ['Размер', 'Size'],
  smaller: ['Мельче', 'Smaller'],
  normal: ['Обычный', 'Normal'],
  larger: ['Крупнее', 'Larger'],
  language: ['Язык', 'Language'],
  photo: ['Фото на фоне', 'Background photo'],
  choosePhoto: ['Выбрать фото', 'Choose photo'],
  replacePhoto: ['Заменить фото', 'Replace photo'],
  dimPhoto: ['Приглушить фото', 'Dim the photo'],
  badPhoto: [
    'Не получилось открыть этот файл. Подойдут JPG, PNG, WebP и AVIF.',
    'Could not open this file. Use JPG, PNG, WebP or AVIF.',
  ],
  onPage: ['На странице', 'On the page'],
  clock: ['Часы и дата', 'Clock and date'],
  search: ['Поиск', 'Search'],
  siteCount: ['Сколько сайтов', 'Number of sites'],
  openInNewTab: ['Открывать ссылки в новой вкладке', 'Open links in a new tab'],
  folders: ['Папки закладок', 'Bookmark folders'],
  foldersNote: ['Отмеченные папки видны на странице отдельными группами.', 'Selected folders appear on the page as separate groups.'],
  bookmarkManager: ['Открыть диспетчер закладок', 'Open bookmark manager'],
  removed: ['Убрано со страницы', 'Removed from the page'],
  removedNote: ['В закладках и истории Chrome всё это осталось.', 'All of this is still in your Chrome bookmarks and history.'],
  kindGroup: ['группа', 'group'],
  kindSite: ['сайт', 'site'],
  kindFolder: ['папка', 'folder'],
  kindBookmark: ['закладка', 'bookmark'],
};

export const language = () => document.documentElement.lang;

// Привычный вид времени и даты зависит от страны: 17:05 или 5:05, 23 December или December 23.
export function locale() {
  const browser = chrome.i18n.getUILanguage();
  if (browser.startsWith(language())) return browser;
  return language() === 'ru' ? 'ru' : 'en-GB';
}

export function t(key, ...values) {
  const text = TEXT[key][LANGUAGES.indexOf(language())];
  return typeof text === 'function' ? text(...values) : text;
}

// В разметке ключи стоят в data-t (текст) и data-t-<атрибут>.
function translatePage() {
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
  for (const name of ['aria-label', 'title', 'placeholder']) {
    for (const node of document.querySelectorAll(`[data-t-${name}]`)) node.setAttribute(name, t(node.getAttribute(`data-t-${name}`)));
  }
}

let shown = settings.lang;
onSettings(() => {
  if (shown !== (shown = settings.lang)) translatePage();
});
translatePage();
