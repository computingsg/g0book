// The shared parts of the unit pages: lessons, activities, rhythm boxes, sound, Scratch blocks, and a few kinds of question.
'use strict';
const SVG = 'http://www.w3.org/2000/svg';
function fill(e, props, kids) {
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && !(e instanceof SVGElement) && typeof v !== 'object') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kids.flat(9).filter((k) => k !== null && k !== undefined && k !== false));
  return e;
}
// h('button.main', { onclick }, 'Play') makes one element. g('circle', {...}) does the same for a drawing.
function h(name, props, ...kids) { const [tag, ...cls] = name.split('.'); const e = document.createElement(tag); if (cls.length) e.className = cls.join(' '); return fill(e, props, kids); }
const g = (tag, props, ...kids) => fill(document.createElementNS(SVG, tag), props, kids);
const svg = (w, ht, props, ...kids) => g('svg', { viewBox: `0 0 ${w} ${ht}`, role: 'img', ...props }, ...kids);

const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (list) => list[int(0, list.length - 1)];
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a * b / gcd(a, b);
const round = (x, d = 0) => Number(x.toFixed(d));
const some = (n, one, many = one + 's') => `${n.toLocaleString('en-SG')} ${n === 1 ? one : many}`;
const until = (make, good, tries = 4000) => { let x; do { x = make(); } while (!good(x) && --tries); return x; };
const listOf = (a, and = 'and') => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${and} ${a.at(-1)}`);

// ---------------------------------------------------------------- the page
const ACTS = {}, stops = new Set();
const act = (id, what) => { ACTS[id] = what; };
const stopAll = () => { [...stops].forEach((f) => f()); stops.clear(); };
let ticks = new Set();
try { ticks = new Set(JSON.parse(localStorage.getItem('g0-ticks') || '[]')); } catch { /* the page works without it */ }

function unit({ id, lessons }) {
  const nav = document.querySelector('#lessons'), main = document.querySelector('#work');
  const built = new Map(), no = (i) => (/^unit/.test(id) ? `${id.slice(4)}.${i + 1}` : /^heat/.test(id) ? `HW${id.slice(4)}.${i + 1}` : `${i + 1}`); // 5.2 or HW3.1, as in the books
  const mark = () => nav.querySelectorAll('a').forEach((a, i) => {
    const all = lessons[i].acts, n = all.filter((x) => ticks.has(`${id}/${x}`)).length;
    a.querySelector('small').textContent = n ? `${n} of ${all.length} done` : some(all.length, 'activity', 'activities');
  });
  const done = (name) => {
    ticks.add(`${id}/${name}`); document.getElementById(name)?.classList.add('done'); mark();
    try { localStorage.setItem('g0-ticks', JSON.stringify([...ticks])); } catch { /* not saved */ }
  };
  function card(name) {
    const a = ACTS[name], say = h('p.say', { role: 'status' }), work = h('div.work');
    const refs = [['Textbook', a.book], ['Activities Book', a.ab]].filter((x) => x[1]).map(([k, v]) => h('span.ref', {}, h('b', {}, k), ' ', v));
    const box = h('section.act', { id: name, 'aria-labelledby': `t-${name}` },
      h('div.top', {}, h('h3', { id: `t-${name}` }, a.t), h('span.dots', { title: ['To begin', 'To think', 'To stretch'][a.dots - 1], role: 'img', 'aria-label': ['One dot: to begin', 'Two dots: to think', 'Three dots: to stretch'][a.dots - 1] }, '●'.repeat(a.dots)), h('span.tickmark', {}, 'Done')),
      refs.length ? h('p.refs', {}, refs) : null, ...[a.p].flat().filter(Boolean).map((p) => h('p', {}, p)), work, say);
    const api = {
      say(text, kind = '') { say.className = `say ${kind}`; say.replaceChildren(...[text].flat()); },
      win(text) { api.say(text, 'good'); done(name); },
      no(text) { api.say(text, 'no'); },
      data: () => new URLSearchParams(location.hash.slice(1)).get(name),
    };
    a.build(work, api);
    if (ticks.has(`${id}/${name}`)) box.classList.add('done');
    return box;
  }
  function show(n, target) {
    stopAll();
    lessons.forEach((l, i) => {
      if (i === n && !built.has(i)) {
        const sec = h('section.lesson', { id: `lesson-${i + 1}` }, h('h2', { tabIndex: -1 }, l.no === 0 ? l.t : `${no(i)}  ${l.t}`), l.p ? h('p', {}, l.p) : null);
        main.append(sec); built.set(i, sec);
        l.acts.forEach((x) => sec.append(card(x)));
        if (l.course) sec.append(h('p.more', {}, 'Want more? The ', h('a', { href: `https://computing.sg/bettercomputing/g0/#${l.course}` }, 'partner of this lesson on our G0 course'), ' has other questions on the same idea.'));
      }
      built.get(i)?.toggleAttribute('hidden', i !== n);
    });
    nav.querySelectorAll('a').forEach((a, i) => (i === n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    if (target) { const e = document.getElementById(target); e?.scrollIntoView(); e?.querySelector('h2, h3')?.setAttribute('tabindex', '-1'); e?.querySelector('h2, h3')?.focus({ preventScroll: true }); }
  }
  function go(first) {
    const name = location.hash.slice(1).split('=')[0], n = Number(name);
    if (n >= 1 && n <= lessons.length) return show(n - 1, first ? null : `lesson-${n}`);
    const i = lessons.findIndex((l) => l.acts.includes(name));
    show(Math.max(i, 0), i >= 0 ? name : null);
  }
  nav.append(...lessons.map((l, i) => h('a', { href: `#${i + 1}` }, h('b', {}, no(i)), h('span', {}, l.t, h('small')))));
  mark(); go(true);
  addEventListener('hashchange', () => go(false));
}

