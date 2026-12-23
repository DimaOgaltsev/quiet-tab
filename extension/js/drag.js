// Перетаскивание. Что тащим, описано в data-drag="pin | site | link | group" на самом элементе,
// куда можно бросить, решает каждая зона.
import { $ } from './ui.js';

let source = null; // { kind, id, url?, title? }
let mark = null;   // { node, after }; after === null означает «внутрь»

function setMark(spot) {
  if (mark?.node === spot?.node && mark?.after === spot?.after) return;
  mark?.node.classList.remove('drop-before', 'drop-after', 'drop-into');
  mark = spot;
  spot?.node.classList.add(spot.after === null ? 'drop-into' : spot.after ? 'drop-after' : 'drop-before');
}

export function dropZone(root, { locate, drop }) {
  root.addEventListener('dragover', (event) => {
    if (!source) return;
    const spot = locate(event, source);
    setMark(spot);
    if (spot) event.preventDefault();
  });
  root.addEventListener('dragleave', (event) => {
    if (!root.contains(event.relatedTarget)) setMark(null);
  });
  root.addEventListener('drop', (event) => {
    if (!source || !mark) return;
    event.preventDefault();
    const spot = mark;
    setMark(null);
    drop(source, spot);
  });
}

// Новый порядок списка id после переноса id к соседу.
export function reorder(ids, id, neighbour, after) {
  const rest = ids.filter((other) => other !== id);
  rest.splice(rest.indexOf(neighbour) + (after ? 1 : 0), 0, id);
  return rest;
}

document.addEventListener('dragstart', (event) => {
  const node = event.target.closest?.('[data-drag]');
  if (!node) return;
  source = { ...node.dataset, kind: node.dataset.drag };
  if (source.kind === 'group') event.dataTransfer.setData('text/plain', $('h2', node).textContent);
  event.dataTransfer.effectAllowed = 'all';
});

document.addEventListener('dragend', () => {
  source = null;
  setMark(null);
});
