// Heat Watch 3. The readings and rules here are samples for the lesson, and never real safety advice.
'use strict';


act('signs', {
  t: 'Words into signs', dots: 1, ab: '“Nine, ten, eleven” and “Two ways to say it”', book: 'Puzzle 1: choose the sign', p: 'People say it in words, and Python needs a sign. Is the number itself included?',
  build(work, api) {
    const S = [['at least', '>='], ['or more', '>='], ['from', '>='], ['more than', '>'], ['above', '>'], ['over', '>'], ['at most', '<='], ['or less', '<='], ['up to and including', '<='], ['less than', '<'], ['below', '<'], ['under', '<']], X = [['age', 'years', 7, 21], ['mass', 'kg', 20, 60], ['people', 'people', 4, 30], ['height', 'cm', 90, 150], ['minutes', 'minutes', 5, 60], ['points', 'points', 10, 90]], area = h('div'); let streak = 0, last; work.append(area);
    function fresh() {
      const [w, s] = until(() => pick(S), (x) => x[0] !== last), [v, u, a, b] = pick(X), n = int(a, b); last = w;
      const text = w.startsWith('or') ? `${n} ${u} ${w === 'or less' && (u === 'people') ? 'or fewer' : w}` : `${w} ${n} ${u}`;
      area.replaceChildren(h('p.big', { style: 'font-size:26px' }, text), h('div.seg', {}, ['>', '>=', '<', '<='].map((x) => btn(h('code', {}, `${v} ${x} ${n}`), () => { if (x === s) { streak++; const t = `Yes. ${n} itself is ${s.includes('=') ? 'included' : 'not included'}.`; streak >= 6 ? api.win(`${t} Six in a row.`) : api.say(`${t} ${streak} of 6 in a row.`, 'good'); return fresh(); } streak = 0; api.no(x[0] !== s[0] ? `The other direction. The open side of the sign looks at the larger number.` : `Think of exactly ${n}. Is ${n} allowed by the words “${text}”?`); }))));
    }
    fresh();
  },
});

act('hunt', {
  t: 'Hunt the mistake with three tests', dots: 2, ab: '“Two testers”', book: 'What happens at exactly 33? And “Try it” c',
  p: 'Another team wrote this program, and it has one wrong sign, or none at all. You cannot see it. You have only three tests. Is it right, or wrong?',
  build(work, api) {
    const area = h('div'); let streak = 0; work.append(area);
    function fresh() {
      const R = pick([{ n: 'The swimming pool', v: 'depth', u: 'cm', hi: 160, lo: 100, a: 'Good swimmers only', b: 'Stay near the side', c: 'Everybody may go in', w: ['160 cm or deeper', 'from 100 cm up to just below 160 cm'] }, { n: 'The wind at the kite field', v: 'wind', u: 'km/h', hi: 40, lo: 15, a: 'Too strong, go home', b: 'Fly your kites', c: 'Wait for wind', w: ['40 km/h or more', 'from 15 up to just below 40 km/h'] }, { n: 'The bread oven', v: 'heat', u: '°C', hi: 230, lo: 180, a: 'Too hot', b: 'Bake the bread', c: 'Wait', w: ['230 °C or more', 'from 180 up to just below 230 °C'] }]);
      const want = (x) => (x >= R.hi ? R.a : x >= R.lo ? R.b : R.c), bug = int(0, 3), is = [want, want, (x) => (x > R.hi ? R.a : x >= R.lo ? R.b : R.c), (x) => (x >= R.hi ? R.a : x > R.lo ? R.b : R.c)][bug], bad = bug > 1, log = [], i = h('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', size: 6 }), out = h('div');
      const say = (v) => { if (!log.length) return api.no('Test first.'); const saw = log.some((x) => is(x) !== want(x)), full = log.includes(R.hi) && log.includes(R.lo); if (v !== bad) { streak = 0; api.no(bad ? `It was wrong. At exactly ${bug === 2 ? R.hi : R.lo}, it says “${is(bug === 2 ? R.hi : R.lo)}”. Which test would have shown this?` : 'It was right in every case. Did a test show a mistake?'); return done(); } if (!saw && !full) { streak = 0; api.no(`That is true, but you were lucky. You did not test exactly ${log.includes(R.hi) ? R.lo : R.hi}. Next time, look where a mistake can hide.`); return done(); } streak++; const t = bad ? `Yes, it is wrong. Your test at ${bug === 2 ? R.hi : R.lo} showed it.` : 'Yes, it is right. You tested both edges, so you can say it with good reason.'; streak >= 3 ? api.win(`${t} That is ${streak} in a row.`) : api.say(`${t} ${3 - streak} more in a row.`, 'good'); done(); };
      const verdict = row(btn('It is right', () => say(false)), btn('There is a mistake', () => say(true))), done = () => verdict.replaceChildren(btn('Another program', () => { api.say(''); fresh(); }, '.main'));
      area.replaceChildren(h('div.tile', {}, h('h4', {}, R.n), h('p', {}, `${R.w[0]}: `, h('b', {}, R.a)), h('p', {}, `${R.w[1]}: `, h('b', {}, R.b)), h('p', {}, 'anything less: ', h('b', {}, R.c))), h('form.nums', { onsubmit: (e) => { e.preventDefault(); const x = Number(i.value); if (!/^\d+(\.\d+)?$/.test(i.value.trim())) return api.no('Type a number.'); if (log.length >= 3) return api.no('Three tests are used up. What do you say?'); log.push(x); i.value = ''; api.say(''); out.replaceChildren(table([`Test in ${R.u}`, 'The program says'], log.map((y) => [y, is(y)]), '.tight')); } }, h('label.num', {}, `Test (${R.u}) `, i), h('button.main', {}, 'Test')), out, verdict);
    }
    fresh();
  },
});

