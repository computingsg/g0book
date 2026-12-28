// Unit 2: The bus that knows I am coming. All the people, records, messages and places are invented.
'use strict';

// ================================================================ lesson 1
act('machine', {
  t: 'Three changes for eight people', dots: 2, book: '“Remove one barrier, and help many” and puzzle 2', ab: '“Four doors”',
  p: ['The swimming complex has a new ticket machine. It is a flat screen, as high as a door, with tiny grey words, and it takes only a phone. Eight people try to buy a ticket.', 'There is money for three changes. Choose them, and open the doors.'],
  build(work, api) {
    const fixes = [['low', 'Lower the screen, so that a child can reach it'], ['real', 'Add real buttons with raised dots, and a voice'], ['large', 'Make the words large and dark'], ['cash', 'Take cards and coins too'], ['pics', 'Show a picture and a price for each ticket'], ['time', 'Take away the 10-second limit'], ['music', 'Play happy music'], ['app', 'Let people buy in an app at home']];
    const people = [['Mdm Halimah', 'left her reading glasses at home', [['large'], ['real']]], ['Mr Teo', 'uses a wheelchair and cannot reach the top half', [['low']]], ['Ravi, 11', 'has pocket money and no phone', [['cash', 'low']]], ['Grace', 'is blind', [['real']]], ['Ms Santos', 'is on holiday and reads very little English', [['pics']]], ['Mr Lee', 'has shaky hands and is slow to press', [['time'], ['real']]], ['Siti', 'holds a baby and has one free hand', [['time'], ['low']]], ['Ken', 'has a phone with an empty battery', [['cash']]]];
    const happy = (set) => people.map(([, , ways]) => ways.some((w) => w.every((f) => set.includes(f))));
    let best = 0; const ids = fixes.map((f) => f[0]);
    for (const a of ids) for (const b of ids) for (const c of ids) best = Math.max(best, happy([a, b, c]).filter(Boolean).length);
    let on = []; const out = h('div');
    const all = fixes.map(([k, t]) => { const b = btn(t, () => { if (!on.includes(k) && on.length === 3) return api.no('There is money for three. Turn one off first.'); on = on.includes(k) ? on.filter((x) => x !== k) : [...on, k]; all.forEach((e, i) => e.setAttribute('aria-pressed', on.includes(ids[i]))); api.say(`${on.length} of 3 chosen.`); }); b.setAttribute('aria-pressed', 'false'); return b; });
    const open = () => {
      if (on.length < 3) return api.no('Choose three changes first.');
      const ok = happy(on), n = ok.filter(Boolean).length;
      out.replaceChildren(table(['Who', 'What is true for them', 'Did they get a ticket?'], people.map(([a, b], i) => { const r = h('tr', {}, h('td', {}, h('b', {}, a)), h('td', {}, b), h('td', {}, ok[i] ? '✓ Yes' : '✗ Still stopped')); if (!ok[i]) r.className = 'miss'; return r; })));
      if (n === best) api.win(`${n} of 8 get in, and nobody can do better with three changes. Look at the ones who are still stopped. What would you say to them?`);
      else api.no(`${n} of 8 get in. It is possible to help ${best}.${on.includes('music') ? ' Music is pleasant, but whose barrier does it remove?' : on.includes('app') ? ' An app at home does not help a person who is standing in front of the machine without a phone.' : ' Which change would help more than one person?'}`);
    };
    work.append(h('div.cards', {}, all), row(btn('Open the doors', open, '.main')), out);
  },
});

