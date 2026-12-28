// Unit 7: It cannot say my name. The machines, the numbers and the people are invented, except the sizes of the balls.
'use strict';
const INKS = ['#0B7A75', '#E4572E', '#6A2FB5', '#B98300'], bell = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
// the k nearest points vote. points: { x, y, c }, with x and y on scales of the same size. With equal votes, the nearest of these points decides.
function nearest(list, x, y, k) { return [...list].map((p) => [p, Math.hypot(p.x - x, p.y - y)]).sort((a, b) => a[1] - b[1]).slice(0, k); }
function vote(list, x, y, k) { const n = nearest(list, x, y, k), c = {}; n.forEach(([p]) => { c[p.c] = (c[p.c] || 0) + 1; }); const m = Math.max(...Object.values(c)); return Number(n.find(([p]) => c[p.c] === m)[0].c); }
const mark = (c, x, y, s = 6, extra = {}) => { const p = { fill: INKS[c], stroke: '#fff', 'stroke-width': 1, ...extra }; return c === 0 ? g('circle', { cx: x, cy: y, r: s, ...p }) : c === 1 ? g('rect', { x: x - s, y: y - s, width: 2 * s, height: 2 * s, ...p }) : c === 2 ? g('path', { d: `M${x} ${y - s * 1.25}L${x + s * 1.2} ${y + s}H${x - s * 1.2}Z`, ...p }) : g('path', { d: `M${x} ${y - s * 1.3}L${x + s * 1.3} ${y}L${x} ${y + s * 1.3}L${x - s * 1.3} ${y}Z`, ...p }); };
// a chart from 0 to 10 on both sides
function chart(points, { names, xl, yl, under = [], over = [], onpress, label, xt = (v) => v, yt = (v) => v }) {
  const X = (v) => 46 + v * 40, Y = (v) => 316 - v * 29, s = svg(470, 366, { class: 'fig', style: `max-width:560px;${onpress ? 'cursor:crosshair;touch-action:manipulation' : ''}`, 'aria-label': label || `A chart with ${some(points.length, 'point')}. Across: ${xl}. Up: ${yl}.` });
  const put = (o) => o.map((f) => f(X, Y));
  s.append(...put(under).flat(9), ...range(11).flatMap((i) => [g('path', { d: `M${X(i)} ${Y(0)}V${Y(10)}M${X(0)} ${Y(i)}H${X(10)}`, stroke: '#D5DDE4', 'stroke-width': 1 }), i % 2 ? '' : g('text', { x: X(i), y: Y(0) + 17, 'text-anchor': 'middle', 'font-size': 12 }, xt(i)), i % 2 ? '' : g('text', { x: X(0) - 7, y: Y(i) + 4, 'text-anchor': 'end', 'font-size': 12 }, yt(i))]), g('path', { d: `M${X(0)} ${Y(10)}V${Y(0)}H${X(10)}`, fill: 'none', stroke: '#1B2A4B', 'stroke-width': 2 }), g('text', { x: X(5), y: 352, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 600 }, xl), g('text', { x: 46, y: 15, 'font-size': 13.5, 'font-weight': 600 }, yl), ...points.map((p) => mark(p.c, X(p.x), Y(p.y))), ...put(over).flat(9));
  if (onpress) s.addEventListener('click', (e) => { const r = s.getBoundingClientRect(), f = 470 / r.width, x = ((e.clientX - r.left) * f - 46) / 40, y = (316 - (e.clientY - r.top) * f) / 29; if (x >= 0 && x <= 10 && y >= 0 && y <= 10) onpress(x, y); });
  return h('div', {}, s, names ? h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px 16px;font-size:15.5px' }, names.map((n, i) => h('span', {}, svg(18, 18, { style: 'width:18px;vertical-align:-3px', 'aria-hidden': 'true' }, mark(i, 9, 9, 6)), ' ', n))) : null);
}

// ------------------------------------------------ 1 Fourteen names
act('refute', {
  t: 'Find the two that do not fit', dots: 2, book: '“Which two names show best that Hafiz is wrong?”',
  p: 'A canteen has a machine that takes orders by voice. Today, it heard 13 words. People have ideas about its mistakes. For each idea, choose two words that show together that the idea is wrong.',
  build(work, api) {
    const W = [['rice', 1, 5200], ['egg', 1, 3600], ['coffee', 1, 4400], ['chicken', 1, 4700], ['noodles', 1, 3900], ['orange juice', 1, 3100], ['strawberry', 1, 2100], ['kueh', 0, 6], ['laksa', 0, 14], ['rojak', 0, 8], ['thosai', 0, 3], ['murtabak', 0, 5], ['chwee kueh', 0, 2]];
    const H = [['Long words are harder.', (w) => w.replace(' ', '').length >= 7, 'long'], ['An order of two words is harder than one word.', (w) => w.includes(' '), 'made of two words'], ['Words that end with a, e, i, o or u are harder.', (w) => /[aeiou]$/.test(w), 'ending with one of these letters']]; let k = 0, sel = []; const area = h('div'); work.append(area);
    const draw = () => area.replaceChildren(h('p', {}, h('b', {}, `Idea ${k + 1} of 3: “${H[k][0]}”`)), h('div.cards', {}, W.map(([w, ok]) => h('button', { type: 'button', 'aria-pressed': sel.includes(w), onclick: () => { sel = sel.includes(w) ? sel.filter((x) => x !== w) : [...sel, w].slice(-2); draw(); } }, w, h('br'), h('small', {}, ok ? '✓ right' : '✗ wrong')))), row(btn('Check', check, '.main')));
    const check = () => {
      if (sel.length < 2) return api.no('Choose two words.'); const [, f, n] = H[k], r = sel.map((w) => [w, f(w), W.find((x) => x[0] === w)[1]]), a = r.find((x) => x[1] && x[2]), b = r.find((x) => !x[1] && !x[2]);
      if (!a && !b) return api.no('Both words fit the idea. You look for words that do not fit.'); if (!a) return api.no(`“${b[0]}” is a good one. It is not ${n}, and still it goes wrong. Now find one that is ${n}, and is right.`); if (!b) return api.no(`“${a[0]}” is a good one. It is ${n}, and still it is right. Now find one that is not ${n}, and goes wrong.`);
      const t = `Yes. “${a[0]}” is ${n}, and it is right. “${b[0]}” is not, and it goes wrong. So this cannot be the reason.`; sel = []; if (++k < 3) { draw(); return api.say(t, 'good'); }
      area.replaceChildren(h('p', {}, 'Then the company shows this page:'), table(['Word', 'Recordings in the training', 'Today'], [...W].sort((x, y) => y[2] - x[2]).map(([w, ok, c]) => [w, c.toLocaleString('en-SG'), ok ? 'right' : 'wrong']), '.tight')); api.win(`${t} The machine has learned from thousands of recordings of some words, and from only a few of others. People order all of them every day.`);
    }; draw();
  },
});

act('hide', {
  t: 'What does one number hide?', dots: 2, book: '“What one number can hide”, and puzzle 4', p: 'A company shows only the total. You have found the numbers for the large group. Work out the rest.',
  build(work, api) {
    numbers(work, api, () => {
      const [what, a, b] = pick([['A machine reads house numbers', 'printed numbers', 'numbers painted by hand'], ['A machine names plants', 'photos in sunlight', 'photos in the shade'], ['A machine writes down what people say', 'adults', 'children'], ['A machine reads bus tickets', 'new tickets', 'folded tickets']]), n = int(6, 12) * 40, small = int(2, 5) * 10, big = n - small, rb = big - int(2, 9), rs = Math.round(small * (0.2 + Math.random() * 0.3)), pc = Math.round((rb + rs) / n * 100);
      return { q: [h('p', {}, `${what}. The poster says: “${rb + rs} of ${n} are right. That is about ${pc} of 100!”`), table(['', 'Tested', 'Right'], [[a, big, rb], [b, '?', '?'], ['together', n, rb + rs]], '.tight')], ask: [[`${b[0].toUpperCase() + b.slice(1)}, tested:`, small], ['Right:', rs], ['Wrong:', small - rs]], hint: ([x, y]) => (x !== small ? `All together, there are ${n}. ${big} belong to the large group.` : y !== rs ? `${rb + rs} are right all together, and ${rb} of them are in the large group.` : 'Tested, take away right.'), why: `Only ${rs} of ${small} are right for ${b}. That is ${rs * 2 < small ? 'less than' : rs * 2 === small ? 'exactly' : 'about'} half. The total looks good because the other group is so much larger.` };
    });
  },
});

// ------------------------------------------------ 2 A sound is two numbers
act('neighbours', {
  t: 'Where do the voters disagree?', dots: 2, book: 'The star on the chart, and “Try it”',
  p: ['A machine knows three sounds of a band. Press anywhere on the chart to make a new sound. The nearest points vote.', 'Find a place where 1 voter and 3 voters give different answers. Then find a place where 3 and 5 disagree.'],
  build(work, api) {
    const names = ['drum', 'bell', 'shaker'], C = [[3, 3], [5.6, 6.6], [7.4, 3.2]]; let P, at, k; const found = new Set(), area = h('div.two'); work.append(area);
    const seg = choose('How many may vote?', [[1, 'k = 1'], [3, 'k = 3'], [5, 'k = 5']], 3, (v) => { k = v; draw(); }); k = 3;
    const fresh = () => { P = until(() => C.flatMap(([x, y], c) => range(6).map(() => ({ x: x + bell() * 1.15, y: y + bell() * 1.15, c }))), (l) => { if (l.some((p) => p.x < 0.4 || p.x > 9.6 || p.y < 0.4 || p.y > 9.6) || l.some((p, i) => l.some((q, j) => j < i && Math.hypot(p.x - q.x, p.y - q.y) < 0.35))) return false; let a = 0, b = 0; for (let x = 0.5; x < 10; x += 0.5) for (let y = 0.5; y < 10; y += 0.5) { const v = [1, 3, 5].map((n) => vote(l, x, y, n)); if (v[0] !== v[1]) a++; if (v[1] !== v[2]) b++; } return a > 14 && b > 9; }); at = null; found.clear(); };
    const press = (x, y) => {
      at = [x, y]; draw(); const v = [1, 3, 5].map((n) => vote(P, x, y, n)); if (v[0] !== v[1]) found.add('a'); if (v[1] !== v[2]) found.add('b');
      if (found.size === 2) return api.win('You have found both. The same sound, the same points, and still another answer. Nobody measured anything wrong. Somebody only chose another k. So people decide more than it seems.');
      if (v[0] !== v[1]) return api.say('Here, 1 and 3 disagree. Now find a place where 3 and 5 disagree.', 'good'); if (v[1] !== v[2]) return api.say('Here, 3 and 5 disagree. Now find a place where 1 and 3 disagree.', 'good');
      api.say(Math.min(...P.map((p) => Math.hypot(p.x - x, p.y - y))) > 2.2 ? 'All of them agree, although this sound is far away from every point. The machine cannot say “I don’t know”.' : 'All of them agree here. Look between the groups, or beside a lonely point.');
    };
    const draw = () => {
      const near = at ? nearest(P, ...at, k) : [], over = at ? [(X, Y) => [near.map(([p]) => g('path', { d: `M${X(at[0])} ${Y(at[1])}L${X(p.x)} ${Y(p.y)}`, stroke: '#1B2A4B', 'stroke-width': 1.5 })), near.map(([p]) => g('circle', { cx: X(p.x), cy: Y(p.y), r: 11, fill: 'none', stroke: '#1B2A4B', 'stroke-width': 2 })), g('text', { x: X(at[0]), y: Y(at[1]) + 9, 'text-anchor': 'middle', 'font-size': 27, fill: '#1B2A4B' }, '★')]] : [];
      area.replaceChildren(chart(P, { names, xl: 'length', yl: 'pitch', over, onpress: press }), h('div', {}, seg, at ? table(['Voters', 'The machine says'], [1, 3, 5].map((n) => [`k = ${n}`, names[vote(P, ...at, n)]]), '.tight') : h('p', {}, 'Press on the chart.'), h('div', {}, slider('Length', 0, 10, at ? round(at[0], 1) : 5, (v) => { clearTimeout(area.t); area.t = setTimeout(() => press(v, at?.[1] ?? 5), 350); }, { step: 0.1 }), slider('Pitch', 0, 10, at ? round(at[1], 1) : 5, (v) => { clearTimeout(area.t); area.t = setTimeout(() => press(at?.[0] ?? 5, v), 350); }, { step: 0.1 })), row(btn('Other sounds', () => { fresh(); api.say(''); draw(); }))));
    };
    fresh(); draw();
  },
});

act('votes', {
  t: 'Count the votes', dots: 1, book: 'Puzzles 3 and 8', p: 'The nearest points stand in a row, and the closest one comes first. Only the first k may vote.',
  build(work, api) {
    const area = h('div'); let streak = 0; work.append(area);
    function fresh() {
      const S = shuffle([['cat', 'dog', 'bird'], ['bus', 'car', 'lorry'], ['mango', 'papaya', 'apple']])[0], l = range(7).map(() => pick(S)), k = pick([1, 3, 3, 5, 5, 7]), c = S.map((s) => l.slice(0, k).filter((x) => x === s).length), m = Math.max(...c), win = c.filter((x) => x === m).length > 1 ? null : S[c.indexOf(m)];
      area.replaceChildren(h('p', {}, l.map((x, i) => [i ? ', ' : '', x])), h('p.big', { style: 'font-size:24px' }, `k = ${k}`), h('div.seg', {}, [...S, 'no winner'].map((s) => btn(s, () => { if (s === (win ?? 'no winner')) { streak++; const t = win ? `Yes, ${win}, with ${some(m, 'vote')} of ${k}.` : 'Yes. Two of them have the same number of votes. The machine needs a rule for this.'; streak >= 5 ? api.win(`${t} That is ${streak} in a row.`) : api.say(`${t} ${5 - streak} more in a row.`, 'good'); return fresh(); } streak = 0; api.no(`Put your finger on the first ${k === 1 ? 'word only' : `${k} words`}, and count.`); }))));
    }
    fresh();
  },
});

act('features', {
  t: 'Choose what it may measure', dots: 2, book: '“Whoever chooses the features”, and puzzle 6',
  p: 'A machine should tell four kinds of balls apart. It knows 24 balls, and it gets only two numbers for each. Which two? Try at least three pairs. Then it is tested with 40 new balls.',
  build(work, api) {
    const K = ['table tennis', 'squash', 'golf', 'tennis'], D = [40, 40, 43, 67], M = [2.7, 24, 45.5, 58], F = { d: ['its width in mm', (c) => D[c] + bell() * 0.5, 80], m: ['its mass in g', (c) => M[c] + bell() * 1, 80], w: ['the day of the month when it was bought', () => int(1, 31), 40], s: ['how many scratches it has', () => Math.abs(Math.round(4 + bell() * 3)), 20] }, ids = Object.keys(F), make = (n) => range(4 * n).map((i) => ({ c: i % 4, v: Object.fromEntries(ids.map((f) => [f, F[f][1](i % 4)])) })), train = make(6), test = make(10), seen = new Map(), on = ['w', 's'], area = h('div'); work.append(area);
    const pts = (l, a, b) => l.map((o) => ({ c: o.c, x: o.v[a] / F[a][2] * 10, y: o.v[b] / F[b][2] * 10 }));
    const draw = () => { const [a, b] = on; area.replaceChildren(h('div.two', {}, chart(pts(train, a, b), { names: K, xl: F[a][0], yl: F[b][0], xt: (v) => v / 10 * F[a][2], yt: (v) => v / 10 * F[b][2] }), h('div', {}, ['First number', 'Second number'].map((t, i) => pickList(t, ids.map((f) => [f, F[f][0]]), on[i], (v) => { on[i] = v; api.say(''); draw(); })), row(btn('Test with 40 new balls', run, '.main')), seen.size ? table(['It measures', 'Right'], [...seen].map(([k, n]) => [k, `${n} of 40`])) : ''))); };
    const run = () => { const [a, b] = on; if (a === b) return api.no('Choose two different things.'); const P = pts(train, a, b), n = pts(test, a, b).filter((q) => vote(P, q.x, q.y, 3) === q.c).length, key = [a, b].sort().map((f) => F[f][0]).join(' and '); seen.set(key, n); draw(); if (seen.size < 3) return api.say(`${n} of 40. ${n < 16 ? 'With pure luck, it would get about 10.' : ''} Try another pair.`); Math.max(...seen.values()) >= 38 ? api.win(`The mass is the best thing to measure here, because all four kinds have a different one. The width alone is not enough: a table tennis ball and a squash ball are equally wide. The day and the scratches say nothing about the kind of ball.`) : api.say(`${n} of 40. There is a better pair. Look at the chart: when do the four kinds stand in four separate groups?`); };
    draw();
  },
});

// ------------------------------------------------ 3 Keep some back
act('keep', {
  t: 'Fill the envelope', dots: 1, book: '“Which six make the best test?”', p: 'Here are 24 recordings by Mei Ling and Danish, in the order in which they were made. Keep back six for the test. The machine will never see them before.',
  build(work, api) {
    const S = ['drum', 'bell', 'shaker'], L = range(24).map((i) => ({ s: Math.floor(i / 8), w: i % 8 < 4 ? 'Mei Ling' : 'Danish' })), on = new Set(), area = h('div'); work.append(area);
    const draw = () => area.replaceChildren(h('div.cards', {}, L.map((x, i) => h('button', { type: 'button', 'aria-pressed': on.has(i), onclick: () => { on.has(i) ? on.delete(i) : on.add(i); draw(); } }, `${i + 1}. ${S[x.s]}`, h('br'), h('small', {}, x.w)))), h('p', {}, h('b', {}, `${on.size} of 6 in the envelope`)), row(btn('Is this a fair test?', check, '.main'), btn('Empty the envelope', () => { on.clear(); api.say(''); draw(); })));
    const check = () => { if (on.size !== 6) return api.no('Choose exactly six.'); const l = [...on].map((i) => L[i]), c = S.map((_, s) => l.filter((x) => x.s === s).length), mei = l.filter((x) => x.w === 'Mei Ling').length; if (c.includes(0)) return api.no(`The test never asks about the ${S[c.indexOf(0)]}. The machine could get it wrong every time, and you would not know.`); if (Math.max(...c) > 2) return api.no(`There are ${Math.max(...c)} recordings of the ${S[c.indexOf(Math.max(...c))]}, and only ${Math.min(...c)} of the ${S[c.indexOf(Math.min(...c))]}. Make them equal.`); if (mei === 0 || mei === 6) return api.no(`All six are by ${mei ? 'Mei Ling' : 'Danish'}. Does the machine also understand the other one?`); if (mei !== 3) return api.no('Almost. Give both people the same number of recordings.'); api.win('Two of each sound, and three of each person. To be even fairer, draw them by lot within each group, so that nobody picks the easy ones. What does this test still not tell you? Both people are in your class.'); };
    draw();
  },
});

act('byheart', {
  t: 'Learned by heart', dots: 3, book: 'Machines A, B and C',
  p: ['Two kinds of sound overlap, as in real life. The machine learns from 60 of them. Move k, and test it twice: with its own 60 examples, and with 600 new sounds.', 'Try at least five values of k, small and large. Then choose the one for the library.'],
  build(work, api) {
    const make = (n) => range(n).map((i) => ({ c: i % 2, x: (i % 2 ? 6 : 4) + bell() * 1.5, y: (i % 2 ? 5.8 : 4.2) + bell() * 1.5 })); let P, N, k = 1; const seen = new Map(), out = h('div'), fig = h('div'); const start = () => { P = make(60); N = make(600); seen.clear(); fig.replaceChildren(chart(P.filter((p) => p.x > 0 && p.x < 10 && p.y > 0 && p.y < 10), { names: ['drum', 'box'], xl: 'length', yl: 'pitch' })); }; start();
    const test = () => { if (!seen.has(k)) seen.set(k, [P, N].map((l) => Math.round(l.filter((q) => vote(P, q.x, q.y, k) === q.c).length / l.length * 100))); draw(); api.say(k === 1 ? 'With k = 1, every example finds itself, so it is always right. That is no proof at all.' : ''); };
    const draw = () => out.replaceChildren(seen.size ? table(['k', 'Its own 60', '600 new ones', ''], [...seen].sort((a, b) => a[0] - b[0]).map(([n, [a, b]]) => [n, `${a} of 100`, `${b} of 100`, btn('Choose this one', () => { if (seen.size < 5) return api.no(`Try ${5 - seen.size} more first. Then you can compare.`); const best = Math.max(...[...seen.values()].map((x) => x[1])); if (b < best - 1) return api.no(n === Math.min(...seen.keys()) ? 'It looks perfect with its own examples. But the library is full of new sounds. Which column counts?' : 'Another k does better with new sounds.'); api.win(`k = ${n} is a good choice, because of ${b} of 100 new sounds. With its own examples, it looks ${a < 97 ? 'worse than k = 1' : 'good, too'}, and that does not matter. A very small k believes every strange example. A very large k hardly looks at the neighbours any more.`); })]), '.tight') : '');
    work.append(h('div.two', {}, fig, h('div', {}, slider('Voters: k =', 1, 59, 1, (v) => { k = v; }, { step: 2 }), row(btn('Test it twice', test, '.main'), btn('Other sounds', () => { start(); api.say(''); draw(); })), out)));
  },
});

// ------------------------------------------------ 4 People it never met
act('tally', {
  t: 'Let Python count for each group', dots: 3, book: '“Let Python count”, “Try it” a, and puzzle 2', p: 'A 1 means right, and a 0 means wrong.',
  build(work, api) {
    const loop = (c) => (/for .+ in /.test(c) ? null : 'Let a loop do the counting. It should also work for a list with 8,000 results.');
    challenges(work, api, [
      { t: 'The program should show how many were wrong, and how many there were: 5 of 9.', code: 'results = [0, 1, 0, 0, 1, 1, 0, 1, 0]\nwrong = 0\nfor result in results:\n    if result == 1:\n        wrong = wrong + 1\nprint(wrong, "of", 10)', tests: [{ want: '5 of 9' }], need: (c) => (/len\(/.test(c) ? loop(c) : 'It shows the right thing for this list. With len(results), it is also right for every other list.'), hint: 'There are two mistakes: one in the question after if, and one in the last line.', why: 'len counts the items for you, so the program is right for any list.' },
      { t: 'Two groups, one function. Show the count for the children, too. The screen should say “18 of 20” and then “3 of 8”.', code: 'def show(results):\n    right = 0\n    for result in results:\n        if result == 1:\n            right = right + 1\n    print(right, "of", len(results))\n\nadults = [1,1,1,1,0,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1]\nchildren = [0,1,0,0,1,0,1,0]\nshow(adults)', tests: [{ want: '18 of 20\n3 of 8' }], need: (c) => (/show\(children\)/.test(c) ? null : 'Call the function for the children.'), why: 'Together, it is 21 of 28, or 3 out of 4. That sounds fine, and hides the children.' },
      { t: 'Now the groups are mixed in one list. Count only the mistakes of the children. “in” asks if a word is part of a string.', code: 'notes = ["adult right", "child wrong", "adult wrong", "child right", "child wrong", "adult right", "child wrong"]\nwrong = 0\nfor note in notes:\n    if "wrong" in note:\n        wrong = wrong + 1\nprint(wrong)', tests: [{ want: '3' }], need: (c) => (/child/.test(c.replace(/notes = .*/, '')) ? loop(c) : 'It shows 3. But where does your program look for the children?'), hint: 'Now it also counts the adults. Ask for the whole string: if note == "child wrong":', why: 'If you write down who somebody is only when you need it, and ask first, you can find out whom a machine fails.' },
    ]);
  },
});

act('invite', {
  t: 'Whom do you ask next?', dots: 3, book: '“Then ask the people who are missing”',
  p: ['A machine tells a clap from a snap. It has learned only from class 2C. You may ask six more people for one clap and one snap each. Whom do you ask?', 'Goal: for every group, at least 17 of 20 sounds should be right.'],
  build(work, api) {
    const G = [['Class 2C', 0, 0], ['Small children', -2.6, 2.7], ['People with gloves', 3.2, -3], ['A hall with an echo', 4.5, 2.5]], C = [[3.6, 4.4], [4, 7.3]], one = (gr, c) => ({ c, x: C[c][0] + G[gr][1] + bell() * 0.45, y: C[c][1] + G[gr][2] + bell() * 0.45 }), n = [0, 0, 0, 0], area = h('div'), out = h('div'); const base = range(16).map((i) => one(0, i % 2)); work.append(area, out);
    const left = () => 6 - sum(n), draw = () => area.replaceChildren(h('p', {}, h('b', {}, `You can still ask ${some(left(), 'person', 'people')}.`)), h('div', {}, G.map(([t], i) => h('div', { style: 'display:flex;gap:8px;align-items:center;margin:7px 0' }, h('button.mini', { type: 'button', disabled: !n[i], 'aria-label': `One fewer: ${t}`, onclick: () => { n[i]--; draw(); } }, '−'), h('b', { style: 'min-width:1.2em;text-align:center' }, n[i]), h('button.mini', { type: 'button', disabled: !left(), 'aria-label': `One more: ${t}`, onclick: () => { n[i]++; draw(); } }, '+'), h('span', {}, t)))), row(btn('Train and test', run, '.main')));
    const run = () => { const P = [...base, ...n.flatMap((m, i) => range(m).flatMap(() => [one(i, 0), one(i, 1)]))], r = G.map((_, i) => Math.round(range(400).filter((j) => { const q = one(i, j % 2); return vote(P, q.x, q.y, 3) === q.c; }).length / 20)); out.replaceChildren(table(['Group', 'New recordings', 'Right'], G.map(([t], i) => { const tr = h('tr', {}, [t, n[i], `${r[i]} of 20`].map((x) => h('td', {}, x))); if (r[i] < 17) tr.className = 'miss'; return tr; }), '.tight'), h('p', {}, `All together: ${sum(r)} of 80.`)); if (r.every((x) => x >= 17)) return api.win('It works for every group now. The program is still the same, and only the examples are better. More recordings from your own class would not have helped anybody. Did you say to the people what you will do with their recordings?'); api.no(left() ? 'You can still ask more people. Look at the red rows.' : n[0] ? 'Class 2C is right already. Who needs these places more?' : 'All six places are used. Share them more evenly between the groups that are missing.'); };
    draw();
  },
});

// ------------------------------------------------ 5 A rule or a model?
act('limits', {
  t: 'Beat the machine with two limits', dots: 2, book: 'Hafiz’s rule, and “Try it”',
  p: ['Here, you are the author of the rule: “If the pitch is high, it is a bell. If not, and if it is long, it is a drum. If not, it is a shaker.” What do “high” and “long” mean? Move the two limits until all 15 points are right.', 'Then test your rule and three neighbours with 200 new sounds.'],
  build(work, api) {
    const names = ['drum', 'bell', 'shaker'], C = [[7.2, 3], [4.6, 7.4], [2.6, 2.8]]; let P, hi = 5, lo = 5; const area = h('div'), out = h('div'), make = (n, s) => range(n).map((i) => ({ c: i % 3, x: C[i % 3][0] + bell() * s, y: C[i % 3][1] + bell() * s })), rule = (p) => (p.y >= hi ? 1 : p.x > lo ? 0 : 2);
    const inside = (l) => l.every((p) => p.x > 0.2 && p.x < 9.8 && p.y > 0.2 && p.y < 9.8), ok = (l) => { const b = l.filter((p) => p.c === 1), r = l.filter((p) => p.c !== 1); return Math.min(...b.map((p) => p.y)) - Math.max(...r.map((p) => p.y)) > 0.35 && Math.min(...l.filter((p) => p.c === 0).map((p) => p.x)) - Math.max(...l.filter((p) => p.c === 2).map((p) => p.x)) > 0.35; };
    const fresh = () => { P = until(() => make(15, 1.15), (l) => inside(l) && ok(l)); hi = pick([3, 9]); lo = pick([2, 8.5]); out.replaceChildren(); };
    const fig = h('div'), text = h('p'), draw = () => { const good = P.filter((p) => rule(p) === p.c).length; fig.replaceChildren(chart(P, { names, xl: 'length', yl: 'pitch', under: [(X, Y) => [g('rect', { x: X(0), y: Y(10), width: X(10) - X(0), height: Y(hi) - Y(10), fill: '#FBE3DB' }), g('rect', { x: X(lo), y: Y(hi), width: X(10) - X(lo), height: Y(0) - Y(hi), fill: '#D9EFEC' }), g('rect', { x: X(0), y: Y(hi), width: X(lo) - X(0), height: Y(0) - Y(hi), fill: '#E9DFF7' })]] })); text.replaceChildren(h('b.big', {}, good), ' of 15 are right.'); return good; };
    const test = () => { if (draw() < 15) return api.no('First, get all 15 points right. In which colour does a point of another shape stand?'); const N = make(200, 1.45), a = N.filter((p) => rule(p) === p.c).length, b = N.filter((p) => vote(P, p.x, p.y, 3) === p.c).length; out.replaceChildren(table(['200 new sounds', 'Right'], [['Your rule', a], ['Three nearest neighbours', b]], '.tight')); api.win(`${Math.abs(a - b) <= 8 ? 'They are almost equally good' : a > b ? 'Your rule wins this time' : 'The neighbours win this time'}. Your rule fits into five lines, and everybody can see why it says something. It is not perfect, although it had 15 of 15 on your own points.`); };
    const s1 = h('div'), build = () => s1.replaceChildren(slider('“High” means a pitch from', 0, 10, hi, (v) => { hi = v; draw(); }, { step: 0.1 }), slider('“Long” means a length above', 0, 10, lo, (v) => { lo = v; draw(); }, { step: 0.1 }));
    area.append(h('div.two', {}, fig, h('div', {}, s1, text, row(btn('Test both', test, '.main'), btn('Other points', () => { fresh(); build(); api.say(''); draw(); })), out))); work.append(area); fresh(); build(); draw();
  },
});

act('ruleormodel', {
  t: 'Can you write it down?', dots: 1, book: 'Puzzle 1: rule or model?', p: 'If you can write the rule down, write it. If you can only show examples, train a model.',
  build(work, api) {
    sorter(work, api, { bins: ['A rule is enough', 'A trained model'], n: 6, items: [
      ['Give a warning when a parcel is heavier than 20 kg.', 0, 'One number and one question.'], ['Tell from a photo if a mango is ripe.', 1, 'Colour, spots, light and kind of mango: nobody can write all of this down.'], ['Sort names from A to Z.', 0, 'The order of the letters is known exactly.'], ['Tell from a sound if a baby is crying or a cat.', 1, 'You can hear it, but can you say how?'], ['Lock the screen after five minutes.', 0, 'A clock is enough.'], ['Find people in a photo of the beach.', 1, 'People stand, swim, sit and hide behind each other.'], ['Send a reminder three days before a book is due.', 0, 'Take 3 away from the date.'], ['Turn a spoken sentence into text.', 1, 'Every voice is different, so it needs very many examples.'], ['Check if a password has at least 12 characters.', 0, 'Count, and compare.'], ['Guess which word comes next in a message.', 1, 'It depends on what people often write.'],
    ], end: 'A model would only add mistakes where a rule is already exact.' });
  },
});

// ------------------------------------------------ 6 The hearing
act('alone', {
  t: 'How far may it go?', dots: 2, book: '“If it goes wrong, you can ...”', p: 'A youth club tries an AI agent. For each job, ask first: if this goes wrong, how can we undo it?',
  build(work, api) {
    sorter(work, api, { bins: ['Do it alone', 'Do it, and a person checks every day', 'Only prepare it, and a person says yes'], n: 6, items: [
      ['Suggest three titles for the next newsletter.', 0, 'A bad idea costs nothing. You choose, or you do not.'], ['Order 200 T-shirts with the name of the club.', 2, 'Printed shirts cannot go back.'], ['Put a new booking for the table tennis room into the calendar.', 1, 'Easy to change, if somebody notices in time.'], ['Sort the photos of the trip by date.', 0, 'You can sort them again at any time.'], ['Tell all the parents that the camp is cancelled.', 2, 'You cannot call 80 messages back.'], ['Remove a member from the club after a complaint.', 2, 'This is about a person. Somebody has to listen first, and answer for it.'], ['Mark a borrowed ball as returned.', 1, 'A mistake is annoying, and a look at the shelf puts it right.'], ['Write a first draft of the shopping list.', 0, 'You read it before you go.'], ['Delete all the messages that are older than a year.', 2, 'What is deleted may be gone for good.'], ['Move a training session by half an hour because of rain.', 1, 'You can move it back, but only if somebody looks.'],
    ], end: 'People may draw the lines a little differently. The important question stays the same: can we undo it, and who notices?' });
  },
});

act('attention', {
  t: 'The danger of a good week', dots: 2, book: '“The danger of a good week”, and puzzle 9',
  p: 'The agent books rooms by telephone. You check 30 bookings, one after another. Almost all of them are right. Press “Stop” if something is wrong. Can you stay awake?',
  build(work, api) {
    const area = h('div'); work.append(area); const R = ['Hall', 'Room 2', 'Room 5', 'Music room', 'Kitchen'], T = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    function start() {
      const bad = [int(5, 9), int(16, 21), int(25, 29)]; let i = 0, caught = [], wrongly = 0; const t0 = performance.now(), L = range(30).map((k) => { const a = [pick(R), pick(T), `${int(1, 8)} pm`], b = [...a]; if (bad.includes(k)) { const j = bad.indexOf(k); if (j === 0) b[1] = pick(T.filter((x) => x !== a[1])); if (j === 1) b[2] = `${parseInt(a[2], 10) === 8 ? 7 : parseInt(a[2], 10) + 1} pm`; if (j === 2) b[1] = { Tuesday: 'Thursday', Thursday: 'Tuesday' }[a[1]] || (a[1] === 'Saturday' ? 'Friday' : 'Saturday'); } return [a, b]; });
      const show = () => { if (i === 30) return end(); const [a, b] = L[i]; area.replaceChildren(h('p', {}, `Booking ${i + 1} of 30`), h('div.msg', {}, h('b', {}, 'The caller wants'), a.join(', ')), h('div.msg', {}, h('b', {}, 'The agent has booked'), b.join(', ')), row(btn('Fine', () => { i++; show(); }), btn('Stop', () => { bad.includes(i) ? caught.push(i) : wrongly++; i++; show(); }))); };
      const end = () => { const s = Math.round((performance.now() - t0) / 1000), missed = bad.filter((x) => !caught.includes(x)); area.replaceChildren(table(['Booking', 'Wanted', 'Booked', ''], bad.map((k) => [k + 1, L[k][0].join(', '), L[k][1].join(', '), caught.includes(k) ? '✓ you saw it' : '✗ it went through'])), row(btn('Another 30', () => { api.say(''); start(); }))); missed.length || wrongly ? api.no(`${missed.length ? `${some(missed.length, 'mistake')} went through` : 'You found all three'}${wrongly ? `, and you stopped ${some(wrongly, 'booking')} that ${wrongly === 1 ? 'was' : 'were'} right` : ''}. That took ${s} seconds. Think of Mdm Siva, who does this every day beside all her other work. Try again?`) : api.win(`You found all three, in ${s} seconds. The agent was right 27 times out of 30, and that makes us careless. How could you help the person who checks? For example, show the two lines in one table, or mark what is different. That is a job for a simple rule.`); };
      show();
    }
    area.append(row(btn('Start checking', start, '.main')));
  },
});

unit({ id: 'unit7', lessons: [
  { t: 'Fourteen names', course: 'name-1', acts: ['refute', 'hide'] },
  { t: 'A sound is two numbers', course: 'name-2', acts: ['votes', 'neighbours', 'features'] },
  { t: 'Keep some back', course: 'name-3', acts: ['keep', 'byheart'] },
  { t: 'People it never met', course: 'name-4', acts: ['tally', 'invite'] },
  { t: 'A rule or a model?', course: 'name-5', acts: ['ruleormodel', 'limits'] },
  { t: 'The hearing', course: 'name-6', acts: ['alone', 'attention'] },
] });