// ---------------------------------------------------------------- small parts
const btn = (text, onclick, cls = '') => h(`button${cls}`, { type: 'button', onclick }, text);
const row = (...kids) => h('div.btns', {}, ...kids);
// One choice out of a few. It returns the element, with .value.
function choose(label, options, value, onchange) {
  const box = h('div.choose', { role: 'group', 'aria-label': label }, h('span.lab', {}, label));
  const all = options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return btn(t, () => { set(v); onchange?.(v); }); });
  const set = (v) => { box.value = v; options.forEach((o, i) => all[i].setAttribute('aria-pressed', (Array.isArray(o) ? o[0] : o) === v)); };
  box.append(h('div.seg', {}, all)); set(value); box.set = set;
  return box;
}
const pickList = (label, options, value, onchange) => { const s = h('select', { onchange: () => onchange?.(s.value) }, options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return h('option', { value: v }, String(t)); })); s.value = value; return h('label.field', {}, h('span', {}, label), s); };
function slider(label, min, max, value, oninput, { step = 1, show = (v) => v } = {}) {
  const out = h('b', {}, String(show(value))), i = h('input', { type: 'range', min, max, step, value, oninput: () => { out.textContent = show(+i.value); oninput(+i.value); } });
  const e = h('label.field', {}, h('span', {}, label, ' ', out), i); e.input = i; return e;
}
const table = (heads, rows, cls = '') => h('div.scroll', {}, h(`table.t${cls}`, {}, h('thead', {}, h('tr', {}, heads.map((x) => h('th', { scope: 'col' }, x)))), h('tbody', {}, rows.map((r) => (r instanceof Node ? r : h('tr', {}, r.map((x) => h('td', {}, x))))))));

