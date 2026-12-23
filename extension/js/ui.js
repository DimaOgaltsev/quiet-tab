// Мелкие помощники для разметки.
export const $ = (selector, root = document) => root.querySelector(selector);

export function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'data') Object.assign(node.dataset, value);
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.filter((child) => child != null && child !== false));
  return node;
}

export function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const use = document.createElementNS(ns, 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// Один сайт — один ключ: www и разные страницы не различаются.
export function siteKey(url) {
  try {
    return new URL(url).host.replace(/^www\./, '') || url;
  } catch {
    return url;
  }
}

// «Входящие (3) – почта – Gmail» → «Gmail»: длинный заголовок страницы в плитку не помещается.
export function shortName(title, url) {
  const host = hostOf(url);
  const parts = title.split(/\s+[-–—|·•:]\s+|\s*[|·•]\s*|:\s+/).map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return host || url;
  const flat = (text) => text.toLowerCase().replace(/[^\p{L}\d]/gu, '');
  const domain = flat(host.split('.').at(-2) ?? host);
  const named = parts.find((part) => domain.length > 1 && flat(part).includes(domain));
  if (named && named.length <= 24) return named;
  const isHome = URL.canParse(url) && new URL(url).pathname === '/';
  const best = isHome ? parts[0] : parts.at(-1);
  return best.length <= 24 ? best : host || best;
}

// ---------- Иконки сайтов ----------

const faviconUrl = (pageUrl, size) => {
  const url = new URL(chrome.runtime.getURL('/_favicon/'));
  url.searchParams.set('pageUrl', pageUrl);
  url.searchParams.set('size', size);
  return url.href;
};

const probe = Object.assign(document.createElement('canvas'), { width: 16, height: 16 })
  .getContext('2d', { willReadFrequently: true });

function pixels(img) {
  probe.clearRect(0, 0, 16, 16);
  probe.drawImage(img, 0, 0, 16, 16);
  return probe.getImageData(0, 0, 16, 16).data;
}

const fingerprint = (img) => pixels(img).join();

// Тёмный одноцветный логотип на прозрачном фоне (например, GitHub):
// в тёмной теме он сливается со страницей, поэтому стили его осветляют.
function isDarkLogo(data) {
  let solid = 0;
  let light = 0;
  let color = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    solid += 1;
    light += Math.max(r, g, b);
    color += Math.max(r, g, b) - Math.min(r, g, b);
  }
  return solid > 0 && solid < 230 && light / solid < 90 && color / solid < 24;
}

const blanks = new Map();
function blankFingerprint(size) {
  if (!blanks.has(size)) {
    const img = new Image();
    img.src = faviconUrl('https://no-such-page.invalid/', size);
    blanks.set(size, img.decode().then(() => fingerprint(img), () => ''));
  }
  return blanks.get(size);
}

// Если Chrome не знает иконку сайта, он отдаёт серый глобус.
// Вместо него показываем первую букву названия: так ссылки легче различать.
export function favicon(url, label, size = 32) {
  const box = h('span', { className: 'favicon' });
  const img = h('img', { alt: '', draggable: false, decoding: 'async' });
  const showLetter = () => {
    const letter = label.match(/[\p{L}\d]/u)?.[0] ?? '·';
    box.classList.add('is-letter');
    box.setAttribute('aria-hidden', 'true');
    box.replaceChildren(letter.toUpperCase());
  };
  img.addEventListener('load', async () => {
    const data = pixels(img);
    if (data.join() === (await blankFingerprint(size))) return showLetter();
    img.classList.toggle('is-dark', isDarkLogo(data));
    img.classList.add('is-ready');
  });
  img.addEventListener('error', showLetter);
  img.src = faviconUrl(url, size);
  box.append(img);
  return box;
}

// ---------- Открытие ссылок ----------

export async function openUrl(url, newTab) {
  try {
    await (newTab ? chrome.tabs.create({ url }) : chrome.tabs.update({ url }));
  } catch {
    toast('Chrome не разрешает открыть этот адрес отсюда. Скопируйте его в адресную строку.');
  }
}

// Обычные ссылки открывает сам браузер, а chrome://, file:// и подобные
// нужно открывать через API расширений.
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]');
  if (!link || /^https?:$/.test(link.protocol)) return;
  event.preventDefault();
  openUrl(link.href, link.target === '_blank' || event.ctrlKey || event.metaKey);
});

// ---------- Уведомление с отменой ----------

let toastTimer;
export function toast(message, action) {
  const box = $('#toast');
  const close = () => box.hidePopover();
  clearTimeout(toastTimer);
  box.replaceChildren(
    h('span', {}, message),
    action ? h('button', { type: 'button', onclick: () => { close(); action.run(); } }, action.label) : '',
  );
  if (box.matches(':popover-open')) box.hidePopover(); // поднять над открытой панелью
  box.showPopover();
  toastTimer = setTimeout(close, action ? 7000 : 5000);
}
