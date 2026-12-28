// The secret card show: a picture of 8 by 8 squares, its digits, and a shorter code. Three pictures make a small film.
'use strict';
const N = 8, FRAMES = 3, $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const EXAMPLES = {
  arrow: ['0000100000001100111111101111111111111111111111100000110000001000'],
  fish: ['0000000000111001011111111101111011111110011111110011100100000000', '0000000000111010011111111101111011111110011111110011101000000000', '0000000000111001011111111101111011111110011111110011100100000000'],
};
let frames = Array.from({ length: FRAMES }, () => '0'.repeat(N * N)), now = 0, timer = 0, painting = null;

const row = (f, i) => f.slice(i * N, i * N + N);
const put = (f, i, bits) => f.slice(0, i * N) + bits + f.slice(i * N + N);
const shorter = (bits) => (bits.match(/0+|1+/g) || []).map((run) => `${run.length} ${run[0] === '1' ? 'red' : 'white'}`).join(', ');
const changes = (a, b) => [...a].filter((x, i) => x !== b[i]).length;

// The address holds the pictures, two hexadecimal digits for each row, so that a link can be sent to somebody.
const pack = () => frames.map((f) => f.match(/.{4}/g).map((b) => parseInt(b, 2).toString(16)).join('')).join('-');
function unpack(text) {
  const parts = text.split('-');
  if (parts.length !== FRAMES || !parts.every((p) => /^[0-9a-f]{16}$/.test(p))) return false;
  frames = parts.map((p) => [...p].map((h) => parseInt(h, 16).toString(2).padStart(4, '0')).join(''));
  return true;
}

const cells = Array.from({ length: N * N }, (_, i) => el('button', { type: 'button', className: 'px' }));
const digits = Array.from({ length: N }, (_, i) => el('input', { type: 'text', inputMode: 'numeric', maxLength: N, autocomplete: 'off', spellcheck: false, ariaLabel: `Row ${i + 1}, eight digits` }));
const codes = Array.from({ length: N }, () => el('span', { className: 'short' }));
const tabs = Array.from({ length: FRAMES }, (_, i) => el('button', { type: 'button', textContent: `Picture ${i + 1}` }));

function draw(typing = -1) {
  const f = frames[now];
  cells.forEach((c, i) => {
    c.classList.toggle('on', f[i] === '1');
    c.setAttribute('aria-pressed', f[i] === '1');
    c.setAttribute('aria-label', `Row ${Math.floor(i / N) + 1}, square ${i % N + 1}`);
  });
  digits.forEach((d, i) => { if (i !== typing) { d.value = row(f, i); d.classList.remove('bad'); } });
  codes.forEach((c, i) => { c.textContent = shorter(row(f, i)); });
  tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === now));
  $('moves').textContent = [0, 1].map((i) => `From picture ${i + 1} to picture ${i + 2}, ${changes(frames[i], frames[i + 1])} of the 64 digits change.`).join(' ');
}
function edit(f, typing) { frames[now] = f; history.replaceState(null, '', '#' + pack()); draw(typing); }
function show(i) { now = i; draw(); }
function stop() { clearInterval(timer); timer = 0; $('play').textContent = 'Play the three pictures'; }

const paint = (i, v) => { const f = frames[now]; if (f[i] !== v) edit(f.slice(0, i) + v + f.slice(i + 1)); };
$('grid').append(...cells);
cells.forEach((c, i) => {
  c.addEventListener('pointerdown', (e) => { stop(); painting = frames[now][i] === '1' ? '0' : '1'; paint(i, painting); c.focus(); if (e.pointerId !== undefined && c.hasPointerCapture(e.pointerId)) c.releasePointerCapture(e.pointerId); });
  // A click with no pointer comes from the keyboard or from a screen reader.
  c.addEventListener('click', (e) => { if (e.detail === 0) { stop(); paint(i, frames[now][i] === '1' ? '0' : '1'); } });
  c.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[e.key];
    if (step && cells[i + step]) { e.preventDefault(); cells[i + step].focus(); }
  });
});
$('grid').addEventListener('pointermove', (e) => { if (painting !== null) { const i = cells.indexOf(document.elementFromPoint(e.clientX, e.clientY)); if (i >= 0) paint(i, painting); } });
for (const name of ['pointerup', 'pointercancel']) addEventListener(name, () => { painting = null; });

digits.forEach((d, i) => {
  $('digits').append(el('div', { className: 'line' }, el('b', { textContent: i + 1 }), d, codes[i]));
  d.addEventListener('focus', stop);
  d.addEventListener('input', () => {
    const good = /^[01]*$/.test(d.value);
    d.classList.toggle('bad', !good);
    $('said').textContent = good ? '' : 'Use only 1 and 0.';
    if (good) edit(put(frames[now], i, d.value.padEnd(N, '0')), i);
  });
  d.addEventListener('blur', () => { $('said').textContent = ''; draw(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && digits[i + 1]) digits[i + 1].focus(); });
});
$('tabs').append(...tabs);
tabs.forEach((t, i) => t.addEventListener('click', () => { stop(); show(i); }));
$('mirror').addEventListener('click', () => { stop(); edit(frames[now].match(/.{8}/g).map((r) => [...r].reverse().join('')).join('')); });
$('swap').addEventListener('click', () => { stop(); edit([...frames[now]].map((b) => (b === '1' ? '0' : '1')).join('')); });
$('clear').addEventListener('click', () => { stop(); edit('0'.repeat(N * N)); });
$('copy').addEventListener('click', () => { stop(); if (now < FRAMES - 1) { const f = frames[now]; now += 1; edit(f); } else $('said').textContent = 'This is the last picture.'; });
$('hide').addEventListener('click', () => { const hidden = $('work').classList.toggle('secret'); $('hide').textContent = hidden ? 'Show the picture' : 'Hide the picture'; $('hide').setAttribute('aria-pressed', hidden); });
$('play').addEventListener('click', () => { if (timer) return stop(); $('play').textContent = 'Stop'; timer = setInterval(() => show((now + 1) % FRAMES), 600); });
$('print').addEventListener('click', () => print());
$('example').addEventListener('change', (e) => {
  const x = EXAMPLES[e.target.value]; e.target.value = '';
  if (x) { stop(); now = 0; frames = frames.map((_, i) => x[i] || '0'.repeat(N * N)); edit(frames[0]); }
});
for (const name of ['Our picture', 'The picture we received']) {
  $('paper').append(el('div', { className: 'blank' }, el('div', {}, el('h3', { textContent: name }), el('div', { className: 'squares' }, ...Array.from({ length: N * N }, () => el('i')))),
    el('div', {}, el('h3', { textContent: 'The digits' }), ...Array.from({ length: N }, (_, i) => el('p', { textContent: i + 1 })))));
}
addEventListener('hashchange', () => { if (unpack(location.hash.slice(1))) { stop(); draw(); } });
unpack(location.hash.slice(1));
draw();