// Questions with numbers to type. make() gives { q, ask: [[label, answer]], hint(values), why }.
function numbers(work, api, make, { next = 'Another one' } = {}) {
  const area = h('div'); work.append(area);
  function fresh() {
    const x = make(), ins = x.ask.map(([label, , unit]) => { const i = h('input', { type: 'text', inputMode: 'decimal', autocomplete: 'off', size: 7 }); return [h('label.num', {}, label, ' ', i, unit ? ` ${unit}` : ''), i]; });
    const form = h('form.nums', { onsubmit: (e) => {
      e.preventDefault();
      const v = ins.map(([, i]) => (i.value.trim() === '' ? NaN : Number(i.value.replace(/[, ]/g, ''))));
      ins.forEach(([, i], k) => i.classList.toggle('bad', Math.abs(v[k] - x.ask[k][1]) > 0.0001 || Number.isNaN(v[k])));
      if (v.some(Number.isNaN)) return api.no('Type a number in every box.');
      if (v.every((n, k) => Math.abs(n - x.ask[k][1]) <= 0.0001)) { x.solved?.(); return api.win(x.why); }
      api.no(x.hint(v));
    } }, ins.map((i) => i[0]), h('button.main', {}, 'Check'));
    area.replaceChildren(...[x.q].flat(), form, row(btn(next, () => { api.say(''); fresh(); })));
  }
  fresh();
}
// Questions with one word or a short text to type. make() gives { q, label, ans, hint, why }. Capital letters and spaces do not matter.
function words(work, api, make, { next = 'Another one', goal = 1 } = {}) {
  const area = h('div'), tidy = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, ''); let streak = 0; work.append(area);
  function fresh() {
    const x = make(), i = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, size: Math.max(9, x.ans.length + 3) }); let missed = false;
    area.replaceChildren(...[x.q].flat(), h('form.nums', { onsubmit: (e) => {
      e.preventDefault(); const v = tidy(i.value); if (!v) return api.no('Type your answer first.');
      if (v !== tidy(x.ans)) { missed = true; streak = 0; return api.no(typeof x.hint === 'function' ? x.hint(v) : x.hint); }
      if (!missed) streak++; if (streak >= goal) return api.win(x.why + (goal > 1 ? ` That is ${streak} in a row.` : '')); api.say(`${x.why} ${goal - streak} more in a row.`, 'good'); fresh();
    } }, h('label.num', {}, `${x.label} `, i), h('button.main', {}, 'Check')), row(btn(next, () => { api.say(''); fresh(); })));
  }
  fresh();
}
// Statements to sort. items: [text, right bin, why]. n are shown each time.
function sorter(work, api, { bins, items, n = 6, end }) {
  const area = h('div'); work.append(area);
  function fresh() {
    const list = shuffle(items).slice(0, n); let left = list.length, first = 0;
    area.replaceChildren(h('ul.sort', {}, list.map(([text, right, why]) => {
      const note = h('p.note', { hidden: true }), li = h('li', {}, h('p', {}, text)); let tried = false;
      const all = bins.map((b, k) => btn(b, () => {
        if (li.classList.contains('ok')) return;
        note.hidden = false; note.textContent = k === right ? why : `Look again. ${why.split('. ')[0].replace(/\.$/, '')}.`;
        if (k !== right) { note.textContent = 'Not this one. Read the words once more, and try another.'; all[k].classList.add('miss'); tried = true; return; }
        li.classList.add('ok'); all[k].setAttribute('aria-pressed', 'true'); if (!tried) first++;
        if (!--left) api.win(`All sorted, ${first} of ${list.length} at the first try. ${end || ''}`);
      }));
      li.append(h('div.seg', {}, all), note); return li;
    })), items.length > n ? row(btn('Other ones', () => { api.say(''); fresh(); })) : row(btn('Start again', () => { api.say(''); fresh(); })));
  }
  fresh();
}

