// Настройки. localStorage читается синхронно и нужен для мгновенного старта,
// chrome.storage.local хранит надёжную копию (переживает очистку данных браузера).
const { KEY, settings, read, restore, apply, isFresh } = globalThis.startPage;
const listeners = new Set();

export { settings };

export function onSettings(listener) {
  listeners.add(listener);
}

function announce() {
  apply(settings);
  for (const listener of listeners) listener(settings);
}

export function save(patch) {
  Object.assign(settings, patch);
  localStorage.setItem(KEY, JSON.stringify(settings));
  chrome.storage.local.set({ [KEY]: settings });
  announce();
}

// Настройки изменили в другой вкладке.
addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  Object.assign(settings, restore(read()));
  announce();
});

if (isFresh) {
  const { [KEY]: backup } = await chrome.storage.local.get(KEY);
  if (backup) save(restore(backup));
}
