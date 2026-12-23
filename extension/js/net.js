// Отсюда страница ходит в сеть: без cookie и без адреса страницы. Картинки новостей браузер загружает сам,
// тоже без cookie: за это отвечает cross_origin_embedder_policy в manifest.json.
// Куда можно обращаться, ограничивает content_security_policy в manifest.json.
export async function load(url) {
  const response = await fetch(url, {
    credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache', signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

// Начало страницы до нужного места: ради одной строки всю статью не скачиваем.
export async function loadUntil(url, mark, limit = 600_000) {
  const { body } = await load(url);
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let text = '';
  while (text.length < limit && !mark.test(text)) {
    const { done, value } = await reader.read();
    if (done) break;
    text += value;
  }
  reader.cancel();
  return text;
}