// ---------------------------------------------------------------- rhythms and sound
let ctx = null;
function sound(k, t) {
  const v = ctx.createGain(); v.connect(ctx.destination);
  const fade = (level, len) => { v.gain.setValueAtTime(level, t); v.gain.exponentialRampToValueAtTime(0.001, t + len); };
  if (k === 1) { // a clap: short noise
    const n = Math.floor(ctx.sampleRate * 0.13), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1300; fade(0.6, 0.13); s.connect(f); f.connect(v); s.start(t); return;
  }
  const o = ctx.createOscillator(); o.connect(v); o.start(t);
  if (k === 0) { o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(85, t + 0.16); fade(0.75, 0.24); o.stop(t + 0.25); } else { o.type = 'square'; o.frequency.value = 1500; fade(0.16, 0.04); o.stop(t + 0.05); }
}
// Plays rows of bits together, one sound for each row. onbeat(i) runs on every beat, and onbeat(-1) at the end.
function play(rows, onbeat, { bpm = 150, sounds = [0, 1, 2] } = {}) {
  stopAll();
  try { ctx = ctx || new AudioContext(); ctx.resume(); } catch { ctx = null; }
  let i = 0, timer = 0, next = performance.now(); const n = Math.max(...rows.map((r) => r.length));
  const stop = () => { clearTimeout(timer); stops.delete(stop); onbeat?.(-1); };
  const step = () => {
    if (i >= n) return stop();
    onbeat?.(i); if (ctx) rows.forEach((r, k) => { if (r[i] === '1') sound(sounds[k], ctx.currentTime + 0.01); });
    i++; next += 60000 / bpm; timer = setTimeout(step, Math.max(0, next - performance.now()));
  };
  stops.add(stop); step();
}
function playButton(text, rows, onbeat, options) {
  let on = false;
  const b = btn(text, () => { if (on) return stopAll(); play(rows(), (i) => { on = i >= 0; b.textContent = on ? 'Stop' : text; onbeat?.(i); }, options); });
  return b;
}
// A row of boxes, 8 to a line. With edit, each box is a button. .bits holds the 1s and 0s.
function beats(bits, { edit = false, colour = 0, label = '', numbers: nums = true, onchange, small = false } = {}) {
  const box = h(`div.beats.c${colour}${small ? '.small' : ''}`, { role: 'group', 'aria-label': label || 'Rhythm' });
  let cells = [];
  Object.defineProperty(box, 'bits', { get: () => bits, set: (v) => { bits = v; draw(); } });
  function draw() {
    if (cells.length !== bits.length) {
      cells = [...bits].map((_, i) => (edit ? h('button', { type: 'button', onclick: () => { bits = bits.slice(0, i) + (bits[i] === '1' ? '0' : '1') + bits.slice(i + 1); draw(); onchange?.(bits); } }) : h('span')));
      box.replaceChildren(...cells.map((c, i) => h('div', {}, c, nums ? h('i', {}, i + 1) : null)));
    }
    cells.forEach((c, i) => { c.className = `b${bits[i] === '1' ? ' on' : ''}`; if (edit) { c.setAttribute('aria-pressed', bits[i] === '1'); c.setAttribute('aria-label', `Beat ${i + 1}`); } else c.setAttribute('title', `Beat ${i + 1}: ${bits[i] === '1' ? 'strike' : 'rest'}`); });
  }
  box.now = (i) => cells.forEach((c, k) => c.classList.toggle('now', k === i));
  box.wrong = (list) => cells.forEach((c, k) => c.classList.toggle('wrong', list.includes(k)));
  draw(); return box;
}
const labelled = (label, e) => h('div.labelled', {}, h('span.lab', {}, label), e);