act('mend', {
  t: 'Mend it at the edge', dots: 2, ab: '“Your own edge” and “One empty reading”', book: '“Try it” a and b, puzzle 2, and the program for an empty reading',
  p: 'The programs run, and each one is wrong for a special case. The table shows you which.',
  build(work, api) {
    const L = 'litres = float(input("Litres: "))\n';
    challenges(work, api, [
      { t: 'A water tank. 80 litres or more is “full”. From 20 up to just below 80 is “fine”. Less than 20 is “fill it up”.', code: `${L}if litres > 80:\n    print("full")\nelif litres > 20:\n    print("fine")\nelse:\n    print("fill it up")`, tests: [['95', 'full'], ['80', 'full'], ['79.9', 'fine'], ['20', 'fine'], ['19.9', 'fill it up']].map(([a, b]) => ({ typed: [a], want: b })), hint: 'Which sign includes the number itself?', why: 'Two signs, two edges. The tests at 80 and 20 found them. A test with 95 or 50 would find nothing.' },
      { t: 'Count the dry days: days with less than 1 mm of rain. There are four of them in this list.', code: 'rain = [0, 0.4, 12, 1, 0, 0.9, 33]\ndry = 0\nfor day in rain:\n    if day == 0:\n        dry = dry + 1\nprint(dry)', tests: [{ want: '4' }], also: [{ swap: [['[0, 0.4, 12, 1, 0, 0.9, 33]', '[1, 0.5, 2, 0]']], want: '2' }, { swap: [['[0, 0.4, 12, 1, 0, 0.9, 33]', '[0.99, 1, 1.5]']], want: '1' }], leave: 'Leave the list of rain as it was. Only the question after if is wrong.', hint: 'What does the question after if ask now? Is 0.4 a dry day in the rule?', why: 'A day with 0.4 mm counts as dry in this rule, and a day with exactly 1 mm does not.' },
      { t: 'The sensor may send nothing. Then the program should show “No reading. Ask a person.”, and not stop with an error. For all other readings, it stays the same.', code: 'text = input("Litres: ")\nlitres = float(text)\nif litres >= 20:\n    print("fine")\nelse:\n    print("fill it up")', tests: [['', 'No reading. Ask a person.'], ['20', 'fine'], ['3', 'fill it up']].map(([a, b]) => ({ typed: [a], want: b })), hint: 'Ask first if text == "": The line with float must run only if there is something to turn into a number. You need else, and the old lines pushed in once more.', why: 'The empty case comes first. A program that stops with an error is bad. A program that guesses “fine” would be worse.' },
    ]);
  },
});

