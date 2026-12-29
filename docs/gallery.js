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
  one('#animate').disabled = incomplete;
  one('#explain').textContent = incomplete
    ? 'Fill in both parts or reset your edits.'
    : edited ? 'Your changes stay in this tab. Copy includes both parts.'
             : 'Edit either part. Both prompts use your changes.';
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
  image.style.backgroundImage = 'url("' + (plate.thumb.currentSrc || plate.thumb.src) + '")';
  image.removeAttribute('src');
  image.src = plate.file;
  one('#full').href = plate.file;
  one('#save').href = plate.file;
  one('#txt').href = plate.txt;
  showPart('scene');
  for (const b of [one('#copy'), one('#share'), one('#animate')]) restoreLabel(b);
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

// Every preview has an independent second encoding. If neither loads, keep a
// link to the original in place. No retry loop and no background PNG downloads.
function recoverThumb(img) {
  if (img.dataset.recovered) return;
  img.dataset.recovered = 'true';
  const id = img.closest('article').dataset.id;
  const failed = img.currentSrc || img.src;
  img.closest('picture')?.querySelectorAll('source').forEach(el => el.remove());
  img.src = failed.includes('/preview/') ? 'thumbs/' + id + '.webp' : 'preview/' + id + '.jpg';
}
for (const {thumb} of plates) {
  thumb.addEventListener('error', () => recoverThumb(thumb));
  if (thumb.complete && !thumb.naturalWidth) recoverThumb(thumb);
}
one('#original').addEventListener('error', event => {
  const img = event.currentTarget;
  if (current && img.getAttribute('src') === current.file) {
    img.src = current.thumb.currentSrc || current.thumb.src;
    one('#lightbox .feedback').textContent = 'Showing the preview. Use Open PNG to retry the original.';
  }
});

// A visitor can pause on any frame and open the exact print beside it.
// Motion directions are intentionally separate from each verbatim still prompt.
const motion = {
  "headwind": "Let the four air currents sweep in from the right and separate over the red helmet one at a time. Keep the rider's face still. Let the air settle into the original print.",
  "birdsong": "Spin the two cassette reels on their axles. Unspool one continuous tape, then let the swifts lift off in sequence. Keep the cassette fixed.",
  "weather-eye": "Turn the storm behind the lids. Keep the highlight, lashes and outer eye still. End with the eye of the storm facing the viewer.",
  "after-hours": "Slide the near buildings past the moving train window slightly faster than the skyline beyond it. Keep the passenger in silhouette. Let the last yellow window linger.",
  "cloud-service": "Gather a few heavy drops along the base of the cloud. Let them fall into the little cup. End with one small splash and a quiet pause.",
  "night-map": "Follow one vein from the center of the moth to the right wing. Print the gold street grid behind it one block at a time. Leave the other wing dark.",
  "pas-de-deux": "Keep the pointe shoe planted as the shadow unfolds its neck. Let the swan settle back into the dancer's shadow.",
  "slow-mail": "Move the snail and its envelope together across one short stretch of paper. Let the corner of the envelope lift once in the breeze.",
  "stitch": "Draw the thread across the river from one stitch to the next. Pull the two map edges together a fraction when the last stitch tightens.",
  "bassline": "Tilt the drumstick around its grip. Strike the drum once and throw orange grains upward. Let them settle into the mountain outline.",
  "fireline": "Move a narrow glow along the match toward the boundary between the two forests. Let two sparks rise and fade above the charred trees.",
  "open-water": "Follow the boat from directly overhead. Open one pair of zipper teeth at a time behind the bow and let foam spread into the wake.",
  "canopy": "Light the single window. Unfold the branches from the sill outward, with the last leaf turning into the light. Keep the concrete grid still.",
  "bloom": "Send one pulse along the brass tube. Lay down red ink from the center of the flower to its outermost petals. Hold on the complete poppy.",
  "running-time": "Move the second hand in precise ticks. At each tick release a seed from the dial. Let the final one drift into the corner.",
  "daybreak": "Lift the blood orange from behind the paper sea. Let narrow glints of orange flicker on the printed crests of the waves.",
  "sounding": "Send three expanding arcs from the diver to the whale. Have the smallest ring touch the whale just before the picture goes still.",
  "whorl": "Trace a single growth ring around the trunk. Let its line continue into a fingerprint ridge and hold on the point where they join.",
  "night-shift": "Depress the black keys in sequence as the red coat crosses the street. Keep the shadow connected to both feet.",
  "switchback": "Track one skier carving the two turns. Scatter a handful of paper flecks at each change of direction. Let the powder settle.",
  "reveille": "Keep the kettle still. Start at the spout and let a curl of white steam resolve into a rooster. Print the red comb last.",
  "first-press": "Keep the spout fixed while a single thread of coffee hits the record. Follow that ripple around one groove as the highlights turn.",
  "cadence": "Track the courier from the side. Rotate the light across both brass cymbals in time with the pedals. Keep the hubs fixed to the frame.",
  "early-line": "Move the train along the guitar neck. Keep its wheels touching the fretboard and let each string vibrate as the last carriage passes.",
  "woodwind": "Time the beak's taps to new perforations in the birch paper. Each tap releases a chip that turns in the light and falls away."
};
function videoPrompt() {
  const {scene, brief} = draft();
  const changed = scene !== current.scene || brief !== current.brief;
  const action = changed
    ? 'Choose a physical movement that fits this revised scene. Keep the main silhouette readable.'
    : motion[current.id];
  const image = changed
    ? 'Create the source print from this brief. ' + brief.trim() + ' ' + scene.trim()
    : 'Use this original print as the source. ' + new URL(current.file, site).href;
  return '$halftone-collage Make an 8-second 1080p silent film. ' + image +
    '\n\n' + action + ' Preserve the paper grain and spot inks. Hold the complete picture for the last three seconds. Export a playable MP4.';
}
one('#animate').onclick = event => copy(event.currentTarget, videoPrompt());

