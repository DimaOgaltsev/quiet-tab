// Одно окно правки для моих сайтов, посещённых и закладок.
import { $, hostOf } from './ui.js';

const dialog = $('#editor');
const form = $('form', dialog);
const fields = form.elements;
let onSave = null;

// folders: [{ id, label }] — только для закладок, у остальных поля «Папка» нет.
export function openEditor({ heading, note = '', title = '', url = '', folders = null, parentId = '', save }) {
  onSave = save;
  $('h2', dialog).textContent = heading;
  $('#editor-note').textContent = note;
  $('#editor-error').textContent = '';
  fields.title.value = title;
  fields.url.value = url;
  $('#editor-folder').hidden = !folders;
  fields.parent.replaceChildren(...(folders ?? []).map(({ id, label }) => new Option(label, id)));
  fields.parent.value = parentId;
  dialog.showModal();
}

function parseUrl(text) {
  const value = text.trim();
  if (/\s/.test(value)) return null; // сам Chrome пробелы в адресе допускает
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^/]+:\d/.test(value);
  try {
    const url = new URL(hasScheme ? value : `https://${value}`);
    return /^(javascript|data):$/.test(url.protocol) ? null : url.href;
  } catch {
    return null;
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const url = parseUrl(fields.url.value);
  if (!url) {
    $('#editor-error').textContent = 'Проверьте адрес. Он выглядит так: example.com или https://example.com/page';
    fields.url.focus();
    return;
  }
  try {
    await onSave({ url, title: fields.title.value.trim() || hostOf(url) || url, parentId: fields.parent.value });
    dialog.close();
  } catch {
    $('#editor-error').textContent = 'Chrome не сохранил закладку. Попробуйте выбрать другую папку.';
  }
});

$('#editor-cancel').addEventListener('click', () => dialog.close());