act('chain', {
  t: 'A warning in ten minutes', dots: 2, ab: '“Make one link faster”', book: '“Every link takes time”, and “Try it” a',
  p: ['At a sample school, a warning has three waits: until the sensor measures, until the program looks, and until a person notices. On the worst day, all three follow each other.', 'You have 10 coins to make the waits shorter. Bring the worst case down to 10 minutes or less.'],
  build(work, api) {
    const O = [['The sensor measures', [[15, 0, 'every 15 minutes'], [5, 3, 'every 5 minutes'], [1, 6, 'every minute']]], ['The program looks', [[5, 0, 'every 5 minutes'], [1, 1, 'every minute']]], ['The teacher', [[20, 0, 'walks past the laptop every 20 minutes'], [10, 2, 'looks at a phone every 10 minutes'], [1, 5, 'gets a sound and a light on the field, and needs 1 minute']]]], v = [0, 0, 0], out = h('div'); let runs = null;
    const draw = () => { const c = O.map((o, i) => o[1][v[i]]), t = sum(c.map((x) => x[0])), cost = sum(c.map((x) => x[1])), scale = 520 / 42; let x = 0; out.replaceChildren(h('p', {}, h('b', {}, `Coins: ${cost} of 10. `), `Worst case: ${c.map((y) => y[0]).join(' + ')} = `, h('b', {}, `${t} minutes`)), h('div.scroll', {}, svg(560, 60, { class: 'fig', style: 'min-width:420px;max-width:640px', 'aria-label': `Three waits: ${c.map((y) => `${y[0]} minutes`).join(', ')}` }, c.map((y, i) => { const w = y[0] * scale, r = g('rect', { x, y: 10, width: w, height: 28, fill: ['#0B7A75', '#F2B51D', '#E4572E'][i], stroke: '#1B2A4B' }); x += w; return r; }), g('path', { d: `M${10 * scale} 2V46`, stroke: '#1B2A4B', 'stroke-width': 3, 'stroke-dasharray': '5 4' }), g('text', { x: 10 * scale + 5, y: 56, 'font-size': 13 }, '10 minutes'))), runs || ''); return [t, cost]; };
    work.append(...O.map(([n, l], i) => pickList(`${n} ...`, l.map((x, k) => [k, `${x[2]} (${some(x[1], 'coin')})`]), 0, (k) => { v[i] = +k; runs = null; api.say(''); draw(); })), out, row(btn('Try 500 hot days', () => {
      const [t, cost] = draw(), c = O.map((o, i) => o[1][v[i]][0]), l = range(500).map(() => sum(c.map((x) => Math.random() * x))), late = l.filter((x) => x > 10).length; runs = h('p', {}, `500 days: ${round(sum(l) / 500, 1)} minutes on average. On ${some(late, 'day')}, it took longer than 10 minutes.`); draw();
      if (cost > 10) return api.no('This costs more than 10 coins.'); if (t > 10) return api.no(`The worst case is ${t} minutes. Which coloured part is the longest? Begin there.`); api.win(`The worst case is ${t} minutes, for ${some(cost, 'coin')}. ${v[2] === 2 ? 'Most of the time was lost at the last link, between the machine and the person.' : ''} An average can look good while some days are bad. For safety, look at the worst case.`);
    }, '.main'))); draw();
  },
});

