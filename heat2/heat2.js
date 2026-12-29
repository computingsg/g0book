// Heat Watch 2. The numbers are samples for the program, and never safety limits. The readings are invented.
'use strict';

act('levels', {
  t: 'Mend the thermometer', dots: 2, book: '“Try it” a to c, and puzzle 3: never hot', ab: '“Three letters” and “Say it with 25 lights”',
  p: ['This micro:bit should show three pictures. For 35 or more: rest. For 31 to 34: drink. Below 31: play. The sensor gives whole numbers.', 'It never shows “rest”. Find out why, and mend it. You may also draw your own pictures. The numbers are only samples.'],
  build(work, api) {
    const icons = { rest: '0111010001101011000101110', drink: '1111110001100010111001110', play: '0000101010111110111001010' }, tests = [24, 30, 31, 33, 34, 35, 40], want = (t) => (t >= 35 ? 'rest' : t >= 31 ? 'drink' : 'play');
    const Q = [{ n: 30, s: 'drink' }, { n: 34, s: 'rest' }]; let t = 33; const board = h('div'), prog = h('div'), out = h('div');
    const says = (v) => (v > Q[0].n ? Q[0].s : v > Q[1].n ? Q[1].s : 'play');
    const led = (s) => svg(190, 150, { style: 'width:230px;max-width:100%', 'aria-label': `The micro:bit shows ${s}` }, g('rect', { x: 2, y: 2, width: 186, height: 146, rx: 16, fill: '#1B2A4B' }), [...icons[s]].map((b, i) => g('rect', { x: 49 + (i % 5) * 20, y: 26 + Math.floor(i / 5) * 20, width: 11, height: 14, rx: 2, fill: b === '1' ? '#FF5A3C' : '#33456B' })));
    const step = (i, d) => { Q[i].n = Math.min(45, Math.max(20, Q[i].n + d)); draw(); };
    function draw() {
      out.replaceChildren(); board.replaceChildren(led(says(t)), h('p', {}, `At ${t} °C it shows `, h('b', {}, says(t)), '.'));
      const num = (i) => h('span', {}, h('button.mini', { type: 'button', 'aria-label': `Question ${i + 1}: lower number`, onclick: () => step(i, -1) }, '−'), slot(Q[i].n), h('button.mini', { type: 'button', 'aria-label': `Question ${i + 1}: higher number`, onclick: () => step(i, 1) }, '+')), show = (s) => h('div.bl.data', { style: 'background:#1E5BB0' }, 'show leds: ', slot(s));
      prog.replaceChildren(h('div.prog', {}, h('div.bl.flag', { style: 'background:#C800C8;color:#fff' }, 'on button A pressed'), h('div.bl.control', { style: 'background:#7FDBDA' }, h('div.head', {}, 'if ', h('span.cond', {}, 'temperature (°C) > '), ' ', num(0), ' then'), h('div.inner', {}, show(Q[0].s)), h('div.head', {}, 'else if ', h('span.cond', {}, 'temperature (°C) > '), ' ', num(1), ' then'), h('div.inner', {}, show(Q[1].s)), h('div.head', {}, 'else'), h('div.inner', {}, show('play')), h('div.foot'))));
    }
    const test = () => {
      const bad = tests.filter((x) => says(x) !== want(x)); out.replaceChildren(table(['Reading', 'It shows', 'We want'], tests.map((x) => { const r = h('tr', {}, h('td', {}, `${x} °C`), h('td', {}, says(x)), h('td', {}, want(x))); if (says(x) !== want(x)) r.className = 'miss'; return r; }), '.tight'));
      if (!bad.length) return api.win('All seven are right. The program must ask about the higher number first. If it asks “more than 30?” first, a reading of 40 is already a Yes, and the second question is never asked.');
      const never = !tests.some((x) => says(x) === 'rest'); api.no(never ? `It is wrong for ${listOf(bad)}. Follow the program with your finger for 40. Which question ends it?` : `It is wrong for ${listOf(bad)}. “More than 31” does not include 31.`);
    };
    const pens = ['rest', 'drink', 'play'].map((s) => h('div', {}, h('p.lab', { style: 'margin:0 0 5px' }, s), pixels(icons[s], 5, { size: 30, on: '#FF5A3C', edit: true, label: `Picture for ${s}`, onchange: (v) => { icons[s] = v; draw(); } })));
    work.append(h('div.two', {}, h('div', {}, prog, row(btn('Swap the two questions', () => { Q.reverse(); draw(); }), btn('Test seven readings', test, '.main')), out), h('div', {}, slider('Temperature', 20, 45, 33, (v) => { t = v; draw(); }, { show: (v) => `${v} °C` }), board)), h('div.fields', { style: 'margin-top:18px' }, pens), h('p', {}, 'Each picture is 25 bits. Ask a friend what your pictures mean, before you explain them. The numbers here are only samples. For real activities, use the public heat stress level and your school’s advice.')); draw();
  },
});

