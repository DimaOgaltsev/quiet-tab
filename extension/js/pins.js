// «Мои сайты»: верхняя полоса. Состав и порядок задаёт только сам человек.
import { settings, save, onSettings } from './settings.js';
import { $, h, icon, favicon, shortName, toast } from './ui.js';
import { openEditor } from './editor.js';
import { dropZone, reorder } from './drag.js';

const shelf = $('.shelf');
const box = $('#pins');

function insert(pin, neighbour, after) {
  const pins = settings.pins.filter((other) => other.id !== pin.id);
  const at = neighbour ? pins.findIndex((other) => other.id === neighbour) + (after ? 1 : 0) : pins.length;
  pins.splice(at, 0, pin);
  save({ pins });
}

function add() {
  openEditor({
    heading: 'Новый сайт',
    save: ({ url, title }) => insert({ id: crypto.randomUUID(), url, title }),
  });
}

function edit(pin) {
  openEditor({
    heading: 'Изменить сайт',
    ...pin,
    save: ({ url, title }) => save({
      pins: settings.pins.map((other) => (other.id === pin.id ? { ...pin, url, title } : other)),
    }),
  });
}

function remove(pin) {
  const before = settings.pins;
  save({ pins: before.filter((other) => other.id !== pin.id) });
  toast(`«${pin.title}» убран из ваших сайтов`, {
    label: 'Вернуть',
    run: () => insert(pin, before[before.findIndex((other) => other.id === pin.id) + 1]?.id, false),
  });
}

function tile(pin) {
  return h('li', { className: 'pin', data: { drag: 'pin', id: pin.id } },
    h('a', { href: pin.url, target: settings.newTab ? '_blank' : '', title: `${pin.title}\n${pin.url}` },
      favicon(pin.url, pin.title, 64),
      h('span', { className: 'label' }, pin.title)),
    h('button', {
      type: 'button', className: 'quiet', title: 'Изменить',
      'aria-label': `Изменить «${pin.title}»`, onclick: () => edit(pin),
    }, icon('edit')),
    h('button', {
      type: 'button', className: 'quiet', title: 'Убрать',
      'aria-label': `Убрать «${pin.title}»`, onclick: () => remove(pin),
    }, icon('close')));
}

function render() {
  box.replaceChildren(
    ...settings.pins.map(tile),
    h('li', { className: 'pin-add' },
      h('button', { type: 'button', onclick: add }, icon('plus'), h('span', { className: 'label' }, 'Добавить'))),
    settings.pins.length === 0
      ? h('li', { className: 'hint' }, 'Это место для ваших сайтов. Нажмите «Добавить» или перетащите сюда ссылку из списков ниже.')
      : '',
  );
}

function nearestTile(event) {
  let best = null;
  for (const node of box.querySelectorAll('.pin')) {
    const rect = node.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    if (!best || distance < best.distance) best = { node, after: dx > 0, distance };
  }
  return best;
}

dropZone(shelf, {
  locate(event, source) {
    if (source.kind === 'group') return null;
    const near = nearestTile(event);
    if (!near) return { node: shelf, after: null };
    return near.node.dataset.id === source.id ? null : { node: near.node, after: near.after };
  },
  drop(source, { node, after }) {
    const neighbour = node.dataset.id;
    if (source.kind === 'pin') {
      const order = reorder(settings.pins.map((pin) => pin.id), source.id, neighbour, after);
      save({ pins: order.map((id) => settings.pins.find((pin) => pin.id === id)) });
      return;
    }
    // Снизу сюда попадает копия: закладка остаётся на своём месте.
    const known = settings.pins.find((pin) => pin.url === source.url);
    if (known && known.id === neighbour) return;
    insert(known ?? {
      id: crypto.randomUUID(), url: source.url, title: shortName(source.title, source.url),
    }, neighbour, after);
  },
});

const lookOf = (s) => JSON.stringify([s.pins, s.newTab]);
let look = lookOf(settings);
onSettings(() => {
  if (look !== (look = lookOf(settings))) render();
});
render();
