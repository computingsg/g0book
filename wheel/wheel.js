// The beat wheel of Unit 1. A wheel has 4 to 12 slices and three rings. One slice is one beat.
const RINGS = ['Tap', 'Clap', 'Click'], NS = 'http://www.w3.org/2000/svg', C = 240, R = [222, 172, 122, 72];
const $ = (s) => document.querySelector(s);
const blank = (n) => RINGS.map(() => '0'.repeat(n));
const start = () => [{ n: 8, r: ['10010010', '00000000', '00000000'] }, { n: 6, r: ['100000', '000000', '000000'] }];
let wheels = start(), two = false, beat = -1, timer = null, ctx = null, next = 0;

// ---- the address keeps the wheel, so that it can be sent to a friend: #8-10010010-00000000-00000000~6-...
const save = () => history.replaceState(null, '', '#' + wheels.slice(0, two ? 2 : 1).map((w) => [w.n, ...w.r].join('-')).join('~') + '@' + $('#speed').value);
function load() {
  const m = /^#([\d~-]+)@(\d{2,3})$/.exec(location.hash); if (!m) return;
  const L = m[1].split('~').map((s) => { const [n, ...r] = s.split('-'); return { n: +n, r }; });
  if (L.length > 2 || !L.every((w) => w.n >= 4 && w.n <= 12 && w.r.length === 3 && w.r.every((x) => x.length === w.n && /^[01]+$/.test(x)))) return;
  wheels = [L[0], L[1] || start()[1]]; two = L.length === 2;
  $('#speed').value = Math.min(180, Math.max(40, +m[2]));
}