const film = one('#movie');
const playControl = one('.play');
const altCut = one('#cut');
const onScreen = one('#show-print');
const morningShots = [
  [0,'daybreak'],[5.3,'running-time'],[10,'woodwind'],[15,'reveille'],[20,'first-press'],
  [25,'cadence'],[30.61667,'night-shift'],[35,'early-line'],[40,'bassline'],[45,'bloom'],[50.95,'birdsong'],
  [57.5,'daybreak'],[59.38333,'running-time'],[61.15,'reveille'],[62.48333,'first-press'],[64.06667,'cadence'],[65.66667,'daybreak']
];
const originalShots = [
  [0,'headwind'],[2,'night-shift'],[3.25,'after-hours'],[4.5,'canopy'],[6,'slow-mail'],
  [7.02,'stitch'],[8.23,'switchback'],[9.25,'open-water'],[10.38,'sounding'],[12.27,'cloud-service'],
  [13.5,'daybreak'],[14.76,'whorl'],[15.75,'weather-eye'],[17,'running-time'],[18,'bloom'],
  [19.25,'bassline'],[20.5,'fireline'],[21.93,'night-map'],[23.06,'pas-de-deux'],[24.33,'birdsong'],[26,'gallery']
];
let originalCut = false;
let posterVisible = true;
let showing;
function markShot() {
  const shots = originalCut ? originalShots : morningShots;
  let id = originalCut ? 'headwind' : 'reveille';
  if (!posterVisible) {
    for (const [at, name] of shots) {
      if (film.currentTime + .0001 < at) break;
      id = name;
    }
  }
  if (id === showing) return;
  showing = id;
  const plate = plates.find(p => p.id === id);
  onScreen.href = '#' + id;
  onScreen.querySelector('strong').textContent = plate ? plate.title : 'All prints';
  onScreen.setAttribute('aria-label', plate ? 'Open the print and prompts for ' + plate.title : 'See all prints');
  if (plate) onScreen.setAttribute('aria-haspopup', 'dialog');
  else onScreen.removeAttribute('aria-haspopup');
}
function playFilm() {
  film.controls = true;
  playControl.hidden = true;
  film.play().catch(error => {
    if (error.name !== 'AbortError') film.controls = true;
  });
}
onScreen.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  film.pause();
  markShot();
  if (showing !== 'gallery') {
    event.preventDefault();
    go(showing);
  }
});
for (const modal of [book,install]) {
  new MutationObserver(() => { if (modal.open) film.pause(); }).observe(modal,{attributes:true,attributeFilter:['open']});
}
if (film.canPlayType('video/mp4')) {
  film.controls = false;
  playControl.hidden = false;
  playControl.onclick = playFilm;
  film.addEventListener('play', () => {
    film.controls = true;
    playControl.hidden = true;
    posterVisible = false;
    markShot();
  });
  for (const eventName of ['timeupdate','seeked','pause','playing']) film.addEventListener(eventName, markShot);
  function playbackError() {
    film.controls = true;
    playControl.hidden = true;
    one('.play-error').hidden = false;
  }
  film.addEventListener('error', playbackError);
  film.querySelector('source').addEventListener('error', playbackError);
  film.addEventListener('loadeddata', () => { one('.play-error').hidden = true; });
  function chooseCut(original, play) {
    film.pause();
    originalCut = original;
    const file = originalCut ? 'original' : 'morning';
    const prefix = 'film/' + file;
    const title = originalCut ? 'Original cut' : 'The sound of morning';
    one('#film-name').innerHTML = originalCut ? 'Original <em>cut</em>' : 'The sound<br> <em>of morning</em>';
    one('#length').textContent = originalCut ? '00:30' : '01:15';
    one('#film-description').textContent = originalCut
      ? 'The first twenty prints in thirty seconds, from a cyclist in a headwind to a flock of swifts.'
      : 'A kettle crows. A courier rides on cymbals. Eleven prints trace the sounds of a city waking up.';
    altCut.querySelector('span').textContent = originalCut ? 'Play the feature' : 'Play the original cut';
    altCut.querySelector('.small').textContent = originalCut ? '01:15' : '00:30';
    film.setAttribute('aria-label', title + (originalCut ? ', 30 seconds' : ', 75 seconds'));
    playControl.setAttribute('aria-label', 'Play ' + title);
    film.poster = prefix + '.jpg';
    const track = film.querySelector('track');
    if (track) track.src = prefix + '.vtt';
    film.src = prefix + '.mp4';
    one('.play-error a').href = film.src;
    posterVisible = true;
    markShot();
    if (play) playFilm();
  }
  altCut.onclick = () => chooseCut(!originalCut, true);
  if (new URLSearchParams(location.search).get('cut') === 'original') chooseCut(true, false);
  markShot();
} else {
  one('.play-error').hidden = false;
  altCut.hidden = true;
}
// Switching from a local file to a different file origin can block separate VTT files.
if (location.protocol === 'file:') {
  const track = film.querySelector('track');
  if (track) track.remove();
}

document.documentElement.classList.add('ready');
window.addEventListener('hashchange', route);
route();