act('failsafe', {
  t: 'If it breaks, is it safe?', dots: 2, ab: '“Which way should it fall?”', book: '“When a link breaks”, and puzzle 4', p: 'Something fails. What happens then?',
  build(work, api) {
    sorter(work, api, { bins: ['It is still safe', 'It is not safe any more'], n: 5, items: [
      ['Lift: a steel arm holds the brake open with electricity. The power fails, and the brake closes.', 0, 'The lift stops. That is annoying, but nobody falls.'], ['Heat app: the network is down, and the app still shows “low” from this morning.', 1, 'Old news looks like new news. The app should say how old the number is.'], ['Traffic lights: the computer fails, and all the lights blink yellow.', 0, 'All the drivers see that they must be careful.'], ['Smoke alarm: the battery is empty, and the alarm stays silent.', 1, 'Nobody notices. A good alarm beeps while its battery is getting weak.'], ['Lawn mower: you let go of the handle, and the motor stops.', 0, 'If the person falls, the knife stops, too.'], ['Swimming pool: the camera that counts people fails, and the screen shows 0.', 1, '0 looks like an empty pool. “No data” would be honest.'], ['Greenhouse: the power fails, and the windows open by themselves.', 0, 'The plants do not get too hot. In a cold country, the safe side could be the other one.'], ['Door lock: the power fails, and the fire door cannot be opened from inside.', 1, 'People must always be able to get out.'],
    ], end: 'Ask two questions: What is the safest state? And does somebody notice that a part is broken?' });
  },
});

