// Своё фото на фоне. Файл уменьшается и хранится только на этом компьютере.
import { settings, save, onSettings } from './settings.js';
import { $, toast } from './ui.js';

const MAX_SIDE = 2560;
let shownVersion = null;

function store(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('start-page', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('files', mode);
      const request = run(tx.objectStore('files'));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    };
  });
}

function draw(bitmap, maxSide) {
  const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function setPhoto(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const blob = await new Promise((resolve) => draw(bitmap, MAX_SIDE).toBlob(resolve, 'image/webp', 0.86));
    await store('readwrite', (files) => files.put(blob, 'photo'));
    save({ photo: { version: Date.now(), preview: draw(bitmap, 24).toDataURL('image/webp', 0.6) } });
  } catch {
    toast('Не получилось открыть этот файл. Подойдут JPG, PNG, WebP и AVIF.');
  }
}

export async function removePhoto() {
  save({ photo: null });
  await store('readwrite', (files) => files.delete('photo'));
}

async function show() {
  const version = settings.photo?.version ?? null;
  if (version === shownVersion) return;
  shownVersion = version;

  const layer = $('#photo');
  if (layer.src) URL.revokeObjectURL(layer.src);
  layer.classList.remove('is-ready');
  layer.removeAttribute('src');
  if (!version) return;

  const blob = await store('readonly', (files) => files.get('photo'));
  if (!blob || version !== shownVersion) return;
  layer.src = URL.createObjectURL(blob);
  await layer.decode().catch(() => {});
  layer.classList.add('is-ready');
}

onSettings(show);
show();