act('colour', {
  t: 'Take the colour away', dots: 1, book: '“Try it” b: green and red',
  p: 'Some people cannot tell certain colours apart, and a black and white printout has no colour at all. Which of these four still tell you everything? Choose first. Then take the colour away.',
  build(work, api) {
    const dot = (c, t = '') => h('span', { style: `display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:${c};color:#fff;font-weight:700` }, t), G = '#26804F', X = '#D0453B';
    const signs = [['Quiz results', h('div', {}, h('p', {}, dot(G), ' Question 1'), h('p', {}, dot(X), ' Question 2'), h('p', {}, dot(G), ' Question 3')), false, 'All three dots look the same now.'],
      ['Toilet doors', h('div', {}, h('p', {}, dot(G, '✓'), ' Free'), h('p', {}, dot(X, '✗'), ' In use')), true, 'The tick, the cross and the words still work.'],
      ['Which line goes to the beach?', svg(230, 90, { style: 'width:100%', 'aria-label': 'A map with two crossing lines' }, g('path', { d: 'M10 20L220 70', stroke: G, 'stroke-width': 10 }), g('path', { d: 'M10 70L220 20', stroke: X, 'stroke-width': 10 }), g('text', { x: 10, y: 88, 'font-size': 13 }, 'The green line goes to the beach.')), false, 'The words say “green”, and you cannot see which line that is.'],
      ['Bin for bottles', h('div', {}, h('p', {}, h('span', { style: `background:${G};color:#fff;padding:5px 12px;border-radius:6px` }, 'BOTTLES'), ' ', h('span', { style: `background:${X};color:#fff;padding:5px 12px;border-radius:6px` }, 'PAPER'))), true, 'The colour helps, and the words do the work.']];
    const mine = Array(4).fill(false); let grey = false;
    const tiles = signs.map(([t, e], i) => { const b = btn('Still works', () => { mine[i] = !mine[i]; b.setAttribute('aria-pressed', mine[i]); }); b.setAttribute('aria-pressed', 'false'); const note = h('p', { style: 'font-size:16px' }); return { box: h('div.tile', {}, h('h4', {}, t), e, b, note), note, e }; });
    const look = btn('Take the colour away', () => {
      grey = !grey; look.textContent = grey ? 'Put the colour back' : 'Take the colour away'; tiles.forEach((x, i) => { x.e.style.filter = grey ? 'grayscale(1)' : ''; x.note.textContent = grey ? signs[i][3] : ''; });
      if (!grey) return api.say(''); const wrong = signs.filter((s, i) => s[2] !== mine[i]).length;
      wrong ? api.no(`${4 - wrong} of your 4 choices were right. Read the note under each one.`) : api.win('All four right. Use colour to help, and never let it carry the message alone.');
    }, '.main');
    work.append(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px' }, tiles.map((x) => x.box)), row(look));
  },
});

// ================================================================ lesson 2
act('jobs', {
  t: 'Four jobs in every machine', dots: 1, book: '“Try it” a, and puzzle 1', ab: '“Fill the gaps” and “Which job has gone wrong?”',
  p: 'Input comes in. Process works something out. Storage keeps something. Output tells or does something. Which job is each of these?',
  build(work, api) {
    const I = 0, P = 1, S = 2, O = 3;
    sorter(work, api, { bins: ['Input', 'Process', 'Storage', 'Output'], n: 6, end: 'Ask the four questions about the next machine that you meet.', items: [
      ['Smart watch: it feels each swing of your arm.', I, 'Something from the world comes in through a sensor.'], ['Smart watch: it works out how many steps that makes.', P, 'It turns one kind of information into another.'], ['Smart watch: it keeps your steps from every day this week.', S, 'It keeps them for later.'], ['Smart watch: it shakes when you reach your goal.', O, 'It tells you something, with a movement.'],
      ['Library gate: it reads the tag inside a book.', I, 'The number of the book comes in.'], ['Library gate: it checks if this book has been borrowed.', P, 'It compares the number with a list and decides.'], ['Library: a list of every book that is on loan.', S, 'The list is kept.'], ['Library gate: it rings.', O, 'It tells the people nearby.'],
      ['Game: you press the jump button.', I, 'You give the game something.'], ['Game: it works out if you landed on the platform.', P, 'It compares two positions and decides.'], ['Game: your highest score is there tomorrow too.', S, 'It was kept while the game was off.'], ['Game: a cheer from the speaker.', O, 'The game tells you something with sound.'],
      ['Rice cooker: it feels how hot the pot is.', I, 'The heat comes in through a sensor.'], ['Rice cooker: it decides that the rice is ready.', P, 'It compares the heat with a rule.'], ['Rice cooker: a light changes from red to green.', O, 'The light tells you.'],
      ['Photo booth: the camera takes your picture.', I, 'The picture comes in.'], ['Photo booth: it makes the picture brighter.', P, 'It works out new numbers for the picture.'], ['Photo booth: a paper photo slides out.', O, 'Something comes out for you.']] });
  },
});

act('stall', {
  t: 'You are the storage', dots: 2, book: '“Do it”: be a food stall', ab: '“Be a machine with one memory”',
  p: ['A customer calls out an order, one thing at a time. Then you must say how much it costs. The prices stay on the board.', 'Play three orders without notes. Then switch the notes on. What did the notes do for you?'],
  build(work, api) {
    const menu = [['toast', 2], ['egg', 1], ['tea', 2], ['noodles', 4], ['juice', 3], ['soup', 5]], area = h('div'); let notes = false, len = 3, timer = 0; const score = { true: [0, 0], false: [0, 0] };
    const tell = h('p'), stop = () => { clearInterval(timer); stops.delete(stop); };
    const tally = () => { tell.textContent = `Without notes: ${score.false[0]} of ${score.false[1]} right. With notes: ${score.true[0]} of ${score.true[1]} right.`; };
    function start() {
      stopAll(); api.say(''); const list = range(len).map(() => pick(menu)), total = sum(list.map((x) => x[1])); let i = 0; const voice = h('p.big', { 'aria-live': 'assertive', style: 'min-height:1.2em' }), pad = h('p');
      area.replaceChildren(voice, pad); stops.add(stop);
      const next = () => {
        if (i < list.length) { voice.textContent = `“${list[i][0]}${i === list.length - 1 ? ', please' : ''}”`; if (notes) pad.textContent = `Notes: ${list.slice(0, i + 1).map((x) => x[0]).join(', ')}`; i++; return; }
        stop(); voice.textContent = '“How much is that?”'; const input = h('input', { type: 'text', inputMode: 'numeric', size: 5, autocomplete: 'off', 'aria-label': 'Total in dollars' }); let used = false;
        area.append(h('form.nums', { onsubmit: (e) => {
          e.preventDefault(); if (used) return; const v = Number(input.value); if (!input.value.trim() || Number.isNaN(v)) return api.no('Type a number.'); used = true;
          const s = score[notes]; s[1]++; pad.textContent = `The order was: ${list.map((x) => `${x[0]} $${x[1]}`).join(', ')}.`;
          if (v === total) { s[0]++; len = Math.min(9, len + 1); score.true[1] && score.false[1] >= 2 ? api.win(`$${total} is right. The next order is longer. Your adding did not change when you switched the notes on. Only the storage did.`) : api.say(`$${total} is right. The next order is longer.`, 'good'); }
          else api.no(`It was $${total}. Was the adding wrong, or had you lost a part of the order?`);
          tally();
        } }, h('label.num', {}, '$ ', input), h('button.main', {}, 'Tell the customer'))); input.focus({ preventScroll: true });
      };
      next(); timer = setInterval(next, 1100);
    }
    tally(); work.append(h('p', {}, h('b', {}, 'Prices: '), menu.map(([a, b]) => `${a} $${b}`).join(', ')), choose('Notes', [[false, 'off'], [true, 'on']], false, (v) => { notes = v; }), row(btn('Next customer', start, '.main')), area, tell);
  },
});

// ================================================================ lesson 3
act('fault', {
  t: 'Who still hears the bell?', dots: 2, book: '“Try it”, and puzzle 5: nobody can print', ab: '“No internet at home”, and the game “Find the broken line”',
  p: 'The school bell is sent from the office to six speakers. One part is broken. Test a few speakers, and then choose the part that you would mend. Every test takes time, so do not test them all.',
  build(work, api) {
    const X = { box: [54, 120], a: [186, 60], b: [186, 180] }, speakers = ['Hall', 'Canteen', 'Gym', 'Library', 'Lab', 'Art room'], area = h('div'); work.append(area);
    const parts = ['office', 'a', 'b', 0, 1, 2, 3, 4, 5], label = (p) => (p === 'office' ? 'the office box' : p === 'a' ? 'Switch A' : p === 'b' ? 'Switch B' : `the speaker in the ${speakers[p]}`);
    const silent = (p, s) => p === 'office' || p === s || (p === 'a' && s < 3) || (p === 'b' && s >= 3);
    function fresh() {
      api.say(''); const broken = pick([...parts, 'a', 'b', 'office']), first = pick(range(6).filter((s) => silent(broken, s))), known = new Map([[first, false]]); let over = false;
      const mendList = pickList('The part that I would mend', parts.map((p) => [p, label(p)[0].toUpperCase() + label(p).slice(1)]), 'office');
      const fits = () => parts.filter((p) => [...known].every(([s, ok]) => silent(p, s) !== ok));
      const press = (p) => {
        if (over) return; const f = fits();
        if (!f.includes(p)) return api.no(p === 'office' || p === 'a' || p === 'b' ? `It cannot be ${label(p)}. A speaker that needs it still works.` : `It cannot be ${label(p)}, because of what you have seen.`);
        if (f.length > 1) return api.no(`It could be ${label(p)}. But it could also be ${listOf(f.filter((x) => x !== p).map(label), 'or')}. Which speaker would tell you more?`);
        over = true; const n = known.size - 1; draw(); api.win(`Mended: ${label(broken)}. You needed ${some(n, 'test')}. ${n <= 2 ? 'That is quick.' : 'Two tests can be enough: one speaker on the same switch, and one on the other.'}`);
      };
      const test = (s) => { if (known.has(s) || over) return; known.set(s, !silent(broken, s)); draw(); api.say(`${speakers[s]}: ${known.get(s) ? 'the bell rings' : 'nothing'}. ${known.size - 1 === 1 ? '1 test' : `${known.size - 1} tests`} so far.`); };
      const node = (x, y, w, text, fill, on, extra) => g('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': extra, onclick: on, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on(); } } }, g('rect', { x: x - w / 2, y: y - 19, width: w, height: 38, rx: 9, fill, stroke: '#1B2A4B', 'stroke-width': 2 }), g('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600, fill: '#1B2A4B' }, text));
      function draw() {
        area.replaceChildren(h('div.msg', {}, h('b', {}, `Message from the ${speakers[first]}`), 'We did not hear the bell!'), h('div.scroll', {}, svg(412, 246, { class: 'fig', role: 'group', style: 'max-width:560px', 'aria-label': 'The office box sends the bell to Switch A and Switch B. Switch A feeds the Hall, Canteen and Gym. Switch B feeds the Library, Lab and Art room.' },
          ['a', 'b'].map((k) => g('path', { d: `M${X.box} L${X[k]}`, stroke: '#5B6472', 'stroke-width': 3 })), range(6).map((s) => g('path', { d: `M${X[s < 3 ? 'a' : 'b']} L345 ${22 + s * 40}`, stroke: '#5B6472', 'stroke-width': 3 })),
          node(...X.box, 100, 'Office box', '#fff', () => press('office'), 'Mend the office box'), node(...X.a, 100, 'Switch A', '#fff', () => press('a'), 'Mend Switch A'), node(...X.b, 100, 'Switch B', '#fff', () => press('b'), 'Mend Switch B'),
          range(6).map((s) => { const k = known.get(s); return node(345, 22 + s * 40, 124, k === undefined ? speakers[s] : `${k ? '✓' : '✗'} ${speakers[s]}`, k === undefined ? '#fff' : k ? '#BFE3DF' : '#F6C9BE', () => press(s), `Mend the speaker in the ${speakers[s]}`); }))),
        h('p.lab', {}, 'Test a speaker'), row(...range(6).filter((s) => !known.has(s)).map((s) => btn(speakers[s], () => test(s)))), h('div.fields', {}, mendList, btn('Mend it', () => press(Number.isNaN(+mendList.querySelector('select').value) ? mendList.querySelector('select').value : +mendList.querySelector('select').value), '.main')), h('p', {}, 'You can also press the part in the picture.'), row(btn('Another day, another fault', fresh)));
      }
      draw();
    }
    fresh();
  },
});

