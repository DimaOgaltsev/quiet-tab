// Единственное место, откуда страница ходит в сеть: без cookie и без адреса страницы.
// Куда можно обращаться, ограничивает content_security_policy в manifest.json.
export async function load(url) {
  const response = await fetch(url, {
    credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache', signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}
