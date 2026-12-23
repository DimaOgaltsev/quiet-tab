// Ленты новостей. on: включается сразу, остальные ждут в настройках (в том числе всё политическое).
// site: адрес статей, если он другой, чем у ленты, а картинки приходится искать на их страницах.
// Адрес новой ленты нужно добавить и в manifest.json: в optional_host_permissions и connect-src (site тоже),
// а адрес её картинок в img-src.
export const FEEDS = [
  { id: 'neurohive', lang: 'ru', name: 'Neurohive', topic: 'ai', on: true, url: 'https://neurohive.io/ru/feed/' },
  { id: '3dnews', lang: 'ru', name: '3DNews', topic: 'tech', on: true, url: 'https://3dnews.ru/news/rss/' },
  { id: 'naked-science', lang: 'ru', name: 'Naked Science', topic: 'science', on: true, url: 'https://naked-science.ru/feed' },
  { id: 'inc', lang: 'ru', name: 'Инк', topic: 'business', on: true, url: 'https://incrussia.ru/feed/all/' },
  { id: 'vc', lang: 'ru', name: 'vc.ru', topic: 'business', on: true, url: 'https://vc.ru/rss' },
  { id: 'dtf', lang: 'ru', name: 'DTF', topic: 'games', url: 'https://dtf.ru/rss' },
  { id: 'kinonews', lang: 'ru', name: 'KinoNews', topic: 'culture', url: 'https://www.kinonews.ru/rss/' },
  { id: 'sports-ru', lang: 'ru', name: 'Sports.ru', topic: 'sport', url: 'https://www.sports.ru/rss/all_news.xml' },
  { id: 'bbc-ru', lang: 'ru', name: 'Би-би-си', topic: 'world', url: 'https://feeds.bbci.co.uk/russian/rss.xml' },
  { id: 'rbc', lang: 'ru', name: 'РБК', topic: 'world', site: 'https://www.rbc.ru', url: 'https://rssexport.rbc.ru/rbcnews/news/30/full.rss' },
  { id: 'techcrunch-ai', lang: 'en', name: 'TechCrunch: AI', topic: 'ai', on: true, url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { id: 'verge', lang: 'en', name: 'The Verge', topic: 'tech', on: true, url: 'https://www.theverge.com/rss/index.xml' },
  { id: 'ars', lang: 'en', name: 'Ars Technica', topic: 'tech', on: true, url: 'https://feeds.arstechnica.com/arstechnica/index' },
  { id: 'sciencedaily', lang: 'en', name: 'ScienceDaily', topic: 'science', on: true, url: 'https://www.sciencedaily.com/rss/top.xml' },
  { id: 'bbc-business', lang: 'en', name: 'BBC Business', topic: 'business', on: true, url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
  { id: 'nasa', lang: 'en', name: 'NASA', topic: 'space', site: 'https://science.nasa.gov', url: 'https://www.nasa.gov/feed/' },
  { id: 'bbc-sport', lang: 'en', name: 'BBC Sport', topic: 'sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
  { id: 'bbc-world', lang: 'en', name: 'BBC World', topic: 'world', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
];

export const feedOf = (id) => FEEDS.find((feed) => feed.id === id);

// Уменьшенные копии картинок с сайтов изданий: оригинал бывает и на 8 МБ.
const SMALL = [
  [/^(https:\/\/leonardo\.osnova\.io\/[^/]+\/).*/, '$1-/preview/240x/'],
  [/^(https:\/\/(?:cdn\.)?3dnews\.ru\/.*\/)((?!sm\.)[^/?]+)\.(\w+)(?:\?.*)?$/, '$1sm.$2.800.$3'],
  [/^(https:\/\/naked-science\.ru\/.*)(\.\w+)$/, '$1-150x150$2'],
  [/^(https:\/\/s0\.rbk\.ru\/v6_top_pics)(\/media\/.*)/, '$1/resized/300xH$2'],
  [/^(https:\/\/(?:platform\.theverge\.com|techcrunch\.com|www\.nasa\.gov)\/[^?]*).*/, '$1?w=240'],
];

export function smaller(url) {
  const [pattern, small] = SMALL.find(([start]) => start.test(url)) ?? [];
  return pattern ? url.replace(pattern, small) : url;
}

// ---------- Темы ----------

// Начала слов через пробел; «!» в конце означает слово целиком, «_» заменяет пробел.
const WORDS = {
  ai: 'ии! ai! нейросет нейронн_сет искусственн_интеллект машинн_обучен языков_модел gpt chatgpt llm llms openai anthropic claude gemini deepseek midjourney copilot чат-бот чатбот chatbot neural_network artificial_intelligence machine_learning language_model',
  space: 'космо космич орбит спутник ракет марс! марса марсе луна! луны! лунн астроном астероид галактик телескоп nasa spacex роскосмос space! orbit rocket astronaut asteroid galaxy telescope lunar moon! mars! artemis',
  health: 'здоров медицин медик врач болезн лечен вакцин вирус! вируса онколог! раком рака! пациент лекарств health medical medicine disease patient vaccine cancer alzheimer therapy therapies drug! brain!',
  games: 'игра! игры! игру! игровы геймер геймплей steam playstation xbox nintendo rpg! шутер game! games! gaming gamer',
  sport: 'спорт футбол хоккей теннис баскетбол матч! матча матче чемпионат олимпи тренер биатлон sport football soccer tennis basketball olympic league! coach! nfl! nba! midfielder',
  culture: 'фильм кино! кинотеатр сериал режисс актёр актер актрис музык концерт театр выставк книг film! films! movie series! actor actress music album director!',
  business: 'рынок рынк акци! акций инвест стартап банк! банка банки экономик инфляци бизнес выручк прибыл рубл долларов market stocks shares invest startup bank! economy inflation revenue profit tariff business',
  world: 'президент парламент правительств министр выбор! выборы выборов санкци войн военн переговор закон! закона законопроект депутат president parliament government minister election sanction war! military senate congress trump law! lawsuit',
  science: 'учёны учены исследовател исследовани физик биолог химик археолог палеонтолог эволюци днк! scientist researcher physics biology chemistry fossil archaeolog species dna!',
  tech: 'смартфон процессор ноутбук гаджет приложени разработчик программ видеокарт чип! чипы чипов сервер браузер android iphone apple! google microsoft windows linux xiaomi samsung nvidia intel! amd! smartphone laptop chip! chips! app! software hardware browser developer',
};

const patterns = Object.entries(WORDS).map(([topic, words]) => [topic, new RegExp(`(?<![\\p{L}\\d])(?:${
  words.split(' ').map((word) => word.replaceAll('_', '[\\p{L}]*\\s+').replace('!', '(?![\\p{L}\\d])')).join('|')
})`, 'giu')]);

export const TOPICS = ['ai', 'tech', 'science', 'space', 'health', 'business', 'world', 'culture', 'games', 'sport'];

// До двух тем, о которых в тексте говорится чаще всего. Если ничего не узнали, берём тему ленты.
export function topicsOf(text, feed) {
  const found = patterns
    .map(([topic, pattern]) => ({ topic, count: text.match(pattern)?.length ?? 0 }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
    .map(({ topic }) => topic);
  return found.length ? found.slice(0, 2) : [feed.topic];
}