act('lines', {
  t: 'Lines that cannot be cut', dots: 3, book: '“Do it”: strings in a circle, and puzzle 8: a ring of clinics', ab: '“Islands and cables” and “A spare that does not help”',
  p: 'Join the six clinics, so that each one can still reach every other one after a line is cut. Press two clinics to add a line, or to take it away. Lines are expensive.',
  build(work, api) {
    const N = 6, P = range(N).map((i) => [170 + 130 * Math.sin(i * Math.PI / 3), 150 - 125 * Math.cos(i * Math.PI / 3)]), name = 'ABCDEF', key = (a, b) => [a, b].sort().join('-'); let lines = new Set(), first = null, cuts = 1; const area = h('div');
    const joined = (set) => { const seen = new Set([0]), q = [0]; while (q.length) { const a = q.pop(); for (const l of set) { const [x, y] = l.split('-').map(Number), o = x === a ? y : y === a ? x : -1; if (o >= 0 && !seen.has(o)) { seen.add(o); q.push(o); } } } return seen; };
    const tap = (i) => { if (first === null) first = i; else { if (first !== i) { const k = key(first, i); lines.has(k) ? lines.delete(k) : lines.add(k); } first = null; } api.say(''); draw(); };
    const test = () => {
      const all = [...lines], need = cuts === 1 ? 6 : 9; if (joined(all).size < N) return api.no(`${name[range(N).find((i) => !joined(all).has(i))]} cannot reach A even now. Join them all first.`);
      const sets = cuts === 1 ? all.map((x) => [x]) : all.flatMap((x, i) => all.slice(i + 1).map((y) => [x, y])), nice = (l) => l.split('-').map((i) => name[i]).join(' to ');
      const bad = sets.find((c) => joined(all.filter((l) => !c.includes(l))).size < N);
      if (bad) { draw(bad); const s = joined(all.filter((l) => !bad.includes(l))); return api.no(`I cut ${listOf(bad.map(nice))}. Now ${listOf(range(N).filter((i) => !s.has(i)).map((i) => name[i]))} cannot reach A.`); }
      const text = `I tried all ${sets.length} ways to cut ${cuts === 1 ? 'one line' : 'two lines'}. Everybody can still reach everybody.`;
      all.length === need ? api.win(`${text} ${all.length} lines is the smallest number that can do this. Each clinic needs at least ${cuts + 1} lines.`) : api.say(`${text} You used ${all.length} lines. Can you do it with fewer?`, 'good');
    };
    function draw(bad = []) {
      area.replaceChildren(h('div.side', {}, svg(340, 300, { class: 'fig', role: 'group', style: 'width:min(400px,100%)', 'aria-label': `Six clinics. Lines: ${[...lines].map((l) => l.split('-').map((i) => name[i]).join('')).join(', ') || 'none'}` }, [...lines].map((l) => { const [a, b] = l.split('-'); return g('path', { d: `M${P[a]}L${P[b]}`, stroke: bad.includes(l) ? '#C2182F' : '#0B7A75', 'stroke-width': 5, 'stroke-dasharray': bad.includes(l) ? '6 9' : null }); }),
        P.map(([x, y], i) => g('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': `Clinic ${name[i]}`, onclick: () => tap(i), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); area.querySelectorAll('g[role=button]')[i].focus(); } } }, g('circle', { cx: x, cy: y, r: 23, fill: first === i ? '#FFC93C' : '#fff', stroke: '#1B2A4B', 'stroke-width': 3 }), g('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, name[i])))),
      h('div', {}, h('p', {}, h('span.big', {}, lines.size), lines.size === 1 ? ' line' : ' lines'), first === null ? null : h('p', {}, `From ${name[first]} to...`), row(btn('Test every cut', test, '.main'), btn('Clear', () => { lines = new Set(); first = null; api.say(''); draw(); })))));
    }
    work.append(choose('It must survive', [[1, 'any one cut'], [2, 'any two cuts']], 1, (v) => { cuts = v; api.say(''); draw(); }), area); draw();
  },
});

