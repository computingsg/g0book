// Heat Watch 1. The rules here are samples for the lesson, and never real safety advice.
'use strict';

const ALL3 = range(8).map((i) => [4, 2, 1].map((b) => Boolean(i & b)));
act('order', {
  t: 'Put the questions in order', dots: 2, book: '“A better chart”', ab: '“The same two questions”',
  p: ['A class walks to the park. The guide for the walk is a flowchart with three questions. The first “Yes” ends the chart.', 'All the questions are good, but the order is not. Move them, and test the chart on all eight kinds of day.'],
  build(work, api) {
    const Q = { rain: ['Is it raining a little?', 'Put on your raincoats, and walk'], storm: ['Is there lightning?', 'Go inside at once, and wait'], hurt: ['Is anybody unwell or hurt?', 'Stop, and tell the teacher at once'] }, ids = ['storm', 'hurt', 'rain'], END = 'Walk to the park';
    let list = ['rain', 'storm', 'hurt']; const fig = h('div'), out = h('div');
    const chart = () => svg(470, 330, { class: 'fig', style: 'max-width:520px;min-width:430px', 'aria-label': `A flowchart. ${list.map((k) => `${Q[k][0]} If yes: ${Q[k][1]}.`).join(' ')} If all are no: ${END}.` },
      g('path', { d: 'M110 6V290', stroke: '#1B2A4B', 'stroke-width': 2 }), list.map((k, i) => { const y = 54 + i * 88; return [g('path', { d: `M205 ${y}H262`, stroke: '#1B2A4B', 'stroke-width': 2 }), g('path', { d: `M110 ${y - 36}L208 ${y}L110 ${y + 36}L12 ${y}Z`, fill: '#fff', stroke: '#0B7A75', 'stroke-width': 3 }), g('text', { x: 110, y: y + 4, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 600 }, Q[k][0]), g('text', { x: 228, y: y - 7, 'font-size': 12 }, 'Yes'), g('text', { x: 116, y: y + 50, 'font-size': 12 }, 'No'), g('rect', { x: 262, y: y - 20, width: 204, height: 40, rx: 8, fill: '#E4F3F1', stroke: '#1B2A4B' }), g('text', { x: 364, y: y + 4, 'text-anchor': 'middle', 'font-size': 11 }, Q[k][1])]; }), g('rect', { x: 20, y: 288, width: 180, height: 36, rx: 8, fill: '#BFE3DF', stroke: '#1B2A4B' }), g('text', { x: 110, y: 311, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600 }, END));
    const ends = (day) => list.find((k) => day[k]);
    const draw = () => { fig.replaceChildren(h('div.scroll', {}, chart()), h('div', {}, list.map((k, i) => h('div', { style: 'display:flex;gap:6px;align-items:center;margin:6px 0' }, h('button.mini', { type: 'button', disabled: !i, 'aria-label': `Move “${Q[k][0]}” up`, onclick: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; out.replaceChildren(); api.say(''); draw(); } }, '↑'), h('button.mini', { type: 'button', disabled: i === 2, 'aria-label': `Move “${Q[k][0]}” down`, onclick: () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; out.replaceChildren(); api.say(''); draw(); } }, '↓'), h('span', {}, Q[k][0]))))); };
    const test = () => {
      let bad = 0; const rows = ALL3.map((v) => { const day = Object.fromEntries(ids.map((k, i) => [k, v[i]])), e = ends(day), wrong = (day.hurt || day.storm) && (e === 'rain' || !e); if (wrong) bad++; const r = h('tr', {}, ids.map((k) => h('td', {}, day[k] ? 'Yes' : 'no')), h('td', {}, e ? Q[e][1] : END), h('td', {}, wrong ? '✗ Not safe' : '✓')); if (wrong) r.className = 'miss'; return r; });
      out.replaceChildren(table(['Lightning?', 'Unwell?', 'Rain?', 'The chart ends at', ''], rows));
      bad ? api.no(`On ${some(bad, 'kind')} of day, the chart says something unsafe. Look at a red row. Which question ended the chart too early?`) : api.win(`All eight are safe. ${list[0] === 'hurt' ? 'You ask about people first.' : 'You ask about lightning first.'} The other question could also be first. On a day with both, what would you want to happen? Talk about it with a partner.`);
    };
    work.append(h('div.two', {}, fig, h('div', {}, row(btn('Test all eight days', test, '.main')), out))); draw();
  },
});