// ------------------------------------------------ partners of the Activities Book
act('edge', {
  t: 'The secret edge', dots: 2, ab: 'The game “The secret edge” and “Think like the tester”',
  p: 'A program has a secret rule: n, a sign, and a whole number from 5 to 25. Press a number, and it answers true or false. Find the rule with at most 7 questions.',
  build(work, api) {
    const F = { '>': (n, k) => n > k, '>=': (n, k) => n >= k, '<': (n, k) => n < k, '<=': (n, k) => n <= k }, area = h('div'); work.append(area);
    function fresh() {
      const s = pick(Object.keys(F)), k = int(5, 25), log = new Map(); let sign = '>', num = 5, over = false; const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(10,minmax(0,52px));gap:5px' }), text = h('p');
      const cells = range(30, 1).map((n) => h('button', { type: 'button', style: 'padding:3px 0;min-height:44px;font-size:15px', onclick: () => { if (over || log.has(n)) return; log.set(n, F[s](n, k)); const c = cells[n - 1]; c.replaceChildren(String(n), h('br'), log.get(n) ? 'T' : 'F'); c.style.background = log.get(n) ? '#0B7A75' : '#FBE3DB'; c.style.color = log.get(n) ? '#fff' : ''; c.setAttribute('aria-label', `${n}: ${log.get(n)}`); text.textContent = `Questions: ${log.size}`; } }, n));
      grid.append(...cells); text.textContent = 'Questions: 0';
      const check = () => {
        const same = range(30, 1).every((n) => F[sign](n, num) === F[s](n, k)), fits = [...log].every(([n, v]) => F[sign](n, num) === v); if (!log.size) return api.no('Ask at least one question first.');
        if (!fits) return api.no(`This rule does not fit your own answers. Look at ${[...log].find(([n, v]) => F[sign](n, num) !== v)[0]}.`); if (!same) { return api.no('It fits all your answers, and still it is not the rule. So another rule fits them, too. Which number would show the difference?'); }
        over = true; const twin = { '>': ['>=', 1], '>=': ['>', -1], '<': ['<=', -1], '<=': ['<', 1] }[s], t = `The rule was n ${s} ${k}. For whole numbers, n ${twin[0]} ${k + twin[1]} is the same rule.`; if (log.size > 7) return api.no(`Right, but it took ${log.size} questions. ${t} Play again: which question throws away half of the rules?`); api.win(`${t} You needed ${some(log.size, 'question')}. One question at the end of the line tells you the direction. After that, always ask in the middle of the numbers that are still open.`);
      };
      area.replaceChildren(grid, text, h('div.fields', {}, h('b', {}, 'The rule is: n'), pickList('Sign', Object.keys(F), '>', (v) => { sign = v; }), pickList('Number', range(23, 4), 5, (v) => { num = +v; })), row(btn('Check the rule', check, '.main'), btn('A new rule', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('link', {
  t: 'Which link broke?', dots: 1, ab: '“Which link broke?” and “Say what to do”', p: 'A warning is a chain. In each story, one link breaks. Which one?',
  build(work, api) {
    sorter(work, api, { bins: ['Sensor', 'Program', 'Message', 'Person', 'Action'], n: 6, items: [
      ['Somebody has hung a wet towel over the thermometer.', 0, 'It measures the towel, and not the field.'], ['The battery of the measuring box is empty.', 0, 'Nothing is measured any more.'], ['The rule asks if the value is below 33, and it should ask if it is above.', 1, 'The number is right, and the answer is wrong.'], ['The program looks only once a day, at 7 am.', 1, 'At noon, nobody has looked at the new value.'], ['The loudspeaker on the field is not plugged in.', 2, 'The warning is there, and it does not travel.'], ['The warning goes to a teacher who left the school last year.', 2, 'It travels to the wrong place.'], ['The coach sees the red lamp, and thinks that it belongs to the scoreboard.', 3, 'It arrives, and nobody understands it.'], ['It has rung for nothing so often that nobody looks up any more.', 3, 'People stop listening after too many false alarms.'], ['Everybody wants to go into the shade, and there is no shade.', 4, 'They know what to do, and cannot do it.'], ['The class should drink, but the water tap is broken.', 4, 'A warning needs something that people can really do.'],
    ], end: 'A chain is only as strong as its weakest link. So walk along it, from the sensor to the action.' });
  },
});

act('inarow', {
  t: 'How many in a row?', dots: 3, ab: '“Three in a row” and “What does silence mean?”',
  p: 'Sensors sometimes jump up for no reason. So a program can wait until several high readings come in a row. If it waits too long, the real heat is there and nobody knows. Find a good number for all three sensors.',
  build(work, api) {
    const S = [{ n: 'It measures every 5 minutes. 4 of 100 readings jump up for no reason.', e: 5, p: 0.04, d: 96, max: 10 }, { n: 'It measures every 15 minutes. 1 of 100 readings jumps up for no reason.', e: 15, p: 0.01, d: 32, max: 20 }, { n: 'It is very cheap and measures every minute. 30 of 100 readings jump up for no reason.', e: 1, p: 0.3, d: 480, max: 10 }]; let k = 0, n = 1; const done = new Set(), seen = S.map(() => new Map()), seg = h('div.seg'), area = h('div'), out = h('div'); work.append(seg, area, out);
    const month = (x, m) => { let f = 0, r = 0; for (let i = 0; i < 30 * x.d; i++) { r = Math.random() < x.p ? r + 1 : 0; if (r === m) f++; } return f; };
    const show = () => out.replaceChildren(seen[k].size ? table(['In a row', 'False alarms in a month', 'Real heat: it warns after'], [...seen[k]].sort((a, b) => a[0] - b[0]).map(([m, f]) => [m, f, m === 1 ? 'the first reading' : `${(m - 1) * S[k].e} more minutes`]), '.tight') : '');
    const draw = () => { const x = S[k]; seg.replaceChildren(...S.map((_, i) => h('button', { type: 'button', 'aria-pressed': i === k, onclick: () => { k = i; n = 1; api.say(''); draw(); } }, `Sensor ${i + 1}${done.has(i) ? ' ✓' : ''}`))); area.replaceChildren(h('p', {}, x.n), h('p', {}, h('b', {}, `Goal: at most 1 false alarm in a month, and at most ${x.max} minutes of waiting.`)), slider('High readings in a row', 1, 14, n, (v) => { n = v; }), row(btn('Try one month', () => { const f = month(x, n), w = (n - 1) * x.e; seen[k].set(n, f); show(); if (f > 1) return api.no(`${some(f, 'false alarm')}. After a week, nobody listens any more.`); if (w > x.max) return api.no(`It is quiet now, but real heat has to wait ${w} minutes for its warning.`); done.add(k); draw(); done.size === 3 ? api.win('All three work. A sensor that jumps often needs a longer row, and it can afford it only because it measures often. There is a price each time: fewer false alarms, or a faster warning.') : api.say('Both goals are reached. Now choose another sensor.', 'good'); }, '.main'))); show(); };
    draw();
  },
});

unit({ id: 'heat3', lessons: [
  { t: 'What happens at exactly 33?', course: 'heat3-1', acts: ['signs', 'hunt', 'edge', 'mend'] },
  { t: 'A warning nobody sees', course: 'heat3-2', acts: ['link', 'chain', 'failsafe', 'inarow'] },
] });