// ---------------------------------------------------------------- Scratch programs: 'd' a drum, 'r' a rest, ['repeat', n, [...]]
const D = 'd', Z = 'r', loop = (n, ...b) => ['repeat', n, b];
const bitsOf = (p) => p.map((x) => (x === D ? '1' : x === Z ? '0' : bitsOf(x[2]).repeat(x[1]))).join('');
const blocksIn = (p) => sum(p.map((x) => (typeof x === 'string' ? 1 : 1 + blocksIn(x[2]))));
// the blocks in the order in which they run, one for each beat
const order = (p, path = []) => p.flatMap((x, i) => (typeof x === 'string' ? [[...path, i].join('.')] : range(x[1]).flatMap(() => order(x[2], [...path, i]))));
const slot = (v) => h('span.slot', {}, String(v));
function program(p, tools) {
  const part = (list, path) => list.map((x, i) => {
    const at = [...path, i], extra = tools?.block?.(at, list, i) || null;
    if (typeof x === 'string') return h('div.bl.music', { 'data-at': at.join('.') }, ...(x === D ? ['play drum ', slot('Conga'), ' for ', slot(1), ' beats'] : ['rest for ', slot(1), ' beats']), extra);
    return h('div.bl.control', { 'data-at': at.join('.') }, h('div.head', {}, 'repeat ', tools?.count?.(x) || slot(x[1]), extra), h('div.inner', {}, part(x[2], at), tools?.add?.(x[2], at) || null), h('div.foot'));
  });
  const e = h('div.prog', {}, h('div.bl.flag', {}, 'when flag clicked'), part(p, []), tools?.add?.(p, []) || null);
  const all = () => e.querySelectorAll('[data-at]');
  e.now = (at) => all().forEach((b) => b.classList.toggle('now', b.dataset.at === at));
  return e;
}
// An editor for such a program. .prog is the program.
function builder(onchange) {
  const box = h('div.builder'), p = []; box.prog = p;
  const change = () => { draw(); onchange?.(p); };
  const small = (text, label, f) => h('button.mini', { type: 'button', 'aria-label': label, title: label, onclick: f }, text);
  function draw() {
    box.replaceChildren(program(p, {
      block: (at, list, i) => h('span.edit', {}, i ? small('↑', 'Move up', () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; change(); }) : null, small('×', 'Remove this block', () => { list.splice(i, 1); change(); })),
      count: (x) => h('span', {}, small('−', 'One fewer turn', () => { x[1] = Math.max(1, x[1] - 1); change(); }), slot(x[1]), small('+', 'One more turn', () => { x[1] = Math.min(12, x[1] + 1); change(); })),
      add: (list, at) => h('div.add', {}, h('span', {}, at.length ? 'Inside this loop:' : 'Add below:'), btn('+ drum', () => { list.push(D); change(); }), btn('+ rest', () => { list.push(Z); change(); }), at.length < 2 ? btn('+ repeat', () => { list.push(['repeat', 2, []]); change(); }) : null),
    }));
  }
  box.clear = () => { p.length = 0; change(); }; draw();
  box.now = (at) => box.firstChild.now(at);
  return box;
}

// ---------------------------------------------------------------- pictures made of squares
const SQ = '#8A97A6';
function pixels(bits, w, { size = 26, on = '#E4572E', edit, onchange, label = 'Picture', shade } = {}) {
  let v = [...bits]; const ht = v.length / w, box = h('div.pix', { role: 'group', 'aria-label': label, style: `--w:${w};--s:${size}px` });
  const cells = v.map((_, i) => (edit && (!edit.call || edit(i)) ? h('button', { type: 'button', 'aria-label': `Row ${Math.floor(i / w) + 1}, square ${i % w + 1}`, onclick: () => { v[i] = v[i] === '1' ? '0' : '1'; draw(); onchange?.(v.join('')); } }) : h('span')));
  const draw = () => cells.forEach((c, i) => { c.style.background = shade ? shade(v[i], i) : v[i] === '1' ? on : '#fff'; if (c.tagName === 'BUTTON') c.setAttribute('aria-pressed', v[i] === '1'); });
  Object.defineProperty(box, 'bits', { get: () => v.join(''), set: (x) => { v = [...x]; draw(); } });
  box.wrong = (list) => cells.forEach((c, i) => c.classList.toggle('wrong', list.includes(i)));
  box.append(...cells); draw(); box.rows = ht; return box;
}
const cut = (s, w) => range(s.length / w).map((i) => s.slice(i * w, i * w + w));
const differ = (a, b) => [...a].filter((x, i) => x !== b[i]).length;
