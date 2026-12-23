// Одно окно правки для моих сайтов, посещённых, закладок и групп.
import { $, hostOf } from './ui.js';

const dialog = $('#editor');
const form = $('form', dialog);
const fields = form.elements;
let onSave = null;
let withUrl = true;

// folders: [{ id, label }] — только для закладок, у остальных поля «Папка» нет.
// askUrl: false — спросить только название (для групп).
// more: дополнительная разметка под полями.
export function openEditor({
  heading, note = '', title = '', url = '', folders = null, parentId = '', askUrl = true, more = [], action = 'Сохранить', save,
}) {
  onSave = save;
  withUrl = askUrl;
  $('h2', dialog).textContent = heading;
  $('#editor-note').textContent = note;
  $('#editor-error').textContent = '';
  $('#editor-save').textContent = action;
  $('#editor-more').replaceChildren(...more);
  $('#editor-url').hidden = !askUrl;
  $('#editor-folder').hidden = !folders;
  fields.url.required = askUrl;
  fields.url.value = url;
  fields.title.value = title;
  fields.title.placeholder = askUrl ? 'Если не заполнить, будет имя сайта' : 'Например, «Работа»';
  fields.parent.replaceChildren(...(folders ?? []).map(({ id, label }) => new Option(label, id)));
  fields.parent.value = parentId;
  dialog.showModal();
}

export const closeEditor = () => dialog.close();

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

function fail(message, field) {
  $('#editor-error').textContent = message;
  field?.focus();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const url = withUrl ? parseUrl(fields.url.value) : null;
  const title = fields.title.value.trim();
  if (withUrl && !url) {
    return fail('Проверьте адрес. Он выглядит так: example.com или https://example.com/page', fields.url);
  }
  if (!withUrl && !title) return fail('Введите название группы.', fields.title);
  try {
    await onSave({ url, title: title || hostOf(url) || url, parentId: fields.parent.value });
    dialog.close();
  } catch {
    fail(withUrl ? 'Chrome не сохранил закладку. Попробуйте выбрать другую папку.' : 'Chrome не сохранил папку. Попробуйте ещё раз.');
  }
});

$('#editor-cancel').addEventListener('click', closeEditor);
