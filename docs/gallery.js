'use strict';

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const site = one('link[rel=canonical]').href;
const book = one('#lightbox');
const install = one('#setup');
const editor = one('#editor');
const brief = one('#brief').content.textContent.trim();
const plates = all('.prints article').map(element => ({
  element,
  id: element.dataset.id,
  theme: element.dataset.theme,
  title: element.querySelector('strong').textContent,
  number: element.querySelector('.number').textContent,
  caption: element.querySelector('p').textContent,
  thumb: element.querySelector('img'),
  file: element.querySelector('.art').getAttribute('href'),
  txt: element.querySelector('.plain-prompt').getAttribute('href'),
  scene: element.querySelector('.scene').content.textContent.trim(),
  brief
}));
if (location.protocol === 'file:') {
  const openPng = one('#save');
  openPng.removeAttribute('download');
  openPng.target = '_blank';
  openPng.rel = 'noopener';
  openPng.querySelector('span').textContent = 'Open PNG';
  openPng.querySelector('use').setAttribute('href', '#i-out');
}
let selection = plates;
let current;
let part = 'scene';
const drafts = new Map();
const two = n => String(n).padStart(2, '0');

function press(selector, active) {
  all(selector).forEach(button => button.setAttribute('aria-pressed', String(button === active)));
}

function selectTheme(button) {
  const theme = button.dataset.theme;
  selection = plates.filter(plate => theme === 'All' || plate.theme === theme);
  plates.forEach(plate => { plate.element.hidden = !selection.includes(plate); });
  one('.prints').classList.toggle('filtered', theme !== 'All');
  one('#count').textContent = selection.length + ' prints, ' + theme;
  press('.filters button', button);
}

all('.filters button').forEach(b => b.onclick = () => selectTheme(b));
all('.size button').forEach(b => b.onclick = () => {
  one('.prints').classList.toggle('compact', b.dataset.size === 'small');
  press('.size button', b);
});

// Edits stay in this tab. The original prompts and public links never change.
function draft() {
  return drafts.get(current.id) || current;
}
function updateState() {
  const {scene, brief} = draft();
  const edited = scene !== current.scene || brief !== current.brief;
  const incomplete = !scene.trim() || !brief.trim();
  one('#reset').hidden = !edited;
  one('#copy').disabled = incomplete;
  one('#explain').textContent = incomplete
    ? 'Fill in both parts or reset your edits.'
    : edited ? 'Your changes stay in this tab. Copy includes both parts.'
             : 'Edit either part. Copy includes both.';
}
function showPart(newPart) {
  part = newPart;
  const button = one('[data-part="' + part + '"]');
  press('.switches [data-part]', button);
  editor.value = draft()[part];
  editor.scrollTop = 0;
  one('#editor-label').textContent = button.textContent;
  updateState();
}
editor.oninput = () => {
  drafts.set(current.id, {scene: draft().scene, brief: draft().brief, [part]: editor.value});
  updateState();
};
all('[data-part]').forEach(b => b.onclick = () => showPart(b.dataset.part));
one('#reset').onclick = () => {
  drafts.delete(current.id);
  showPart(part);
  editor.focus({preventScroll:true});
};

// Keep one history entry for the reader so Back always returns to the grid.
const initialTitle = document.title;
function go(id, replace = false) {
  const method = replace ? 'replaceState' : 'pushState';
  history[method](replace ? history.state : {fromGallery: true}, '', '#' + id);
  route();
}
function route() {
  const id = location.hash.slice(1);
  const plate = plates.find(p => p.id === id);
  if (book.open && !plate) book.close();
  if (install.open && id !== 'install') install.close();
  if (!plate) {
    document.title = initialTitle;
    if (id === 'install' && !install.open) {
      install.showModal();
      install.scrollTop = 0;
    }
    return;
  }
  if (!selection.includes(plate)) selectTheme(one('.filters [data-theme="All"]'));
  current = plate;
  document.title = plate.title + ' | Halftone Collage';
  one('#print-title').textContent = plate.title;
  one('#caption').textContent = plate.caption;
  one('#print-meta').textContent = 'No. ' + plate.number + ' / ' + plate.theme;
  one('#position').textContent = two(selection.indexOf(plate) + 1) + ' / ' + two(selection.length);
  const image = one('#original');
  image.alt = plate.thumb.alt;
  image.style.backgroundImage = 'url("' + plate.thumb.getAttribute('src') + '")';
  image.removeAttribute('src');
  image.src = plate.file;
  one('#full').href = plate.file;
  one('#save').href = plate.file;
  one('#txt').href = plate.txt;
  showPart('scene');
  for (const b of [one('#copy'), one('#share')]) restoreLabel(b);
  if (!book.open) book.showModal();
  book.scrollTop = 0;
}
function closeSheet() {
  if (history.state?.fromGallery) {
    history.back();
  } else {
    history.replaceState(null, '', location.href.split('#')[0]);
    route();
    if (current) current.element.querySelector('.art').focus({preventScroll:true});
  }
}
function move(by) {
  const index = (selection.indexOf(current) + by + selection.length) % selection.length;
  go(selection[index].id, true);
}

function link(element, id) {
  element.setAttribute('href', '#' + id);
  element.setAttribute('aria-haspopup', 'dialog');
  element.addEventListener('click', event => {
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
    event.preventDefault();
    go(id);
  });
}
plates.forEach(plate => link(plate.element.querySelector('.art'), plate.id));
link(one('.install'), 'install');
one('#previous').onclick = () => move(-1);
one('#next').onclick = () => move(1);
book.addEventListener('keydown', event => {
  if (event.target === editor || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
});
for (const sheet of [book, install]) {
  sheet.querySelector('.close').onclick = closeSheet;
  sheet.addEventListener('cancel', event => {
    event.preventDefault();
    closeSheet();
  });
  sheet.addEventListener('click', event => {
    if (event.target !== sheet) return;
    const bounds = sheet.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) closeSheet();
  });
}

const timers = new WeakMap();
function restoreLabel(button) {
  clearTimeout(timers.get(button));
  const text = button.querySelector('span');
  button.dataset.label ??= text.textContent;
  text.textContent = button.dataset.label;
  button.closest('dialog').querySelector('.feedback').textContent = '';
}
async function copy(button, value) {
  restoreLabel(button);
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const field = document.createElement('textarea');
    field.className = 'sr';
    field.value = value;
    button.closest('dialog').append(field);
    field.focus({preventScroll:true});
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* Manual copy below. */ }
    field.remove();
    button.focus({preventScroll:true});
    if (!copied) {
      window.prompt('Select and copy this text', value);
      return;
    }
  }
  button.querySelector('span').textContent = 'Copied';
  button.closest('dialog').querySelector('.feedback').textContent = 'Copied to clipboard.';
  timers.set(button, setTimeout(() => restoreLabel(button), 1650));
}
one('#copy').onclick = event => copy(event.currentTarget, draft().brief.trim() + ' ' + draft().scene.trim());
one('#share').onclick = event => copy(event.currentTarget, site + '#' + current.id);
all('[data-copy]').forEach(b => b.onclick = () => copy(b, document.getElementById(b.dataset.copy).textContent));

document.documentElement.classList.add('ready');
window.addEventListener('hashchange', route);
route();
