// Unit 3: A picture made of people. New pictures, numbers and votes. The students and their drawings are invented.
'use strict';

// Scratch blocks with a variable. say, set, change, repeat and if-else are drawn like the ones in the book.
const vb = (kind, ...x) => h(`div.bl.${kind}`, {}, ...x), vv = (n) => h('span.var', {}, n);
const vrepeat = (n, ...kids) => h('div.bl.control', {}, h('div.head', {}, 'repeat ', slot(n)), h('div.inner', {}, kids), h('div.foot'));

// ================================================================ lesson 1
act('row', {
  t: 'Turn one row', dots: 1, book: '“Try it” b, and puzzle 4: three rows from one', ab: '“The missing slips”',
  p: 'Here is one row of a picture. 1 is red, and 0 is white. Press the squares to make the new row.',
  build(work, api) {
    const area = h('div'); work.append(area); const ops = [['facing the other way', (b) => [...b].reverse().join('')], ['with the colours swapped', (b) => [...b].map((x) => (x === '1' ? '0' : '1')).join('')], ['facing the other way and with the colours swapped', (b) => [...b].reverse().map((x) => (x === '1' ? '0' : '1')).join('')]];
    function fresh() {
      const [text, f] = pick(ops), b = until(() => range(8).map(() => int(0, 1)).join(''), (x) => { const n = differ(x, '00000000'); return n > 1 && n < 7 && x !== [...x].reverse().join('') && x !== ops[2][1](x) && x !== '00110111'; }), want = f(b);
      const digits = h('span.code', {}, '00000000'), mine = pixels('00000000', 8, { size: 44, edit: true, label: 'The new row', onchange: (v) => { digits.textContent = v; } });
      const check = () => {
        if (mine.bits === want) return api.win(`Right. ${differ(b, want)} of the 8 digits changed. ${text.startsWith('with') ? 'When you swap the colours, every digit must change.' : 'A square keeps its digit when its partner on the other side has the same one.'}`);
        const i = [...want].findIndex((x, k) => x !== mine.bits[k]); api.no(`Look at square ${i + 1}. ${text.startsWith('with') ? `The old one is ${b[i]}.` : `Which square of the old row lands there? Count from the other end: it is square ${8 - i}, and it is ${b[7 - i]}.`}`);
      };
      area.replaceChildren(h('p', {}, 'The row: ', h('span.code', {}, b)), pixels(b, 8, { size: 44, label: 'The old row' }), h('p', {}, 'Make it again, ', h('b', {}, text), '. ', digits), mine, row(btn('Check', check, '.main'), btn('Another row', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('mirror', {
  t: 'Finish the pattern', dots: 2, book: '“Your turn” in Look wider: a mirror pattern', ab: '“Three wrong cards”',
  p: 'Many bead patterns are mirror pictures. The first part is done. Finish the rest, so that both sides of each line match.',
  build(work, api) {
    const area = h('div'); work.append(area); let ways = 1;
    function fresh() {
      api.say(''); const W = 14, H = 8, half = range(H).map(() => Array(W).fill(0));
      const rows = ways === 2 ? 4 : 8, all = shuffle(range(rows * 7)), seeds = all.slice(0, ways === 2 ? 3 : 5);
      seeds.forEach((s) => { let y = Math.floor(s / 7), x = s % 7; range(5).forEach(() => { half[y][x] = 1; if (int(0, 1)) x = Math.min(6, Math.max(0, x + pick([-1, 1]))); else y = Math.min(rows - 1, Math.max(0, y + pick([-1, 1]))); }); });
      const given = (i) => i % W < 7 && (ways === 1 || i < W * 4), want = range(W * H).map((i) => { const r = Math.floor(i / W), c = i % W; return half[ways === 2 && r > 3 ? 7 - r : r][c > 6 ? 13 - c : c]; }).join('');
      const start = [...want].map((b, i) => (given(i) ? b : '0')).join(''), p = pixels(start, W, { size: 34, on: '#C2417B', edit: (i) => !given(i), onchange: () => p.wrong([]) });
      [...p.children].forEach((c, i) => { if (i % W === 7) c.style.borderLeft = '3px solid #1B2A4B'; if (ways === 2 && Math.floor(i / W) === 4) c.style.borderTop = '3px solid #1B2A4B'; });
      const check = () => { const bad = range(W * H).filter((i) => p.bits[i] !== want[i]); p.wrong(bad.slice(0, 1)); bad.length ? api.no(`${bad.length === 1 ? 'One square does' : `${bad.length} squares do`} not match yet. One of them has a broken line around it.`) : api.win(`Every square matches. The maker needs to remember only ${ways === 1 ? 'half' : 'a quarter'} of the picture: ${ways === 1 ? 56 : 28} squares in place of 112. The rest is a rule.`); };
      area.replaceChildren(p, row(btn('Check', check, '.main'), btn('A new pattern', fresh)));
    }
    work.prepend(choose('Mirror lines', [[1, 'one'], [2, 'two']], 1, (v) => { ways = v; fresh(); })); fresh();
  },
});

// ================================================================ lesson 2
act('people', {
  t: 'You are a number', dots: 1, book: '“Do it”: five people in a row, and “Try it” a and b', ab: '“Five lamps”',
  p: 'Each person is worth the number on the shirt. A person who stands counts, and a person who sits does not.',
  build(work, api) {
    let n = 5, turn = 0; const area = h('div');
    const person = (up, worth) => svg(60, 118, { style: 'width:100%;max-width:84px', 'aria-label': `${worth}: ${up ? 'standing' : 'sitting'}` }, g('g', { transform: up ? '' : 'translate(0 38)' }, g('circle', { cx: 30, cy: 17, r: 12, fill: '#D9A066', stroke: '#1B2A4B', 'stroke-width': 2 }), g('rect', { x: 9, y: 31, width: 42, height: 36, rx: 9, fill: up ? '#0B7A75' : '#E4F3F1', stroke: '#1B2A4B', 'stroke-width': 2 }), g('text', { x: 30, y: 54, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: up ? '#fff' : '#1B2A4B' }, worth), up ? g('path', { d: 'M21 67V108M39 67V108', stroke: '#1B2A4B', 'stroke-width': 9 }) : g('path', { d: 'M18 70H46', stroke: '#1B2A4B', 'stroke-width': 8 })));
    function fresh() {
      const show = turn++ % 2 === 0, worth = range(n).map((i) => 2 ** (n - 1 - i)), target = until(() => int(3, 2 ** n - 2), (x) => ![41, 77, 130].includes(x)); let bits = show ? '0'.repeat(n) : target.toString(2).padStart(n, '0');
      const line = h('div', { style: `display:grid;grid-template-columns:repeat(${n},minmax(0,84px));gap:6px;align-items:end` }), input = h('input', { type: 'text', inputMode: 'numeric', size: 5, autocomplete: 'off', 'aria-label': 'The number' });
      const draw = () => line.replaceChildren(...worth.map((w, i) => (show ? h('button', { type: 'button', style: 'padding:2px', 'aria-pressed': 'false', 'aria-label': `Person worth ${w}, ${bits[i] === '1' ? 'standing' : 'sitting'}`, onclick: () => { bits = bits.slice(0, i) + (bits[i] === '1' ? '0' : '1') + bits.slice(i + 1); draw(); line.children[i].focus(); } }, person(bits[i] === '1', w)) : person(bits[i] === '1', w))));
      const check = () => {
        const parts = worth.filter((_, i) => bits[i] === '1'), v = show ? sum(parts) : Number(input.value);
        if (!show && !input.value.trim()) return api.no('Type a number.');
        if (v === target) return api.win(`${worth.filter((w) => target & w).join(' + ')} = ${target}. In bits: ${target.toString(2).padStart(n, '0')}.`);
        api.no(show ? `They show ${v}${parts.length > 1 ? ` (${parts.join(' + ')})` : ''}. You want ${target}. Begin with the largest person who still fits.` : `Add only the people who stand. ${parts.length} of them do.`);
      };
      area.replaceChildren(h('p', {}, show ? h('span', {}, 'Show ', h('span.big', {}, target), '. Press a person to make them stand or sit.') : 'Which number are they?'), line, show ? '' : h('div.nums', {}, input), row(btn('Check', check, '.main'), btn('Next', () => { api.say(''); fresh(); }))); draw();
    }
    work.append(choose('How many people', [[5, 'five'], [8, 'eight, a whole byte']], 5, (v) => { n = v; turn = 0; api.say(''); fresh(); }), area); fresh();
  },
});

act('mind', {
  t: 'The mind-reading cards', dots: 2, ab: 'The game “The mind-reading cards”',
  p: 'Think of a number from 1 to 31, and keep it secret. For each card, say if your number is on it.',
  build(work, api) {
    const area = h('div'); work.append(area); const on = (k) => range(31, 1).filter((x) => x >> k & 1);
    const card = (k, yes) => h('div.tile', { style: `padding:10px;${yes === undefined ? '' : yes ? 'background:#BFE3DF' : 'opacity:.55'}` }, h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:2px 8px;text-align:center;font-weight:600' }, on(k).map((x) => h('span', {}, x))));
    function read() {
      api.say(''); let k = 0, v = 0; const said = [];
      const next = () => {
        if (k === 5) { area.replaceChildren(h('p', {}, v ? 'You are thinking of ' : 'You said no five times. ', h('span.big', {}, v || ''), v ? '.' : 'Is your number really from 1 to 31?'), v ? h('p', {}, 'The learner of this trick needs no magic. Look at the first number on each card where you said yes: ', h('b', {}, range(5).filter((i) => v >> i & 1).map((i) => 2 ** i).join(' + ')), '.') : '', row(btn('Read my mind again', read), btn('Now I will read yours', guess, '.main'))); return; }
        const ans = (y) => () => { said.push(y); if (y) v += 2 ** k; k++; next(); };
        area.replaceChildren(h('p.lab', {}, `Card ${k + 1} of 5`), h('div', { style: 'max-width:330px' }, card(k)), row(btn('It is here', ans(true)), btn('Not here', ans(false))));
      }; next();
    }
    function guess() {
      api.say(''); const v = int(3, 30), input = h('input', { type: 'text', inputMode: 'numeric', size: 5, autocomplete: 'off', 'aria-label': 'The number' });
      const check = (e) => { e.preventDefault(); const x = Number(input.value); if (!input.value.trim() || Number.isNaN(x)) return api.no('Type a number.'); if (x === v) return api.win(`Yes, ${v}. You added ${range(5).filter((i) => v >> i & 1).map((i) => 2 ** i).join(' + ')}. The five cards are five bits: ${v.toString(2).padStart(5, '0')}, from the last card to the first. Now play it with somebody who does not know the trick.`); const i = range(5).find((k) => (x >> k & 1) !== (v >> k & 1)); api.no(x < 1 || x > 31 ? 'It is a number from 1 to 31.' : `${x} is ${x >> i & 1 ? '' : 'not '}on card ${i + 1}, and I said ${v >> i & 1 ? '“here”' : '“not here”'}.`); };
      area.replaceChildren(h('p', {}, 'I have a number. It is on the green cards, and not on the pale ones.'), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px' }, range(5).map((k) => h('div', {}, h('p.lab', { style: 'margin:0 0 4px' }, `Card ${k + 1}: ${v >> k & 1 ? 'here' : 'not here'}`), card(k, Boolean(v >> k & 1))))), h('form.nums', { onsubmit: check }, h('label.num', {}, 'Your number is ', input), h('button.main', {}, 'Check')), row(btn('Another number', guess), btn('Read my mind again', read)));
    }
    read();
  },
});

act('light', {
  t: 'Three small lights', dots: 2, book: 'Puzzle 8: colour',
  p: ['Each pixel of a screen has a red, a green and a blue light. Each light gets one byte, so it can be anything from 0 to 255.', 'Mix the colour on the left. First guess: which lights are on?'],
  build(work, api) {
    const v = [0, 0, 0]; let target; const mine = h('div'), want = h('div'), names = ['red', 'green', 'blue'], css = (c) => `rgb(${c.join(',')})`, look = 'height:120px;border-radius:12px;border:2px solid #1B2A4B;';
    const draw = () => { mine.style.cssText = `${look}background:${css(v)}`; want.style.cssText = `${look}background:${css(target)}`; };
    const s = names.map((n, i) => slider(n[0].toUpperCase() + n.slice(1), 0, 255, 0, (x) => { v[i] = x; draw(); }, { step: 5 }));
    function fresh() { api.say(''); target = until(() => range(3).map(() => pick([0, 130, 255])), (t) => new Set(t).size > 1 && t.some((x, i) => x !== v[i])); draw(); }
    const check = () => { const d = v.map((x, i) => x - target[i]), i = d.map(Math.abs).indexOf(Math.max(...d.map(Math.abs))); if (Math.abs(d[i]) <= 30) return api.win(`Close enough for most eyes. The real numbers are red ${target[0]}, green ${target[1]} and blue ${target[2]}. That is 3 bytes for one pixel.`); api.no(`There is too ${d[i] > 0 ? 'much' : 'little'} ${names[i]} light.`); };
    work.append(h('div.two', {}, h('div', {}, h('p.lab', {}, 'The colour to mix'), want), h('div', {}, h('p.lab', {}, 'Yours'), mine)), h('div.fields', {}, s), row(btn('Check', check, '.main'), btn('Another colour', fresh)), h('p', {}, 'Then try this: turn red and green up, and leave blue at 0. What would the same two colours make with paint?')); fresh();
  },
});

// ================================================================ lesson 3
act('budget', {
  t: 'A thousand bytes for one face', dots: 2, book: '“How sharp is sharp enough?” and “Do it”: walk backwards', ab: '“The same storage, three pictures”',
  p: 'You can choose two things: how many pixels, and how many bits for each pixel. We count only the pixels here, and we do not squeeze the file. A friend has 1,000 bytes left this month. Find the picture that you would send.',
  build(work, api) {
    let n = 8, bits = 8, far = false; const c = h('canvas', { width: 64, height: 64, role: 'img', 'aria-label': 'Kaya’s face, in the detail that you chose' }), out = h('div'), img = new Image();
    const draw = () => {
      const x = c.getContext('2d', { willReadFrequently: true }); const cost = n * n * bits / 8, k = 64 / n;
      if (img.complete && img.naturalWidth) {
        x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, 64, 64).data, top = 2 ** bits - 1;
        for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) { let s = 0; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) s += d[((r * k + a) * 64 + q * k + b) * 4]; const v = Math.round(Math.round(s / (k * k) / 255 * top) / top * 255); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(q * k, r * k, k, k); }
      }
      c.style.cssText = `width:${far ? 56 : 300}px;max-width:100%;image-rendering:pixelated;border:1px solid #8A97A6`;
      out.replaceChildren(h('p', {}, `${n} × ${n} pixels × ${bits === 1 ? '1 bit' : `${bits} bits`} ÷ 8`), h('p', {}, h('span.big', {}, cost.toLocaleString('en-SG')), ' bytes'), h('p', {}, `${some(2 ** bits, 'shade')} of grey`));
      if (cost > 1000) return api.say(`This costs ${cost.toLocaleString('en-SG')} bytes. It is too much for your friend.`);
      if (cost < 400) return api.say('This fits, and there are bytes left. Can you spend them on something that you can see?');
      api.win('This fits. There is another choice that costs exactly the same: 64 by 64 pixels with 1 bit, or 32 by 32 pixels with 4 bits. Look at both, close and far away. Which one is Kaya? People do not all choose the same.');
    };
    img.onload = draw; img.src = '../assets/face64.png';
    work.append(h('div.two', {}, h('div', { style: 'min-height:300px;display:grid;place-items:center' }, c), h('div', {}, choose('Pixels on each side', [8, 16, 32, 64], 8, (v) => { n = v; draw(); }), choose('Bits for each pixel', [1, 2, 4, 8], 8, (v) => { bits = v; draw(); }), choose('Look at it', [[false, 'close'], [true, 'from far away']], false, (v) => { far = v; draw(); }), out)));
  },
});

act('fit', {
  t: 'How many pictures fit?', dots: 2, book: '“Try it”, and puzzle 7: fill the memory', ab: '“Four screens”',
  build(work, api) {
    numbers(work, api, () => {
      const kind = int(0, 1);
      if (kind) { const n = pick([4, 5, 6, 8, 10]), w = pick([10, 20, 40, 50]); return { q: h('p', {}, `A picture is ${w} by ${w} pixels. You make it `, h('b', {}, `${n} times as wide and ${n} times as high`), '. How many times as many pixels does it have?'), ask: [['Times as many:', n * n]], hint: ([v]) => (v === n ? `It has ${n} times as many in each row. But there are also ${n} times as many rows.` : v === 2 * n ? `Both sides grow. Do not add ${n} and ${n}.` : `Try it with a picture of 1 by 1. How many pixels has a picture of ${n} by ${n}?`), why: `${n} × ${n} = ${n * n}. Both sides grow, so the cost grows twice.` }; }
      const [w, ht, f] = until(() => [pick([20, 40, 50, 100, 200]), pick([10, 20, 30, 50, 60]), pick([20, 25, 40, 50, 80])], ([a, b]) => a !== b && !(a === 100 && b === 80)), colour = int(0, 1), one = w * ht * (colour ? 3 : 1);
      return { q: h('p', {}, `A ${colour ? 'colour' : 'grey'} picture is ${w} pixels wide and ${ht} pixels high, with ${colour ? 'three bytes' : 'one byte'} for each pixel. A small camera has room for `, h('b', {}, (one * f).toLocaleString('en-SG')), ' bytes.'), ask: [['One picture:', one, 'bytes'], ['Pictures that fit:', f]], hint: ([a, b]) => (a === one ? `One picture is right. Now divide: how many times does ${one.toLocaleString('en-SG')} go into ${(one * f).toLocaleString('en-SG')}?` : colour && a === w * ht ? 'That is the number of pixels. How many bytes does each pixel need?' : b === f ? 'The number of pictures is right. Check the first box again.' : `Multiply the width by the height first. That gives ${(w * ht).toLocaleString('en-SG')} pixels.`), why: `${w} × ${ht}${colour ? ' × 3' : ''} = ${one.toLocaleString('en-SG')} bytes, and ${f} of these fill the camera.` };
    });
  },
});

// ================================================================ lesson 4
act('tracer', {
  t: 'Be the computer', dots: 2, book: '“Try it” a and b, and puzzle 6: only one lap', ab: '“Set or change?” and “Are there enough stickers?”',
  p: 'Write the value after every step. If the table and the program disagree, the first wrong row tells you where to look.',
  build(work, api) {
    const area = h('div'); work.append(area);
    function fresh() {
      api.say(''); const name = pick(['stars', 'coins', 'eggs', 'keys']), kind = int(0, 2), turns = int(3, 4), a = kind === 1 ? int(2, 3) : int(4, 30), c = kind === 1 ? null : pick([3, 4, 6, 7, -1, -2]), e = kind === 2 ? pick([1, -1, 2].filter((x) => x + c)) : null;
      const rows = [[`set ${name} to ${a}`, a]]; let v = a; range(turns).forEach((i) => { v += c === null ? v : c; rows.push([`turn ${i + 1}: change by ${c === null ? name : c}`, v]); if (e !== null) { v += e; rows.push([`turn ${i + 1}: change by ${e}`, v]); } }); if (Math.min(...rows.map((r) => r[1])) < 0) return fresh();
      const inner = [vb('data', 'change ', vv(name), ' by ', c === null ? vv(name) : slot(c)), e !== null ? vb('data', 'change ', vv(name), ' by ', slot(e)) : null];
      const prog = h('div.prog', {}, vb('flag', 'when flag clicked'), vb('data', 'set ', vv(name), ' to ', slot(a)), vrepeat(turns, inner), vb('looks', 'say ', vv(name)));
      const ins = rows.map((r) => h('input', { type: 'text', inputMode: 'numeric', size: 4, autocomplete: 'off', 'aria-label': r[0], style: 'width:86px' }));
      const form = h('form', { onsubmit: (ev) => {
        ev.preventDefault(); const bad = rows.findIndex((r, i) => ins[i].value.trim() === '' || Number(ins[i].value.replace('−', '-')) !== r[1]); ins.forEach((x, i) => x.classList.toggle('bad', i === bad));
        if (bad < 0) return api.win(`Every row is right. It says ${v}.${c === null ? ' The number doubles on every turn, because it adds itself.' : ''}`);
        api.no(`${bad ? `The first ${bad === 1 ? 'row is' : `${bad} rows are`} right. ` : ''}Look at “${rows[bad][0]}”. ${bad ? `The value before it is ${rows[bad - 1][1]}.` : '“set” puts in a new value.'}${c === null && bad ? ` “change ${name} by ${name}” adds that same value.` : ''}`);
      } }, table(['After this step', name], rows.map((r, i) => [r[0], ins[i]]), '.tight'), row(h('button.main', {}, 'Check'), btn('Another program', fresh)));
      area.replaceChildren(h('div.two', {}, prog, form));
    }
    fresh();
  },
});

act('mend', {
  t: 'Mend the question', dots: 2, book: '“A bug before the show” and puzzle 5: the lift',
  p: 'The program counts correctly, and its question is wrong. Change the sign or the number, and then test it. Scratch has <, = and >. It has no sign for “or fewer”.',
  build(work, api) {
    const cases = [
      () => { const e = int(6, 14); return { v: 'cups', say: ['Buy more', 'Enough'], want: (x) => x <= e, text: `The screen must say “Buy more” when ${e} cups or fewer are left.`, op: '<', n: e, e }; },
      () => { const e = int(15, 28); return { v: 'people', say: ['Full', 'Come in'], want: (x) => x >= e, text: `The room may hold ${e} people. The screen must say “Full” when ${e} or more are inside.`, op: '>', n: e, e }; },
      () => { const e = int(20, 60); return { v: 'points', say: ['You win', 'Play on'], want: (x) => x >= e, text: `A player wins with ${e} points or more.`, op: '=', n: e, e }; },
      () => { const e = int(5, 9); return { v: 'minutes', say: ['Hurry', 'Take your time'], want: (x) => x < e, text: `The screen must say “Hurry” when fewer than ${e} minutes are left.`, op: '<', n: e + 1, e }; }];
    const area = h('div'); work.append(area); let k = 0;
    function fresh() {
      api.say(''); const x = cases[k++ % cases.length](); let op = x.op, n = x.n; const out = h('div'), prog = h('div'), asks = (v) => (op === '<' ? v < n : op === '>' ? v > n : v === n);
      const draw = () => { out.replaceChildren(); prog.replaceChildren(h('div.prog', {}, h('div.bl.control', {}, h('div.head', {}, 'if ', h('span.cond', {}, vv(x.v), ` ${op} `, slot(n)), ' then'), h('div.inner', {}, vb('looks', 'say ', slot(x.say[0]))), h('div.head', {}, 'else'), h('div.inner', {}, vb('looks', 'say ', slot(x.say[1]))), h('div.foot')))); };
      const num = slider('The number', Math.max(0, x.e - 4), x.e + 4, n, (v) => { n = v; draw(); });
      const test = () => {
        const tests = [x.e - 3, x.e - 1, x.e, x.e + 1, x.e + 5], bad = tests.filter((v) => asks(v) !== x.want(v));
        out.replaceChildren(table([x.v, 'It says', 'We want'], tests.map((v) => { const r = h('tr', {}, h('td', {}, v), h('td', {}, x.say[asks(v) ? 0 : 1]), h('td', {}, x.say[x.want(v) ? 0 : 1])); if (asks(v) !== x.want(v)) r.className = 'miss'; return r; }), '.tight'));
        bad.length ? api.no(`It is wrong for ${listOf(bad)}. ${bad.includes(x.e) ? `The edge is ${x.e}. What should happen exactly there?` : 'Which way does the sign point?'}`) : api.win(`All five tests are right. “${x.v} ${op} ${n}” does the job, because these are whole numbers. The test on the edge, ${x.e}, is the one that found the bug.`);
      };
      area.replaceChildren(h('p', {}, h('b', {}, x.text)), h('div.two', {}, h('div', {}, prog, choose('The sign', ['<', '=', '>'], op, (v) => { op = v; draw(); }), num), h('div', {}, row(btn('Test it', test, '.main'), btn('Another program', fresh)), out))); draw();
    }
    fresh();
  },
});

// ================================================================ lesson 5
const VOTES = { // [who, meaning, picture of 5 by 5]
  start: [['circle', '0111010001100011000101110'], ['cross', '1000101010001000101010001']],
  test: [['Aisha', 'circle', '0111010001100011001101110', 'large'], ['Ben', 'cross', '0000001010001000101000000', 'small'], ['Chitra', 'circle', '0111110001100010100100110', 'large'], ['Dan', 'cross', '1000101010001100101010001', 'large'], ['Elly', 'cross', '0010000100111110010000100', 'a plus sign'], ['Farah', 'cross', '0000000101000100010100000', 'small'],
    ['Guo', 'circle', '0000001110010100111000000', 'small'], ['Hema', 'circle', '0000000100010100010000000', 'small'], ['Isaac', 'circle', '0000001100010100110000000', 'small'], ['Jia', 'circle', '0111011111111111111101110', 'filled in'], ['Kamal', 'circle', '0111011111111110111000000', 'filled in'], ['Lea', 'circle', '0000001110011100111000000', 'filled in']],
};
act('teach', {
  t: 'Teach it to read a vote', dots: 2, book: '“Try it”, “Do it”, and puzzle 9: L or T?', ab: '“Plus or minus?” and “I am not sure”',
  p: ['On these slips, a circle means yes and a cross means no. The learner compares a slip with every example, counts the squares that differ, and takes the closest. It begins with only two examples.', 'You may add three more. Draw them, give each a label, and test the learner on twelve votes.'],
  build(work, api) {
    let ex = VOTES.start.map((x) => [...x]), care = false, tests = 0; const list = h('div.fields', { style: 'align-items:start' }), out = h('div'), pen = pixels('0'.repeat(25), 5, { size: 40, on: '#0B7A75', edit: true, label: 'Your drawing' });
    const read = (s) => { const best = (l) => Math.min(99, ...ex.filter((x) => x[0] === l).map((x) => differ(x[1], s))), a = best('circle'), b = best('cross'); return [a === b || (care && Math.abs(a - b) < 3) ? 'not sure' : a < b ? 'circle' : 'cross', a, b]; };
    const draw = () => list.replaceChildren(...ex.map((x, i) => h('div', {}, pixels(x[1], 5, { size: 20, on: '#0B7A75', label: x[0] }), h('div', { style: 'font-size:15px' }, x[0]), i > 1 ? h('button.mini', { type: 'button', 'aria-label': 'Remove this example', onclick: () => { ex.splice(i, 1); out.replaceChildren(); draw(); } }, '×') : null)));
    const add = (l) => () => { if (ex.length >= 5) return api.no('You have added three. Remove one first.'); if (!pen.bits.includes('1')) return api.no('Draw something first.'); ex.push([l, pen.bits]); pen.bits = '0'.repeat(25); out.replaceChildren(); api.say(''); draw(); };
    const test = () => {
      tests++; const res = VOTES.test.map((v) => [v, read(v[2])]), right = (f) => res.filter(([v, r]) => f(v) && r[0] === v[1]).length, n = right(() => true), wrong = res.filter(([v, r]) => r[0] !== v[1] && r[0] !== 'not sure').length, groups = [...new Set(VOTES.test.map((v) => v[3]))];
      out.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;margin:12px 0' }, res.map(([v, [r, a, b]]) => h('div.tile', { style: `padding:9px;${r === v[1] ? '' : r === 'not sure' ? 'background:#FFF8E7' : 'background:#FDECEE'}` }, pixels(v[2], 5, { size: 17, label: `${v[0]} drew a ${v[1]}` }), h('div', { style: 'font-size:15px;line-height:1.35' }, h('b', {}, v[0]), h('br'), `${r === v[1] ? '✓' : r === 'not sure' ? '?' : '✗'} ${r}`, h('br'), `${a} and ${b}`)))),
        h('p', { style: 'font-size:15.5px' }, 'The two numbers are the squares that differ from the closest circle and from the closest cross.'), table(['How they draw', 'Read correctly'], groups.map((k) => [k, `${right((v) => v[3] === k)} of ${VOTES.test.filter((v) => v[3] === k).length}`]), '.tight'));
      if (n >= 11) return api.win(`${n} of 12 are right. Your examples now look like the people who vote. Did you copy a slip from the test? Then try the learner on a slip that a friend draws, because it has already seen these.`);
      api.no(`${n} of 12 are right${care ? `, and ${wrong} are read wrongly` : ''}. ${tests === 1 ? 'Look at the table. For which people does it fail? They did nothing wrong.' : 'Which way of drawing is still missing from your examples?'}`);
    };
    draw(); work.append(h('p.lab', {}, 'The examples'), list, h('div.two', {}, h('div', {}, h('p.lab', {}, 'Draw an example'), pen, row(btn('Add it as a circle', add('circle')), btn('Add it as a cross', add('cross')))), h('div', {}, choose('When both are nearly as close', [[false, 'still answer'], [true, 'say “not sure”']], false, (v) => { care = v; out.replaceChildren(); }), row(btn('Test on 12 votes', test, '.main'), btn('Start again', () => { ex = VOTES.start.map((x) => [...x]); tests = 0; out.replaceChildren(); api.say(''); draw(); })))), out);
  },
});

// ================================================================ lesson 6
act('seconds', {
  t: 'The three-second test', dots: 1, book: '“Do it”: show it for three seconds', ab: '“How few squares are enough?”',
  p: 'Draw a picture. Then hand the screen to somebody who has not seen it. It shows the picture for three seconds and hides it. Write down their exact words.',
  build(work, api) {
    const N = 10, p = pixels('0'.repeat(N * N), N, { size: 36, edit: true, label: 'Your picture' }), stage = h('div', {}, p), log = []; let secs = 3, timer = 0; const words = h('input', { type: 'text', maxLength: 60, style: 'width:100%', 'aria-label': 'Their exact words', placeholder: 'Their exact words' }), out = h('div'), n = h('p.big');
    const stop = () => { clearTimeout(timer); stage.style.visibility = ''; n.textContent = ''; stops.delete(stop); };
    const show = () => {
      if (!p.bits.includes('1')) return api.no('Draw something first.');
      stopAll(); stops.add(stop); stage.style.visibility = 'hidden'; let k = 3; const count = () => { if (k) { n.textContent = `Ready: ${k--}`; timer = setTimeout(count, 700); } else { n.textContent = ''; stage.style.visibility = ''; timer = setTimeout(() => { stage.style.visibility = 'hidden'; n.textContent = 'What did you see?'; words.focus(); }, secs * 1000); } }; count();
    };
    const save = () => { if (!words.value.trim()) return api.no('Write down what they said.'); log.push([log.length + 1, words.value.trim(), p.bits]); words.value = ''; stop(); out.replaceChildren(table(['Viewer', 'What they said', 'Your picture then'], log.map(([a, b, c]) => [a, b, pixels(c, N, { size: 9 })])));
      log.length < 3 ? api.say(`${log.length === 1 ? 'One viewer' : 'Two viewers'} so far. Did they see what you meant? Change one thing, and find somebody new.`) : api.win('Three viewers. Compare the first words with the last ones. Which change helped the most?'); };
    work.append(h('div.two', {}, h('div', {}, stage), h('div', {}, n, choose('Show it for', [[1, '1 second'], [3, '3 seconds'], [6, '6 seconds']], 3, (v) => { secs = v; }), row(btn('Show and hide', show, '.main'), btn('Back to my picture', stop), btn('Clear', () => { p.bits = '0'.repeat(N * N); })), h('p', {}, 'Do not ask, “Do you like it?” Ask, “What did you see?”'), words, row(btn('Save their words', save)))), out);
  },
});

act('three', {
  t: 'May I, is it true, is it kind?', dots: 2, book: '“Three different questions” and “Try it”', ab: '“Which question fails?”',
  p: 'A picture can pass one question and fail another. For each picture, press every question that it fails. If it is fine, press nothing.',
  build(work, api) {
    const Q = ['May I use it?', 'Is it true?', 'Is it kind?'], cases = [
      ['A photo from a newspaper’s website, for the front of your class booklet. The photo is real, and everybody in it looks happy.', [1, 0, 0], 'Somebody took this photo and owns it. Ask, or take your own.'],
      ['Your own photo of an empty field, with the words “Nobody came to our fair”. You took it an hour before the fair began.', [0, 1, 0], 'The photo is yours, and it is real. The words make it say something false.'],
      ['Your own photo of a friend who is crying after a match. Your friend has not seen it.', [1, 0, 1], 'You took it, but your friend is in it, and did not agree. It may also hurt.'],
      ['A drawing by your sister. She said yes, and her name is under it.', [0, 0, 0], 'She agreed, she gets credit, and a drawing does not claim to be a photo.'],
      ['An AI picture of a flooded canteen, sent to the class as “Look, this happened today!”', [0, 1, 1], 'It never happened, and it can frighten people.'],
      ['A map with a licence that says “free to use, with credit”. You left out the name of the maker.', [1, 0, 0], 'The licence asks for one thing, and you did not do it. Add the name, and all is well.'],
      ['A photo of your class’s robot. You all built it, you all agreed, and the words say what it can do.', [0, 0, 0], 'Everybody agreed, and the words are true.'],
      ['A chart that you copied from a friend’s project and put your own name on.', [1, 1, 0], 'It is your friend’s work, and your name on it says something false.'],
      ['A real baby photo of a teacher, found online, for a guessing game. Nobody has asked the teacher.', [1, 0, 1], 'Ask first. The teacher may laugh, or may not want it at all.']];
    const area = h('div'); work.append(area); let bag = [], ok = 0;
    function fresh() {
      api.say(''); if (!bag.length) bag = shuffle(cases); const [text, fail, why] = bag.pop(), on = [0, 0, 0];
      const all = Q.map((q, i) => { const b = btn(`Fails: ${q}`, () => { on[i] ^= 1; b.setAttribute('aria-pressed', !!on[i]); }); b.setAttribute('aria-pressed', 'false'); return b; });
      const check = () => { const i = fail.findIndex((x, k) => x !== on[k]); if (i < 0) { ok++; return ok >= 4 ? api.win(why) : api.say(why, 'good'); } api.no(fail[i] ? `Think again about “${Q[i]}”. ${['Who made it, who is in it, and what did they say?', 'Do the picture and the words together tell you what really happened?', 'How would the people in it, or the people who see it, feel?'][i]}` : `“${Q[i]}” is not the problem here. Read the text once more.`); };
      area.replaceChildren(h('div.msg', {}, text), row(...all), row(btn('Check', check, '.main'), btn('Next picture', fresh)));
    }
    fresh();
  },
});

unit({ id: 'unit3', lessons: [
  { t: 'Be the pixels', course: 'cards-1', acts: ['row', 'mirror'], p: h('span', {}, 'The game with two groups has a partner too: ', h('a', { href: '../cards/' }, 'the secret card show'), '. You can hide the picture there, find a shorter code, and make three pictures that move. The partner of “The helpers at the edge” in the Activities Book is ', h('a', { href: '../unit1/#square' }, 'Find the damaged bit'), ' in Unit 1.') },
  { t: 'More than two colours', course: 'cards-2', acts: ['people', 'mind', 'light'] },
  { t: 'How sharp is sharp enough?', course: 'cards-3', acts: ['budget', 'fit'] },
  { t: 'A bug before the show', course: 'cards-4', acts: ['tracer', 'mend'] },
  { t: 'Teach it to read a tick', course: 'cards-5', acts: ['teach'] },
  { t: 'Is this picture all right to use?', course: 'cards-6', acts: ['seconds', 'three'] },
] });