// ---- drawing
const el = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; };
const at = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`; };
const slice = (r1, r2, a, b) => `M${at(r1, a)}A${r1} ${r1} 0 0 1 ${at(r1, b)}L${at(r2, b)}A${r2} ${r2} 0 0 0 ${at(r2, a)}Z`;
function draw(w, which, live) {
  const s = 360 / w.n, g = el('g', { class: 'spin' });
  RINGS.forEach((name, k) => [...w.r[k]].forEach((b, i) => {
    const c = el('path', { d: slice(R[k], R[k + 1], (i - .5) * s, (i + .5) * s), class: 'cell' + (b === '1' ? ' on' + k : '') });
    if (live) {
      for (const [x, v] of [['role', 'checkbox'], ['tabindex', k + i ? -1 : 0], ['aria-checked', b === '1'], ['aria-label', `${name}, beat ${i + 1}`]]) c.setAttribute(x, v);
      c.dataset.k = k; c.dataset.i = i;
    }
    g.append(c);
  }));
  for (let i = 0; i < w.n; i++) g.append(el('text', { class: 'num', x: C, y: C - 53, transform: `rotate(${i * s} ${C} ${C})` }, String(i + 1)));
  g.append(el('circle', { cx: C, cy: C, r: 4, fill: '#1B2A4B' }));
  const svg = el('svg', { viewBox: '0 0 480 480' }, g);
  if (live) {
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', `Wheel ${which + 1}, with ${w.n} slices. Use the arrow keys to move, and the space bar to colour a box.`);
    svg.append(el('path', { class: 'win', d: slice(R[0] + 6, R[3] - 26, -s / 2, s / 2) }));
  }
  return svg;
}
function show(which) {
  const w = wheels[which], box = $('#w' + which), svg = draw(w, which, true);
  const old = document.activeElement?.dataset, keep = box.contains(document.activeElement) && old.k ? `[data-k="${old.k}"][data-i="${old.i}"]` : null;
  box.querySelector('.pic').replaceChildren(svg);
  box.querySelector('select').value = w.n;
  box.querySelector('.rows').replaceChildren(...RINGS.map((name, k) => { const tr = document.createElement('tr'), a = tr.insertCell(), b = tr.insertCell(), l = document.createElement('span'); l.className = 'lamp'; a.append(l, name); b.textContent = [...w.r[k]].join(' '); return tr; }));
  if (keep) box.querySelector(keep)?.focus();
  turn(which);
}
function turn(which) {
  const w = wheels[which], b = beat < 0 ? 0 : beat, box = $('#w' + which);
  box.querySelector('.spin').style.cssText = `transform-origin:${C}px ${C}px;transform:rotate(${-b * 360 / w.n}deg)`;
  box.querySelectorAll('.lamp').forEach((l, k) => { l.className = 'lamp' + (beat >= 0 && w.r[k][beat % w.n] === '1' ? ' l' + k : ''); });
}
function all() {
  $('#w1').hidden = !two; $('#meet').hidden = !two; $('#two').textContent = two ? 'Remove the second wheel' : 'Add a second wheel';
  show(0); show(1); $('#sizes').textContent = `One wheel has ${wheels[0].n} slices, and the other has ${wheels[1].n}.`; $('#said').textContent = ''; $('#count').textContent = '';
  $('.paper').replaceChildren(draw(wheels[0], 0, false), Object.assign(document.createElement('p'), { textContent: `A wheel of ${wheels[0].n}. Cut along the outer edge, and pin it in the middle. G0 Computing (The Missing Years), Unit 1, computing.sg/g0book` }));
  save();
}

// ---- sound: a tap, a clap and a click, made here so that no sound file is needed
function sound(k, t) {
  const g = ctx.createGain(); g.connect(ctx.destination);
  if (k === 0) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(85, t + .16); g.gain.setValueAtTime(.75, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g); o.start(t); o.stop(t + .25); return; }
  if (k === 2) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 1500; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .04); o.connect(g); o.start(t); o.stop(t + .05); return; }
  const n = ctx.sampleRate * .13, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1300; g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + .13); s.connect(f); f.connect(g); s.start(t);
}
function step() {
  beat++;
  wheels.slice(0, two ? 2 : 1).forEach((w, i) => { turn(i); if (ctx) w.r.forEach((r, k) => { if (r[beat % w.n] === '1') sound(k, ctx.currentTime + .01); }); });
  if (two) $('#count').textContent = `${beat} ${beat === 1 ? 'beat' : 'beats'} so far.` + (beat && beat % wheels[0].n === 0 && beat % wheels[1].n === 0 ? ' Both wheels are back at 1.' : '');
  next += 60000 / $('#speed').value; timer = setTimeout(step, Math.max(0, next - performance.now()));
}
function stop() { clearTimeout(timer); timer = null; beat = -1; $('#play').textContent = 'Play'; turn(0); turn(1); }
$('#play').onclick = () => {
  if (timer) return stop();
  try { ctx = ctx || new AudioContext(); ctx.resume(); } catch { ctx = null; }
  $('#play').textContent = 'Stop'; next = performance.now(); step();
};

// ---- changing the wheels
function flip(which, k, i) { const w = wheels[which], r = [...w.r[k]]; r[i] = r[i] === '1' ? '0' : '1'; w.r[k] = r.join(''); show(which); $('.paper svg').replaceWith(draw(wheels[0], 0, false)); save(); }
[0, 1].forEach((which) => {
  const box = $('#w' + which), sel = box.querySelector('select');
  for (let n = 4; n <= 12; n++) sel.add(new Option(`${n} slices`, n));
  sel.onchange = () => { const n = +sel.value, w = wheels[which]; w.r = w.r.map((r) => r.padEnd(n, '0').slice(0, n)); w.n = n; stop(); all(); };
  box.addEventListener('click', (e) => { const d = e.target.dataset; if (d.k) flip(which, +d.k, +d.i); });
  box.addEventListener('keydown', (e) => {
    const d = e.target.dataset; if (!d.k) return; let k = +d.k, i = +d.i; const n = wheels[which].n;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); return flip(which, k, i); }
    if (e.key === 'ArrowRight') i = (i + 1) % n; else if (e.key === 'ArrowLeft') i = (i + n - 1) % n; else if (e.key === 'ArrowDown') k = Math.min(2, k + 1); else if (e.key === 'ArrowUp') k = Math.max(0, k - 1); else return;
    e.preventDefault(); box.querySelector(`[data-k="${k}"][data-i="${i}"]`).focus();
  });
});
$('#two').onclick = () => { two = !two; stop(); all(); };
$('#clear').onclick = () => { wheels.forEach((w) => { w.r = blank(w.n); }); stop(); all(); };
$('#print').onclick = () => print();
$('#speed').oninput = () => { $('#bpm').textContent = $('#speed').value; save(); };
$('#guess').onsubmit = (e) => {
  e.preventDefault(); const g = +$('#beats').value, [a, b] = [wheels[0].n, wheels[1].n], out = $('#said');
  let m = Math.max(a, b); while (m % a || m % b) m++;
  out.textContent = !Number.isInteger(g) || g < 1 ? 'Type a whole number of beats, 1 or more.'
    : g === m ? `Yes. After ${m} beats, one wheel has made ${m / a} full ${m / a === 1 ? 'turn' : 'turns'} and the other ${m / b}. Press Play and check.`
    : g % m === 0 ? `Both wheels are at 1 after ${g} beats. But they have met before that. When was the first time?`
    : g % a === 0 || g % b === 0 ? `After ${g} beats, the wheel of ${g % a === 0 ? a : b} is back at 1, but the wheel of ${g % a === 0 ? b : a} is not.`
    : `After ${g} beats, neither wheel is at 1. When does the wheel of ${a} come back to 1? When does the wheel of ${b}?`;
};
addEventListener('hashchange', () => { load(); stop(); all(); });
load(); $('#bpm').textContent = $('#speed').value; all();