act('doctor', {
  t: 'What is wrong with this sensor?', dots: 2, book: '“Read the pattern of an error”, “Try it” a and b, and puzzle 2: two clocks', ab: '“Correct the readings” and “Three kinds of wrong”',
  p: 'A new thermometer stands beside one that you trust, in the same room, for eight readings. Read the pattern first. Then mend the reading, if you can.',
  build(work, api) {
    const area = h('div'); work.append(area); let bag = [];
    function fresh() {
      api.say(''); if (!bag.length) bag = shuffle(['steady', 'jumps', 'drift']); const kind = bag.pop(), base = int(24, 30), good = range(8).map((i) => base + [0, 0, 1, 1, 1, 2, 2, 2][i]), e = pick([-4, -3, 3, 4, 5]), wob = shuffle([-3, 3, -2, 2, -1, 1, 0, 0]), dir = pick([1, -1]);
      const got = good.map((v, i) => v + (kind === 'steady' ? e : kind === 'jumps' ? wob[i] : dir * [0, 1, 1, 2, 3, 3, 4, 5][i])), all = [...good, ...got], lo = Math.min(...all) - 1, hi = Math.max(...all) + 1, X = (i) => 60 + i * 80, Y = (v) => 190 - (v - lo) * 170 / (hi - lo), line = (l, c, dash) => [g('polyline', { points: l.map((v, i) => `${X(i)},${Y(v)}`).join(' '), fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-dasharray': dash }), l.map((v, i) => g('circle', { cx: X(i), cy: Y(v), r: 5, fill: c }))];
      const step2 = h('div'), fig = svg(660, 218, { class: 'fig', 'aria-label': `Trusted: ${good.join(', ')}. New: ${got.join(', ')}.` }, range(hi - lo + 1).filter((i) => (lo + i) % 2 === 0).map((i) => [g('path', { d: `M44 ${Y(lo + i)}H640`, stroke: '#E1E7EC' }), g('text', { x: 38, y: Y(lo + i) + 5, 'text-anchor': 'end', 'font-size': 13, fill: '#5B6472' }, lo + i)]), line(good, '#1B2A4B', '6 5'), line(got, '#E4572E'));
      const P = { steady: 'Always wrong by the same amount', jumps: 'Jumps up and down around the truth', drift: 'The error grows' };
      const say = (k) => {
        if (k !== kind) return api.no({ steady: 'Is the gap between the two lines the same everywhere? Measure it at the beginning and at the end.', jumps: 'Is the new one sometimes above and sometimes below?', drift: 'Compare the gap at the first reading with the gap at the last one.' }[k]);
        if (kind === 'drift') { step2.replaceChildren(); return api.win(`Yes. At the first reading, the gap is 0, and at the last one it is 5. No single number can correct this. Check it again before each use, or get another sensor.`); }
        const now = kind === 'steady' ? int(27, 38) : null, four = kind === 'jumps' ? until(() => { const c = int(26, 34); return range(4).map(() => c + int(-3, 3)); }, (a) => Number.isInteger(sum(a) / 4) && new Set(a).size > 2) : null, right = kind === 'steady' ? now - e : sum(four) / 4, input = h('input', { type: 'text', inputMode: 'numeric', size: 5, autocomplete: 'off', 'aria-label': 'Corrected reading' });
        api.say(`Yes. ${kind === 'steady' ? 'The gap never changes, so one sum mends every reading.' : 'No single reading is safe, but an average of several is close.'}`, 'good');
        step2.replaceChildren(h('p', {}, kind === 'steady' ? `Outside, the new thermometer shows ${now} °C. What is your best number?` : `Outside, you read it four times: ${listOf(four)}. What is your best number?`), h('form.nums', { onsubmit: (ev) => { ev.preventDefault(); const v = Number(input.value); if (!input.value.trim() || Number.isNaN(v)) return api.no('Type a number.'); v === right ? api.win(kind === 'steady' ? `${now} ${e > 0 ? '−' : '+'} ${Math.abs(e)} = ${right}. This is called calibration.` : `${four.join(' + ')} = ${sum(four)}, and ${sum(four)} ÷ 4 = ${right}.`) : api.no(kind === 'steady' ? (v === now + e ? `You went the wrong way. The new one shows ${Math.abs(e)} too ${e > 0 ? 'much' : 'little'}.` : 'How big is the gap between the two lines? Is the new one too high or too low?') : 'Add the four readings, and divide by four.'); } }, h('label.num', {}, input, ' °C'), h('button.main', {}, 'Check')));
      };
      area.replaceChildren(fig, h('p', { style: 'font-size:16px' }, 'Broken line: the one that you trust. Full line: the new one.'), h('p.lab', {}, 'What is the pattern?'), row(...Object.keys(P).map((k) => btn(P[k], () => say(k)))), step2, row(btn('Another sensor', fresh)));
    }
    fresh();
  },
});

act('liar', {
  t: 'The sensor that lies', dots: 3, ab: 'The game “The sensor that lies”',
  p: ['Three sensors measure the same place. Each reading may be 1 too low, right, or 1 too high. One of the three is faulty: it adds 2 more, every time.', 'You see only the readings. Name the faulty sensor. You may do it only once, and an early answer is worth more.'],
  build(work, api) {
    const area = h('div'), tell = h('p'); let bad, log, over, games = 0, points = 0;
    const could = (f) => log.every((r) => range(15, 23).some((T) => r.every((x, i) => Math.abs(x - T - (i === f ? 2 : 0)) <= 1))), left = () => range(3).filter(could);
    const roll = () => { const T = int(25, 35); log.push(range(3).map((i) => T + int(-1, 1) + (i === bad ? 2 : 0))); };
    const name = (i) => {
      if (over) return; over = true; games++; const l = left(), p = Math.max(1, 7 - log.length); draw();
      if (i !== bad) { tally(); return api.no(`No, it was ${'ABC'[bad]}. ${l.includes(i) ? `After ${some(log.length, 'round')}, it could still have been ${listOf(l.map((k) => 'ABC'[k]), 'or')}. One more round would have told you more.` : `The readings had already ruled out ${'ABC'[i]}. Find the round in which it is 3 or more below another sensor.`}`); }
      points += p; tally(); api.win(`Yes, it was ${'ABC'[bad]}, for ${some(p, 'point')}. ${l.length === 1 ? 'You could be sure. Two good sensors never differ by more than 2, and this one did not fit.' : `It was a good guess, but you could not be sure. It could also have been ${listOf(l.filter((k) => k !== bad).map((k) => 'ABC'[k]), 'or')}.`}`);
    };
    const tally = () => { tell.textContent = games ? `${some(points, 'point')} in ${some(games, 'game')}.` : ''; };
    function draw() {
      const av = range(3).map((i) => sum(log.map((r) => r[i])) / log.length);
      area.replaceChildren(table(['Round', 'A', 'B', 'C'], [...log.map((r, k) => [k + 1, ...r]), [h('b', {}, 'Average'), ...av.map((x) => h('b', {}, x.toFixed(1)))]], '.tight'), row(over ? null : btn('One more round', () => { if (log.length >= 6) return api.no('Six rounds are enough. Compare the averages, and decide.'); roll(); api.say(''); draw(); }), ...range(3).map((i) => btn(`It is ${'ABC'[i]}`, () => name(i), '.main')), btn('A new game', fresh)));
    }
    function fresh() { bad = int(0, 2); log = []; over = false; roll(); api.say(''); draw(); }
    work.append(area, tell); fresh();
  },
});

act('often', {
  t: 'How often should you measure?', dots: 2, book: 'Puzzle 4: how often?',
  p: 'A data logger can measure all the time, or only now and then. Too few readings miss the story. Too many fill the memory. Choose for each of the three, and then look at what really happened.',
  build(work, api) {
    const S = [
      { t: 'A classroom from 7 am to 3 pm', len: 480, f: (x) => 27 + 3 * Math.sin((x - 60) / 480 * Math.PI) + (x > 250 && x < 290 ? 5 * Math.sin((x - 250) / 40 * Math.PI) : 0), o: [['every second', 1 / 60, 28800], ['every 10 minutes', 10, 48], ['every 4 hours', 240, 2]], ok: 1, y: [24, 36], why: ['28,800 numbers tell you no more than 48 do here.', 'The fans were off for 40 minutes before noon, and you caught it with 48 numbers.', 'You missed 40 minutes in the middle, when the fans were off and the room was hot.'] },
      { t: 'A bean plant in 14 days', len: 14, f: (x) => 1 + 22 / (1 + Math.exp(-(x - 7) / 1.8)), o: [['every minute', 1 / 1440, 20160], ['every day', 1, 14], ['once a week', 7, 2]], ok: 1, y: [0, 25], why: ['A plant does not change in a minute. You would store 20,160 numbers for nothing.', 'You can see the slow start, the quick middle and the end, with 14 numbers.', 'You see that it grew, but not when it grew fastest.'] },
      { t: 'The steps of a runner in 6 seconds', len: 6, f: (x) => 5 + 4 * Math.sin(x * 2 * Math.PI * 2.6), o: [['20 times a second', 0.05, 120], ['once a second', 1, 6], ['every 3 seconds', 3, 2]], ok: 0, y: [0, 10], why: ['Every step is a bump, and you can count them all.', 'A runner takes more than two steps in a second. Your readings fall between them, and show a runner who does not exist.', 'Two numbers cannot show steps.'] }];
    const mine = [null, null, null], truth = [false, false, false];
    const after = () => { if (mine.some((x) => x === null) || truth.some((x) => !x)) return; const n = mine.filter((m, i) => m === S[i].ok).length; n === 3 ? api.win('All three choices fit. The faster something changes, the more often you must look.') : api.say(`${n} of your 3 choices fit. Read the notes, and change the others.`); };
    work.append(...S.map((s, i) => {
      const fig = h('div'), note = h('p', { style: 'font-size:16.5px' });
      const draw = () => {
        const X = (x) => 20 + x / s.len * 620, Y = (v) => 130 - (v - s.y[0]) / (s.y[1] - s.y[0]) * 120, o = mine[i] === null ? null : s.o[mine[i]]; let pts = [];
        if (o) { const d = Math.max(o[1], s.len / 700); for (let x = o[1] >= 1 ? o[1] / (o[2] === 2 ? 2 : 1) : 0; x <= s.len + 1e-9; x += d) pts.push([x, s.f(x)]); if (pts.length > o[2]) pts = o[2] < 700 ? pts.slice(0, o[2]) : pts; }
        const path = (l) => l.map(([x, v], k) => `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
        fig.replaceChildren(svg(660, 140, { class: 'fig', 'aria-label': `${s.t}${o ? `, measured ${o[0]}` : ''}` }, g('rect', { x: 20, y: 4, width: 620, height: 130, fill: '#F6F9FB' }), truth[i] && g('path', { d: path(range(401).map((k) => [k * s.len / 400, s.f(k * s.len / 400)])), fill: 'none', stroke: '#FFC93C', 'stroke-width': 7 }), o && g('path', { d: path(pts), fill: 'none', stroke: '#0B7A75', 'stroke-width': 2 }), o && pts.length < 200 && pts.map(([x, v]) => g('circle', { cx: X(x), cy: Y(v), r: 4, fill: '#0B7A75' }))));
        note.textContent = o ? `${o[2].toLocaleString('en-SG')} readings. ${truth[i] ? s.why[mine[i]] : ''}` : '';
      };
      draw(); const b = btn('Show what really happened', () => { if (mine[i] === null) return api.no('Choose first, and predict what you will miss.'); api.say(''); truth[i] = true; draw(); after(); });
      return h('div.tile', { style: 'margin:12px 0' }, h('h4', {}, s.t), choose('Measure', s.o.map((o, k) => [k, o[0]]), null, (v) => { mine[i] = v; draw(); after(); }), fig, note, b);
    }));
  },
});

unit({ id: 'heat2', lessons: [
  { t: 'Build a thermometer', course: 'heat2-1', acts: ['levels'] },
  { t: 'Three thermometers disagree', course: 'heat2-2', acts: ['doctor', 'liar', 'often'] },
] });