act('follow', {
  t: 'Follow the chart', dots: 1, book: '“Try it” a to c, and puzzle 1: at the library', ab: '“The way home”',
  p: 'The school shop lends out sports things. Its rule is this flowchart in words. Read from the top, and stop at the first answer that ends it.',
  build(work, api) {
    const ends = ['Come back in the afternoon', 'Bring it back first', 'Lend it, and write down the name', 'Ask the teacher'], area = h('div');
    work.append(h('ol', {}, h('li', {}, 'Is the shop closed? ', h('b', {}, 'Yes: '), ends[0], '. No: go on.'), h('li', {}, 'Does the student still have something from last week? ', h('b', {}, 'Yes: '), ends[1], '. No: go on.'), h('li', {}, 'Is it a ball or a rope? ', h('b', {}, 'Yes: '), ends[2], '. ', h('b', {}, 'No: '), ends[3], '.')), area); let streak = 0;
    function fresh() {
      const closed = Math.random() < 0.3, old = Math.random() < 0.4, thing = pick(['a football', 'a skipping rope', 'a javelin', 'a hockey stick', 'a netball']), easy = /ball|rope/.test(thing), r = closed ? 0 : old ? 1 : easy ? 2 : 3, asked = closed ? 1 : old ? 2 : 3;
      const facts = shuffle([`The student wants ${thing}.`, `The shop is ${closed ? 'closed' : 'open'}.`, old ? 'The student still has a bat from last week.' : 'The student has nothing from last week.']);
      area.replaceChildren(h('div.msg', {}, facts.join(' ')), row(...ends.map((t, i) => btn(t, () => { if (i === r) { streak++; const s = `Yes. The chart asked ${some(asked, 'question')}${asked < 3 ? ', and never looked at the rest' : ''}.`; streak >= 3 ? api.win(`${s} That is ${streak} in a row.`) : api.say(`${s} ${3 - streak} more in a row.`, 'good'); fresh(); } else { streak = 0; api.no('Start again at question 1, and put your finger on it. Which question gives the first answer that ends the chart?'); } }))));
    }
    fresh();
  },
});

act('twenty', {
  t: 'Stop at 20, a thousand times', dots: 2, ab: 'The game “Stop at 20”',
  p: ['You roll a dice and add. More than 20 scores 0. If you stop, you score your total. On paper, ten rounds do not prove much. Here, the chart can play a thousand rounds for you.', 'Which rule is the best? Test at least four of them: “Stop when the total is ... or more.”'],
  build(work, api) {
    let t = 12; const seen = new Map(), one = h('div'), out = h('div'), round1 = (x) => { let s = 0; const l = []; while (s < x) { const d = int(1, 6); s += d; l.push(d); } return [s > 20 ? 0 : s, l, s]; };
    const draw = () => out.replaceChildren(seen.size ? table(['Stop at', 'Average score', 'Rounds that end with 0', ''], [...seen].sort((a, b) => a[0] - b[0]).map(([k, [a, z]]) => [k, a.toFixed(1), `${Math.round(z * 100)} of 100`, h('div', { style: `height:16px;width:${a * 12}px;background:#0B7A75;border-radius:3px` })]), '.tight') : '');
    const many = () => {
      const l = range(1000).map(() => round1(t)[0]), old = seen.get(t); seen.set(t, [mean1(l, old, 0), mean1(l.map((x) => (x ? 0 : 1)), old, 1), (old?.[2] || 0) + 1]); draw();
      if ([14, 15, 16, 17].every((k) => seen.has(k))) return api.win('The best rules are 15 and 16, and they are equally good. Think of a total of 15. If you stop, you score 15. If you roll once more, you get 16, 17, 18, 19, 20 or 0, and the average of these six is also 15. At 17, rolling again is a mistake, and at 14, stopping is one.');
      api.say(`Now try another rule. Is ${t} better than ${t > 12 ? t - 1 : t + 1}?`);
    };
    const mean1 = (l, old, i) => { const m = sum(l) / l.length; return old ? (old[i] * old[2] + m) / (old[2] + 1) : m; };
    work.append(slider('Stop when the total is', 12, 20, 12, (v) => { t = v; }, { show: (v) => `${v} or more` }), row(btn('Play one round slowly', () => { const [s, l, all] = round1(t); one.replaceChildren(h('p', {}, `Dice: ${l.join(', ')}. Total ${all}. ${s ? `You stop, and score ${s}.` : 'Too much! You score 0.'}`)); }), btn('Play 1,000 rounds', many, '.main')), one, out);
  },
});