// ================================================================ lesson 4
act('proof', {
  t: 'What does the locker know?', dots: 1, book: '“Try it” a to d, and puzzle 3: three times in a locker', ab: '“The quiet Wednesday” and “What would you check?”',
  p: 'A sports hall has lockers that open with a card. This is one day of Locker 31. Read it, and then sort the sentences.',
  build(work, api) {
    work.append(table(['Time', 'What was recorded'], [['3.05 pm', 'Locker 31 opened with card 5520'], ['3.06 pm', 'Locker 31 closed'], ['4.40 pm', 'Locker 31 opened with card 5520'], ['4.58 pm', 'Locker 31 closed'], ['8.15 pm', 'Locker 31 opened with the office key'], ['8.16 pm', 'Locker 31 closed']], '.tight'));
    sorter(work, api, { bins: ['The record proves it', 'It fits, but it is a guess', 'The record says no'], n: 6, end: 'A guess can be a good one and still be wrong. Say “perhaps” when you guess.', items: [
      ['The locker was opened three times.', 0, 'There are three lines with “opened”.'], ['Card 5520 was used before 4 pm.', 0, 'It was used at 3.05 pm.'], ['The door was open for 18 minutes in the afternoon.', 0, 'It opened at 4.40 pm and closed at 4.58 pm.'], ['Two different ways were used to open it.', 0, 'A card and the office key.'],
      ['The owner played badminton.', 1, 'Nothing in the record says what anybody played.'], ['Somebody forgot a bag, and the office took it out.', 1, 'It fits the visit at 8.15 pm. So does a cleaner who checks every locker.'], ['The same person opened it at 3.05 pm and at 4.40 pm.', 1, 'It was the same card. A card can be lent to a friend.'], ['The owner was in a hurry at 3.05 pm.', 1, 'One minute is short, but that may be normal.'],
      ['Card 5520 opened the locker in the evening.', 2, 'In the evening, it was the office key.'], ['Nobody opened the locker after 5 pm.', 2, 'It was opened at 8.15 pm.'], ['The locker was open at 6 pm.', 2, 'It had been closed at 4.58 pm.']] });
  },
});