act('break', {
  t: 'Break the rule', dots: 2, book: '“Four kinds of test” and “Try it”', ab: '“Name the test” and “The thirsty plants”',
  p: 'Each machine should follow the sentence beside it. Somebody made a mistake when they built it. Give it a few test values. When you know what is wrong, choose the bug.',
  build(work, api) {
    const NONE = 'no reading', bugs = { edge: 'It is wrong exactly on the edge', none: 'It is wrong when there is no reading', low: 'It is wrong for very small numbers', far: 'It is wrong for very large numbers' };
    const M = [
      { name: 'The slide', rule: 'People of 1.3 m or taller may go down. If there is no reading, keep the gate shut.', unit: 'm', vals: [0.9, 1.2, 1.3, 1.4, 1.8, NONE], want: (v) => (v !== NONE && v >= 1.3 ? 'Gate opens' : 'Gate stays shut'), is: { edge: (v) => (v !== NONE && v > 1.3 ? 'Gate opens' : 'Gate stays shut'), none: (v) => (v === NONE || v >= 1.3 ? 'Gate opens' : 'Gate stays shut') } },
      { name: 'The parking gate', rule: 'The first 10 minutes are free, and 10 is still free. After that, pay $2. If the time is missing, call a person.', unit: 'min', vals: [0, 5, 9, 10, 11, 60, 900, NONE], want: (v) => (v === NONE ? 'Call a person' : v <= 10 ? 'Free' : 'Pay $2'), is: { edge: (v) => (v === NONE ? 'Call a person' : v < 10 ? 'Free' : 'Pay $2'), none: (v) => (v === NONE || v <= 10 ? 'Free' : 'Pay $2'), far: (v) => (v === NONE ? 'Call a person' : v <= 10 || v > 600 ? 'Free' : 'Pay $2') } },
      { name: 'The fish tank', rule: 'If the water is colder than 24 °C, turn the heater on. If there is no reading, ring the bell.', unit: '°C', vals: [2, 18, 23, 24, 25, 30, NONE], want: (v) => (v === NONE ? 'Bell rings' : v < 24 ? 'Heater on' : 'Heater off'), is: { edge: (v) => (v === NONE ? 'Bell rings' : v <= 24 ? 'Heater on' : 'Heater off'), none: (v) => (v !== NONE && v < 24 ? 'Heater on' : 'Heater off'), low: (v) => (v === NONE ? 'Bell rings' : v < 24 && v > 10 ? 'Heater on' : 'Heater off') } }];
    const area = h('div'); work.append(area); let bag = [];
    function fresh() {
      api.say(''); if (!bag.length) bag = shuffle(M.flatMap((m) => Object.keys(m.is).map((b) => [m, b])));
      const [m, bug] = bag.pop(), log = [], list = h('div'); let seen = false;
      const test = (v) => { const got = m.is[bug](v), want = m.want(v); if (log.some((x) => x[0] === v)) return; log.push([v, got, want]); if (got !== want) seen = true; list.replaceChildren(table(['Test', 'The machine', 'The sentence says'], log.map(([a, b, c]) => { const r = h('tr', {}, h('td', {}, a === NONE ? a : `${a} ${m.unit}`), h('td', {}, b), h('td', {}, c)); if (b !== c) r.className = 'miss'; return r; }))); api.say(got !== want ? 'Here the machine and the sentence disagree.' : ''); };
      const say = (b) => { if (!seen) return api.no('You have not seen it fail yet, so this would be a guess. Which value has nobody thought about?'); b === bug ? api.win(`Found it, with ${some(log.length, 'test')}. ${bugs[b]}. ${log.length <= 2 ? 'You went straight to the awkward values.' : 'Next time, begin with the edge and with “no reading”. Ordinary values rarely show anything.'}`) : api.no('Look at the red row. What is special about that value?'); };
      area.replaceChildren(h('div.tile', {}, h('h4', {}, m.name), h('p', {}, m.rule)), h('p.lab', {}, 'Test it with'), row(...m.vals.map((v) => btn(v === NONE ? NONE : `${v} ${m.unit}`, () => test(v)))), list, h('p.lab', {}, 'The bug'), row(...Object.keys(m.is).map((b) => btn(bugs[b], () => say(b)))), row(btn('Another machine', fresh)));
    }
    fresh();
  },
});

act('who', {
  t: 'A rule, examples or a person?', dots: 3, book: 'Puzzle 5',
  p: 'What is the best way to decide each of these? Give your own reason before you press.',
  build(work, api) {
    sorter(work, api, { bins: ['A written rule', 'Learning from examples', 'A person'], n: 6, end: 'Some of these can be argued. If you have a good reason for another answer, tell it to somebody.', items: [
      ['Switch on the corridor lights at 7 pm.', 0, 'It is the same every day, and easy to write down.'], ['Give $2 change for a $5 note and a $3 drink.', 0, 'The sum is exact, and it never changes.'], ['Let a card open the gate only if it is on the list.', 0, 'A list and one question are enough.'],
      ['Say which kind of bird is singing in a recording.', 1, 'Nobody can write down every song, but there are many recordings.'], ['Sort photos of leaves by the tree that they come from.', 1, 'Leaves are all a little different. Many examples show the pattern.'], ['Turn a spoken message into written words.', 1, 'People speak in many ways, and examples can show them.'],
      ['Decide if two friends who quarrelled are ready to share a table.', 2, 'It needs somebody who knows them and who listens.'], ['Decide if a student who fainted may go on with the race.', 2, 'It needs somebody who can look, ask, and take care of them.'], ['Choose which student gets the last place on the team.', 2, 'The student may ask why, and somebody must be able to answer.']] });
  },
});

unit({ id: 'heat1', lessons: [
  { t: 'From the air to a decision', course: 'heat1-1', acts: ['follow', 'order', 'twenty'] },
  { t: 'The day with no number', course: 'heat1-2', acts: ['break', 'who'] },
] });