act('stories', {
  t: 'One receipt, many people', dots: 2, book: '“Do it”: an invented shopping receipt',
  p: 'Somebody bought these things. Six people were in the shop. Rule out only the people that the receipt really rules out.',
  build(work, api) {
    const cases = [
      { r: ['Tuesday, 4.10 pm', 'cat food', 'cat food', 'milk', 'birthday candles', 'Paid with a student card'], p: [['Amir, 13', 'His neighbour is away, and he feeds the neighbour’s cat.', 1], ['Mdm Goh, 70', 'She has two cats, and paid with coins.', 0], ['Jia Hui, 14', 'She has no pet. Her aunt sent her with a list.', 1], ['Mr Kumar, 45', 'He is the cat club’s teacher. He has a staff card.', 0], ['Lena, 13', 'She has a dog.', 1], ['Bo, 14', 'He left the shop at 3.50 pm.', 0]], why: 'Amir, Jia Hui and Lena all fit. The receipt knows the time and the card. It does not know who has a cat.' },
      { r: ['Saturday, 9.30 am', '30 bottles of water', '30 buns', 'sun cream', '1 football', 'Delivered to the school gate'], p: [['Mr Rahim', 'He takes the hiking club out today.', 1], ['Pei Shan', 'She has a family picnic in the park, and carried everything there herself.', 0], ['Coach Lim', 'His team has a match at school.', 1], ['Nora', 'She paid, because her mother runs the school fair today.', 1], ['Dev', 'He shopped on Friday evening.', 0], ['Mrs Ong', 'She does not like football. She helps the primary school next door, and used the same gate.', 1]], why: 'Four people fit. One football makes you think of a team, but the hiking club may want to play too.' }];
    const area = h('div'); work.append(area); let k = 0;
    function fresh() {
      const c = cases[k++ % cases.length], out = new Set(); api.say('');
      const all = c.p.map(([n, t], i) => { const b = h('button', { type: 'button', style: 'text-align:left;font-weight:500', 'aria-pressed': 'false', onclick: () => { out.has(i) ? out.delete(i) : out.add(i); b.setAttribute('aria-pressed', out.has(i)); b.querySelector('b').textContent = `${n}${out.has(i) ? ' (ruled out)' : ''}`; } }, h('b', {}, n), h('br'), t); return b; });
      const check = () => {
        const over = c.p.findIndex((p, i) => p[2] && out.has(i)), under = c.p.findIndex((p, i) => !p[2] && !out.has(i));
        if (over >= 0) return api.no(`You ruled out ${c.p[over][0].split(',')[0]}. Which line of the receipt says no? If there is none, it was a guess.`);
        if (under >= 0) return api.no(`${c.p[under][0].split(',')[0]} is still in. Compare the story with the time, the payment and the delivery.`);
        api.win(c.why);
      };
      area.replaceChildren(h('div.side', {}, h('div.msg', { style: 'border-radius:4px;min-width:210px' }, h('b', {}, 'RECEIPT'), c.r.map((x) => h('div', {}, x))), h('div', { style: 'display:grid;gap:8px' }, all)), row(btn('Check', check, '.main'), btn('Another receipt', fresh)));
    }
    fresh();
  },
});

// ================================================================ lesson 5
act('sign', {
  t: 'Be the sign, a hundred times', dots: 2, book: 'The game “Be the sign”', ab: '“How long is the queue?”', p: ['In the book, you play five rounds with a dice. Here you can play a hundred. In each minute, the bus stays for a red light or goes one stop further. Your stop is six moves away.', 'You write the rule. The learner uses the average of the times that it has seen. Before you start, predict who will win.'],
  build(work, api) {
    let rule = 6, red = 2, memory = 0, past = [], log = []; const out = h('div');
    const ride = () => { let at = 0, t = 0; while (at < 6) { t++; if (int(1, 6) > red) at++; } return t; };
    const says = () => { const m = memory ? past.slice(-memory) : past; return m.length ? Math.round(sum(m) / m.length) : 6; };
    const go = (n) => {
      range(n).forEach(() => { const l = says(), real = ride(); past.push(real); log.push({ rule, l, real, red }); }); draw();
      if (log.length >= 60) { const e = (f) => sum(log.slice(-50).map((x) => Math.abs(x.real - f(x)))) / 50, a = e((x) => x.rule), b = e((x) => x.l); api.win(`In the last 50 rounds, your rule missed by ${a.toFixed(1)} minutes on average, and the learner by ${b.toFixed(1)}. ${Math.abs(a - b) < 0.25 ? 'That is nearly the same. A good rule can do as well as a learner, if somebody has thought about it.' : a > b ? 'Can you write a better rule? Look at the real times.' : 'Your rule is better. Do the learner’s old examples still fit the road?'}`); }
      else api.say(`${some(log.length, 'round')} so far. Play at least 60 before you decide.`);
    };
    function draw() {
      const c = log.map((x) => Math.abs(x.real - x.rule) - Math.abs(x.real - x.l)), w = [c.filter((x) => x < 0).length, c.filter((x) => x > 0).length, c.filter((x) => x === 0).length], show = log.slice(-60), W = 680, X = (i) => 34 + i * (W - 44) / 60, top = Math.max(16, ...show.map((x) => x.real)), Y = (v) => 190 - v * 170 / top;
      const path = (f) => show.map((x, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(f(x))}`).join('');
      out.replaceChildren(h('p', {}, h('b', {}, 'Closer: '), `your rule ${w[0]}, the learner ${w[1]}, the same ${w[2]}. The learner now says ${says()}.`), log.length ? svg(W, 214, { class: 'fig', 'aria-label': 'The real times, your rule and the learner in the last 60 rounds' }, [0, 5, 10, 15, 20, 25, 30].filter((v) => v <= top).map((v) => [g('path', { d: `M30 ${Y(v)}H${W}`, stroke: '#D7DEE5' }), g('text', { x: 24, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#5B6472' }, v)]), show.map((x, i) => g('circle', { cx: X(i), cy: Y(x.real), r: 4, fill: x.red === 2 ? '#8A97A6' : '#1B2A4B' })), g('path', { d: path((x) => x.rule), fill: 'none', stroke: '#C9431F', 'stroke-width': 3, 'stroke-dasharray': '7 5' }), g('path', { d: path((x) => x.l), fill: 'none', stroke: '#0B7A75', 'stroke-width': 3 }), g('text', { x: 34, y: 211, 'font-size': 12, fill: '#5B6472' }, 'Dots: real minutes. Broken line: your rule. Full line: the learner.')) : '');
    }
    const last = () => { const x = log.at(-1); if (log.length < 60) api.say(`Real time ${x.real}. Your rule said ${x.rule}, and the learner said ${x.l}.`); };
    work.append(h('div.fields', {}, slider('My rule says', 6, 24, 6, (v) => { rule = v; }, { show: (v) => `${v} minutes` }), pickList('The learner remembers', [[0, 'every round'], [10, 'the last 10 rounds']], 0, (v) => { memory = +v; draw(); }), pickList('The road', [[2, 'quiet: red on 1 or 2'], [4, 'busy: red on 1, 2, 3 or 4']], 2, (v) => { red = +v; api.say(red === 4 ? 'The road is busier now. The learner still remembers the quiet days. What will it say?' : ''); })), row(btn('Play 1 round', () => { go(1); last(); }), btn('Play 20 rounds', () => go(20), '.main'), btn('Start again', () => { past = []; log = []; api.say(''); draw(); })), out); draw();
  },
});

act('average', {
  t: 'One bad day', dots: 2, book: '“Try it” b, and puzzle 7: one bad day',
  p: 'A learner predicts tomorrow with the average of past journeys. One of them was very unusual.',
  build(work, api) {
    numbers(work, api, () => {
      const [a, bad] = until(() => { const n = int(3, 4), m = int(8, 16), a2 = range(n).map(() => m + int(-2, 2)); return [a2, m + int(12, 30)]; }, ([x, y]) => Number.isInteger(sum(x) / x.length) && Number.isInteger((sum(x) + y) / (x.length + 1)) && !(y === 22 && x.length === 4)), all = shuffle([...a, bad]), A = (sum(a) + bad) / all.length, B = sum(a) / a.length;
      return { q: h('p', {}, 'Past journeys: ', h('b', {}, listOf(all)), ' minutes.'), ask: [['Average of all:', A, 'min'], [`Without the ${bad}:`, B, 'min']], hint: ([v, w]) => (v === A ? `The first average is right. Now leave out ${bad}, and divide by ${a.length}.` : w === B ? `The second one is right. For the first, add all ${all.length} numbers and divide by ${all.length}.` : `Add the numbers first. All of them together make ${sum(all)}. How many journeys are there?`), why: `One day moved the average by ${A - B} minutes. For an ordinary day, ${B} is closer. But the bad day did happen, so do not hide it. Say that such days exist.` };
    });
  },
});

act('learnyou', {
  t: 'It learns how you play', dots: 2, ab: '“Learn your friend”',
  p: ['Play rock, paper, scissors against a learner. It remembers one thing about you: what you play after each move. It says what it expects, and only after you have chosen. Can you be hard to learn?'],
  build(work, api) {
    const M = ['rock', 'paper', 'scissors'], out = h('div'); let t, last, n, hit, score;
    const reset = () => { t = M.map(() => [0, 0, 0]); last = null; n = 0; hit = 0; score = [0, 0, 0]; api.say(''); draw(); };
    const draw = () => out.replaceChildren(h('p', {}, h('b', {}, 'You '), score[0], h('b', {}, ', the learner '), score[1], h('b', {}, ', equal '), score[2]), table(['After this move...', ...M.map((m) => `you play ${m}`)], t.map((r, i) => { const e = h('tr', {}, h('td', {}, M[i]), r.map((x) => h('td', {}, x))); if (i === last) e.style.background = '#FFF3CC'; return e; }), '.tight'), h('p', { style: 'font-size:16px' }, last === null ? 'The table is empty, so the learner can only guess.' : 'The yellow row is the one that it will use next.'));
    const go = (me) => {
      const r = last === null ? [0, 0, 0] : t[last], top = Math.max(...r), think = pick(range(3).filter((i) => r[i] === top)), it = (think + 1) % 3, knew = top > 0; n++;
      if (think === me) hit++; const w = me === it ? 2 : (me + 3 - it) % 3 === 1 ? 0 : 1; score[w]++;
      if (last !== null) t[last][me]++; last = me; draw();
      const text = `You played ${M[me]}. It ${knew ? 'expected' : 'guessed'} ${M[think]}, and played ${M[it]}. ${['You win.', 'The learner wins.', 'Equal.'][w]}`;
      if (n < 30) return api.say(`${text} Round ${n} of 30.`);
      api.win(`${text} After ${n} rounds, it knew your move ${hit} times, which is ${Math.round(hit / n * 100)} in 100. Pure guessing gives about 33. ${hit / n > 0.42 ? 'It found a habit. Look at the table: which row gave you away?' : 'It found almost nothing. Did you use a dice, or were you just careful?'}`);
    };
    work.append(row(...M.map((m, i) => btn(m[0].toUpperCase() + m.slice(1), () => go(i), '.main'))), out, row(btn('Start again', reset))); reset();
  },
});

// ================================================================ lesson 6
act('thief', {
  t: 'How long can it last?', dots: 2, book: '“Try it” a, and puzzle 9: too short a list', ab: '“The bicycle lock” and “Words from two dice”',
  p: 'You choose what a password is made of, and how long it is. You never type one here. Please never type a real one into a page like this. How many possibilities must a thief try?',
  build(work, api) {
    const kinds = [['digits', 'digits, 0 to 9', 10, 'digit'], ['letters', 'small letters', 26, 'letter'], ['mixed', 'letters, digits and signs', 90, 'character'], ['few', 'words from a list of 100', 100, 'word'], ['many', 'words from a list of 7,000', 7000, 'word']], speeds = [[1000, '1,000 tries a second'], [1000000, '1 million tries a second'], [10000000000, '10 billion tries a second']];
    let k = 'digits', n = 4, speed = 1000; const out = h('div'), YEAR = 31557600;
    const time = (s) => { const u = [['second', 1], ['minute', 60], ['hour', 3600], ['day', 86400], ['year', YEAR]]; if (s < 1) return 'less than a second'; const [name, d] = u.filter((x) => s >= x[1]).at(-1), v = s / d; return v >= 1e9 ? 'more than a billion years' : `about ${some(v < 10 ? Math.round(v) : Number(v.toPrecision(2)), name)}`; };
    const draw = () => {
      const [, text, size, one] = kinds.find((x) => x[0] === k), total = size ** n, s = total / speed, shown = total < 1e15 ? total.toLocaleString('en-SG') : `1 followed by about ${Math.floor(Math.log10(total))} zeros`;
      out.replaceChildren(h('p', {}, range(Math.min(n, 4)).map(() => size.toLocaleString('en-SG')).join(' × '), n > 4 ? ` × ... (${n} times)` : '', ' = ', h('b', {}, shown), ' possibilities'), h('p', {}, h('span.big', {}, time(s)), ' to try them all'));
      if (s > 100 * YEAR && speed === 1e10 && n <= 6) api.win(`${some(n, one)} from ${size === 7000 ? 'a long list' : text} would keep even the fast thief busy for more than 100 years. This is true only if chance chooses the words. A line from a song is tried early.`);
      else api.say(speed === 1e10 && s > 100 * YEAR ? 'That lasts, but could you remember it? Try to do it with six parts or fewer.' : '');
    };
    work.append(choose('Made of', kinds.map((x) => [x[0], x[1]]), k, (v) => { k = v; draw(); }), h('div.fields', {}, slider('How many', 1, 14, 4, (v) => { n = v; draw(); }), pickList('The thief makes', speeds, 1000, (v) => { speed = +v; draw(); })), out, h('p', {}, h('b', {}, 'Your goal: '), 'last more than 100 years against 10 billion tries a second, with no more than six parts to remember.')); draw();
  },
});

act('stop', {
  t: 'Words that should make you stop', dots: 1, book: '“Try it” b: underline two things', ab: '“Go on, or stop?”',
  p: 'Press every part of the message that should make you stop. If the message is fine, press nothing. Then check.',
  build(work, api) {
    // [text, 1 if it is a warning, why]
    const all = [
      { from: 'Unknown number', m: [['Hi, this is the camp office.'], ['Your camp place will be given away at 6 pm today', 1, 'hurry'], ['unless you confirm.'], ['Reply with the 6 digits that we have just sent you.', 1, 'a code']], act: 'Stop. Ask the teacher in charge, in school or on the number that you already have.' },
      { from: 'Chess club, group chat', m: [['Hi all, no training this Thursday.'], ['The hall is used for exams.'], ['See you next week, same time.'], ['Ask Mr Nathan if you have a question.']], act: 'This one asks for nothing, sends no link, and tells you whom to ask. You may simply read it.' },
      { from: 'Your cousin’s new account', m: [['Hey, it’s me! I lost my phone, so this is my new account.', 1, 'a friend whom you cannot check'], ['Can you buy me a gift card and send me the number?', 1, 'money'], ['I’ll pay you back on Sunday.'], ['Don’t call me, I’m in class.', 1, 'it stops you from checking']], act: 'Stop. Call the number that you had before, or ask an aunt or uncle.' },
      { from: 'Game Prize Team', m: [['Congratulations! You won 5,000 gems.', 1, 'a prize from nowhere'], ['Log in on this page to collect them:', 1, 'it wants your password'], ['game-gems-free.example', 1, 'a strange address'], ['Only the first 50 players will get them.', 1, 'hurry']], act: 'Stop. Open the game itself, in the usual way. If there is a prize, you will see it there.' },
      { from: 'School library', m: [['Your book “The Night Garden” is due on Friday.'], ['You can bring it back at the counter, or borrow it again there.'], ['Thank you!']], act: 'This one is fine. If you are not sure, walk to the counter. That is always a safe way to check.' }];
    const area = h('div'); work.append(area); let k = 0;
    function fresh() {
      api.say(''); const x = all[k++ % all.length], on = new Set();
      const parts = x.m.map(([t], i) => { const b = h('button', { type: 'button', 'aria-pressed': 'false', style: 'font-weight:500;text-align:left;border-width:1.5px', onclick: () => { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); } }, t); return b; });
      const check = () => {
        const miss = x.m.filter((p, i) => p[1] && !on.has(i)), extra = x.m.filter((p, i) => !p[1] && on.has(i));
        if (extra.length) return api.no(`“${extra[0][0]}” is an ordinary sentence. It does not hurry you, and it asks for nothing secret.`);
        if (miss.length) return api.no(`There ${miss.length === 1 ? 'is one more part' : `are ${miss.length} more parts`} that should make you stop. Look for hurry, secrets, money, and anything that keeps you from checking.`);
        const why = x.m.filter((p) => p[1]).map((p) => p[2]); api.win(`${why.length ? `You found: ${listOf(why)}. ` : ''}${x.act}${why.length ? ' You can also ask the ScamShield Helpline, 1799.' : ''}`);
      };
      area.replaceChildren(h('div.msg', {}, h('b', {}, x.from), h('div', { style: 'display:grid;gap:7px;margin-top:6px;justify-items:start' }, parts)), row(btn('Check', check, '.main'), btn('Next message', fresh)));
    }
    fresh();
  },
});

unit({ id: 'unit2', lessons: [
  { t: 'Who is the sign for?', course: 'bus-1', acts: ['colour', 'machine'] },
  { t: 'One tap', course: 'bus-2', acts: ['jobs', 'stall'] },
  { t: 'Remove one part', course: 'bus-3', acts: ['fault', 'lines'] },
  { t: 'What the taps say', course: 'bus-4', acts: ['proof', 'stories'] },
  { t: 'A rule or a memory?', course: 'bus-5', acts: ['sign', 'learnyou', 'average'] },
  { t: 'Keep your keys', course: 'bus-6', acts: ['stop', 'thief'] },
] });
