// Unit 5: What would Badang do? The stories, places and players here are invented, except where a page says otherwise.
'use strict';

// ------------------------------------------------ 1 Find the parts of a story
act('paths', {
  t: 'Count the paths', dots: 2, ab: '“Dress the hero” and “When the paths explode”', book: '“Try it” a and b',
  p: 'Each box is a moment in a story. Each arrow is a choice. Sometimes two arrows meet again, and sometimes a story ends early. How many different ways lead from START to an ending?',
  build(work, api) {
    numbers(work, api, () => {
      const cols = until(() => { const c = [1, int(2, 3), int(1, 3), int(2, 3)], out = c.slice(0, 3).map((n, k) => range(n).map((i) => { const to = shuffle(range(c[k + 1])).slice(0, int(1, Math.min(3, c[k + 1]))); return k > 0 && n > 1 && i === n - 1 && Math.random() < 0.4 ? [] : (k === 0 ? range(c[1]) : to).sort(); })); return { c, out }; }, ({ c, out }) => range(2).every((k) => range(c[k + 1]).every((j) => out[k].some((l) => l.includes(j)))) && range(c[3]).every((j) => out[2].some((l) => l.includes(j))) && out.flat(2).length >= 6);
      const ways = (k, i) => (k === 3 || !cols.out[k][i].length ? 1 : sum(cols.out[k][i].map((j) => ways(k + 1, j)))), all = ways(0, 0), ends = cols.c[3] + cols.out.flat().filter((l) => !l.length).length;
      const at = (k, i) => [52 + k * 148, 100 + (i - (cols.c[k] - 1) / 2) * 66], early = (k, i) => k < 3 && !cols.out[k][i].length;
      const pic = svg(560, 205, { class: 'fig', style: 'max-width:640px;min-width:460px', 'aria-label': `A map with ${cols.out.flat(2).length} arrows and ${some(ends, 'ending')}` }, g('defs', {}, g('marker', { id: 'ar5', viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: 'auto' }, g('path', { d: 'M0 0L8 4L0 8Z', fill: '#1B2A4B' }))),
        cols.out.map((l, k) => l.map((to, i) => to.map((j) => { const [x, y] = at(k, i), [u, v] = at(k + 1, j); return g('path', { d: `M${x + 42} ${y}L${u - 42} ${v}`, stroke: '#1B2A4B', 'stroke-width': 2, 'marker-end': 'url(#ar5)' }); }))),
        cols.c.map((n, k) => range(n).map((i) => { const [x, y] = at(k, i), end = k === 3 || early(k, i); return [g('rect', { x: x - 40, y: y - 20, width: 80, height: 40, rx: 9, fill: k === 0 ? '#0B7A75' : end ? '#FFD9A8' : '#E4F3F1', stroke: '#1B2A4B', 'stroke-width': 1.5 }), g('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600, fill: k === 0 ? '#fff' : '#1B2A4B' }, k === 0 ? 'START' : end ? 'END' : `Scene ${k}${'abc'[i]}`)]; })));
      return { q: h('div.scroll', {}, pic), ask: [['Paths:', all]], hint: ([v]) => (v === ends ? 'That is the number of endings. Several paths can lead to the same ending.' : 'Start at the right side. Write a 1 beside every END. Then go left: each scene gets the sum of the boxes that its arrows point to.'), why: `Yes, ${some(all, 'path')}, but only ${some(ends, 'ending')}. To be sure that this game works, you must play it ${some(all, 'time')}.` };
    }, { next: 'Another story' });
  },
});

act('walk', {
  t: 'The story with a hole', dots: 1, ab: '“Night at the museum” and “The book with a trap”', book: '“Draw the paths before you write the program”',
  p: ['A small game about a night at the beach. Every question has two or three answers, and every path should have an ending. But on exactly one path, the writer forgot something.', 'Play until you find it. How will you remember which paths you have tried?'],
  build(work, api) {
    const Q = [['You hear a strange sound at the beach. What do you take with you?', ['a torch', 'a drum', 'a cooking pot']], ['A turtle is caught in an old net. What do you do?', ['cut the net', 'call for help']]], E = { torch: ['By the light of the torch, you see every knot. The turtle is free. THE END', 'People see your light, and come running. THE END'], drum: ['You drum, and the turtle stays calm while you cut. THE END', 'The drum wakes the whole village. THE END'], pot: ['You carry water in the pot, and keep the turtle wet while you cut. THE END', 'You hit the pot like a bell. Two fishermen come. THE END'] }, K = ['torch', 'drum', 'pot'];
    const hole = [int(0, 2), int(0, 1)], seen = new Map(), stage = h('div'), log = h('div'), final = h('div'); let turns = 0; work.append(stage, log, final);
    const ask = (i, a) => stage.replaceChildren(h('div.msg', {}, Q[i][0]), row(...Q[i][1].map((t, k) => btn(t, () => (i ? end(a, k) : ask(1, k))))));
    function end(a, b) {
      turns++; const broken = a === hole[0] && b === hole[1]; seen.set(`${a}${b}`, broken);
      stage.replaceChildren(h('div.msg', {}, broken ? '...' : E[K[a]][b]), row(btn('Play again', () => ask(0), '.main')));
      log.replaceChildren(table(['Paths you have walked', 'What happened'], [...seen].map(([k, bad]) => [`${Q[0][1][k[0]]}, then ${Q[1][1][k[1]]}`, bad ? 'Nothing! The game just stops.' : 'an ending']), '.tight'));
      if (broken) api.win(`Found, after ${some(turns, 'game')}. There are 3 × 2 = 6 paths. ${seen.size < 6 ? `You have walked ${seen.size} of them. Could there be a second hole? Only the other ${6 - seen.size} can tell you.` : 'You have walked all six, so there is no second hole.'}`); else api.say(turns > seen.size ? 'You have walked this path before. The list shows which ones are done.' : '');
    }
    ask(0);
  },
});

// ------------------------------------------------ 2 From blocks to words
const VAR = [['boats', 'boats'], ['mangoes', 'mangoes'], ['lamps', 'lamps'], ['points', 'points'], ['steps', 'steps'], ['shells', 'shells']].map((x) => x[0]);
act('box', {
  t: 'What is in the box?', dots: 2, ab: '“What is on the screen?”', book: '“Try it”, and puzzles 2 and 4',
  p: 'You are the computer. Read the lines from top to bottom. Remember: quote marks mean “exactly these letters”.',
  build(work, api) {
    showsWhat(work, api, () => {
      const [a, b] = shuffle(VAR), n = int(3, 20), c = int(2, 9);
      return pick([
        () => ({ code: `${a} = ${n}\n${a} = ${a} + ${c}\nprint(${a})\nprint("${a}")`, why: 'Without quote marks, Python looks into the box. With them, it shows the letters.', hint: 'One of the two last lines has quote marks. What do they mean?' }),
        () => ({ code: `${a} = ${n}\n${b} = ${a}\n${a} = ${a} + ${c}\nprint(${a})\nprint(${b})`, why: `Line 2 copied the number. When ${a} changed later, ${b} did not.`, hint: `Line 2 copies the number that is in ${a} at that moment. What is in ${b} after line 3?` }),
        () => ({ code: `print("${n} + ${c}")\nprint(${n} + ${c})`, why: 'The first line is a string, so Python did not work anything out.', hint: 'Which line has quote marks? Python does not calculate inside them.' }),
        () => ({ code: `${a} = ${n}\n${a} = ${a} * 2\n${a} = ${a} - 1\nprint("There are", ${a}, "${a}.")`, why: 'print can show strings and numbers side by side, with a space between them.', hint: `The commas put a space between the parts. What is in ${a} after line 3?` }),
        () => ({ code: `${a} = ${n + 10}\n${b} = ${c}\n${a} = ${a} - ${b}\nprint(${b})\nprint(${a})`, why: 'Look at the order of the two last lines, too.', hint: 'Which variable is shown first?' }),
        () => ({ code: `name = "Kaya"\nname = "Hafiz"\nprint(name)\nprint("name")`, why: 'A box holds one value. The new one takes the place of the old one.', hint: 'What happens to the old value when a new one goes into the box?' }),
      ])();
    });
  },
});

act('note', {
  t: 'Read the note, mend the line', dots: 1, ab: '“Two notes and a silence” and “Say it in one line”', book: '“When Python stops”, and puzzle 3',
  p: 'Each program has one mistake. Run it, and read the note that Python leaves. The number tells you where to look. Then mend it.',
  build(work, api) {
    challenges(work, api, [
      { t: 'The shop in the story opens.', code: 'shop = "The Lantern Shop"\nprint(Shop)', tests: [{ want: 'The Lantern Shop' }], why: 'For Python, S and s are different letters.' },
      { t: 'Somebody forgot to close something.', code: 'print("Come in!)\nprint("Mind the step.")', tests: [{ want: 'Come in!\nMind the step.' }], why: 'A string needs a quote mark at both ends.' },
      { t: 'There should be 12 lanterns.', code: '12 = lanterns\nprint(lanterns)', tests: [{ want: '12' }], also: [{ swap: [['lanterns = 12', 'lanterns = 30']], want: '30' }], leave: 'It shows 12. But the box called lanterns should hold the number 12.', why: 'The name of the box stands on the left, and the value on the right.' },
      { t: 'Three more lanterns arrive.', code: 'lanterns = "12"\nlanterns = lanterns + 3\nprint(lanterns)', tests: [{ want: '15' }], also: [{ swap: [['12', '20']], want: '23' }, { swap: [['3', '5']], want: '17' }], leave: 'Keep the 12 and the 3 in the program. Python should do the adding.', why: '"12" with quote marks is a string, and Python cannot add a number to it. Without them, 12 is a number.' },
      { t: 'This one runs without any error. It is still wrong: it should show 7.', code: 'left = 10\nsold = 3\nleft - sold\nprint(left)', tests: [{ want: '7' }], also: [{ swap: [['10', '20'], ['sold = 3', 'sold = 4']], want: '16' }], leave: 'It shows 7, but Python should work it out. Keep the 10, and keep sold = 3.', hint: 'Line 3 works out the answer. Where does the answer go?', why: 'Line 3 worked out 7, and threw it away. If you want to keep an answer, store it: left = left - sold. Python gives no error for this kind of mistake.' },
    ]);
  },
});

// ------------------------------------------------ 3 One choice, two paths
act('spaces', {
  t: 'Whose line is it?', dots: 2, ab: '“Four spaces”', book: '“Two things to look for”',
  p: 'At the door of the story house, there is a rule. All the words are right, but nothing is pushed in yet. Add four spaces where a line belongs to the line above.',
  build(work, api) {
    const one = 'age = int(input("How old are you? "))\nif age < 7:\nprint("Please bring an adult.")\nprint("Hold hands on the stairs.")\nelse:\nprint("You may go up alone.")\nprint("The story begins at 3.")';
    const keep = (c) => (c.replace(/[ \n]/g, '') === one.replace(/[ \n]/g, '') ? null : 'Change only the spaces at the beginning of the lines, please.');
    const T = (last) => ['5', '7', '30'].map((v) => ({ typed: [v], want: (v === '5' ? 'Please bring an adult.\nHold hands on the stairs.' : 'You may go up alone.') + (last || v !== '5' ? '\nThe story begins at 3.' : '') }));
    challenges(work, api, [
      { t: 'Everybody should hear when the story begins.', code: one, tests: T(true), need: keep, why: 'The last line is not pushed in, so it does not belong to the choice. It runs for everybody.' },
      { t: 'The same lines, another meaning: only the people who go up alone should hear when the story begins.', code: one, tests: T(false), need: keep, why: 'Now the last line belongs to else. Four spaces have changed who hears it.' },
    ]);
  },
});

act('doors', {
  t: 'Open every door', dots: 2, ab: '“At the ticket window”', book: '“Test every path once, and test both sides of every edge”, and puzzle 7',
  p: 'A program has three doors. You may type only four numbers. Open each door at least once, and test both sides of both edges.',
  build(work, api) {
    let hi, lo, tests; const area = h('div'); work.append(area);
    function fresh() {
      lo = int(2, 5) * 10; hi = lo + int(3, 6) * 10; tests = []; const thing = pick([['boat', 'How many people? ', 'Take the large ship.', 'Take the ferry.', 'Take the small boat.', 'people'], ['basket', 'How many fish? ', 'Call the whole village.', 'Two people can carry it.', 'You can carry it alone.', 'fish'], ['bridge', 'How many kilograms? ', 'Do not cross!', 'Cross one by one.', 'All may cross.', 'kilograms']]);
      const v = thing[5] === 'kilograms' ? 'load' : thing[5], code = `${v} = int(input("${thing[1]}"))\nif ${v} > ${hi}:\n    print("${thing[2]}")\nelif ${v} > ${lo}:\n    print("${thing[3]}")\nelse:\n    print("${thing[4]}")`;
      const i = h('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', size: 6 }), out = h('div');
      const door = (n) => (n > hi ? 1 : n > lo ? 2 : 3), goals = () => [['Door 1', tests.some((t) => door(t) === 1)], ['Door 2', tests.some((t) => door(t) === 2)], ['Door 3', tests.some((t) => door(t) === 3)], ['Both sides of the first edge', tests.includes(hi) && tests.includes(hi + 1)], ['Both sides of the second edge', tests.includes(lo) && tests.includes(lo + 1)]];
      const draw = () => out.replaceChildren(tests.length ? table(['You typed', 'It shows'], tests.map((t) => [t, Py.all(code, [String(t)]).shown.trim()]), '.tight') : '', h('p', {}, goals().map(([t, ok]) => [ok ? '✓ ' : '○ ', t, h('br')])));
      area.replaceChildren(pyCode(code), h('form.nums', { onsubmit: (e) => {
        e.preventDefault(); const n = Number(i.value); if (!/^\d+$/.test(i.value.trim())) return api.no('Type a whole number.'); if (tests.length >= 4) return api.no('Your four numbers are used up. Press Start again.'); if (tests.includes(n)) return api.no('You have tried this number already.');
        tests.push(n); i.value = ''; draw(); if (goals().every((x) => x[1])) return api.win(`Four numbers are enough: ${[...tests].sort((a, b) => a - b).join(', ')}. The edge is between ${hi} and ${hi + 1}, because ${hi} is not more than ${hi}. A number in the middle, such as ${hi + 25}, would find fewer mistakes.`);
        tests.length === 4 ? api.no('Four numbers, and something is still open. On which side of > does the number itself belong? Start again.') : api.say('');
      } }, h('label.num', {}, `${thing[1].trim()} `, i), h('button.main', {}, 'Test')), out, row(btn('Start again', () => { tests = []; api.say(''); draw(); }), btn('Another program', () => { api.say(''); fresh(); }))); draw();
    }
    fresh();
  },
});

act('ladder', {
  t: 'The first path that fits', dots: 2, ab: '“Nobody ever wins gold” and “Two questions, or one?”', book: '“Do it”: where must the new path go?',
  p: 'A jumping contest in the story gives out names. The four paths are in a bad order. Move them until every jump gets the right name.',
  build(work, api) {
    const N = [[300, 'Legend'], [200, 'Champion'], [100, 'Jumper'], [50, 'Beginner']], right = (v) => N.find(([n]) => v > n)?.[1] || 'Try again'; let l = [N[2], N[0], N[3], N[1]]; const show = h('div'), out = h('div');
    const code = () => `${l.map(([n, t], i) => `${i ? 'elif' : 'if'} jump > ${n}:\n    print("${t}")`).join('\n')}\nelse:\n    print("Try again")`;
    const draw = () => { out.replaceChildren(); show.replaceChildren(pyCode(code()), h('div', {}, l.map((x, i) => h('div', { style: 'display:flex;gap:6px;align-items:center;margin:6px 0' }, ...[[-1, '↑', 'up'], [1, '↓', 'down']].map(([d, s, w]) => h('button.mini', { type: 'button', disabled: !l[i + d], 'aria-label': `Move the path “more than ${x[0]}” ${w}`, onclick: () => { [l[i], l[i + d]] = [l[i + d], l[i]]; api.say(''); draw(); } }, s)), h('span', {}, `more than ${x[0]} cm: ${x[1]}`))))); };
    const test = () => { let bad = 0; out.replaceChildren(table(['Jump in cm', 'It should say', 'It says', ''], [30, 60, 150, 250, 400].map((v) => { const s = Py.all(`jump = ${v}\n${code()}`).shown.trim(), ok = s === right(v); if (!ok) bad++; const r = h('tr', {}, [v, right(v), s, ok ? '✓' : '✗'].map((x) => h('td', {}, x))); if (!ok) r.className = 'miss'; return r; }), '.tight')); bad ? api.no('Take a red row. Read the questions from the top with this number. Which one says yes first?') : api.win('Python takes the first path that fits, and skips the rest. A jump of 400 cm is also more than 50 cm. So the hardest question must come first.'); };
    work.append(show, row(btn('Test five jumps', test, '.main')), out); draw();
  },
});

// ------------------------------------------------ 4 Again, and again
act('turns', {
  t: 'How many turns?', dots: 2, ab: '“How many claps?” and “The savings box”', book: 'The bowls of rice, and puzzle 8',
  p: 'How often does the loop show a line? Be careful: some of these loops never stop.',
  build(work, api) {
    const area = h('div'); let streak = 0; work.append(area);
    function fresh() {
      const v = pick(['rice', 'oil', 'rope', 'candles', 'nails']), s = int(3, 12), d = int(1, 4), kind = int(0, 4), e = int(1, 3);
      const code = [`${v} = ${s}\nwhile ${v} > 0:\n    print("again")\n    ${v} = ${v} - ${d}`, `${v} = 0\nwhile ${v} < ${s}:\n    print("again")\n    ${v} = ${v} + ${d}`, `${v} = ${s}\nwhile ${v} != 0:\n    print("again")\n    ${v} = ${v} - ${d}`, `${v} = ${s}\nwhile ${v} > ${e}:\n    print("again")\n    ${v} = ${v} ${pick(['+', '-', '-'])} 1`, `${v} = ${s}\nwhile ${v} >= ${e}:\n    print("again")\n    ${v} = ${v} - ${d}`][kind];
      const r = Py.all(code, [], 3000), n = r.never ? Infinity : r.shown.split('again').length - 1, i = h('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', size: 5 }), look = h('div'); let missed = false;
      const say = (x) => { if (x === n) { if (!missed) streak++; const w = n === Infinity ? `Yes, it never stops. ${v} jumps over the number that would stop it, or walks away from it.` : `Yes, ${some(n, 'time')}. ${n ? 'After that, the answer to the question is no.' : ''}`; streak >= 3 ? api.win(`${w} That is ${streak} in a row.`) : api.say(missed ? w : `${w} ${3 - streak} more in a row.`, 'good'); return fresh(); } missed = true; streak = 0; api.no(`Write down the values of ${v}, one after another: ${kind === 1 ? 0 : s}, ... Ask the question after "while" before each turn.`); if (!look.firstChild) look.append(btn('Run it step by step', () => look.replaceChildren(pyBox({ code, edit: false })))); };
      area.replaceChildren(pyCode(code), h('form.nums', { onsubmit: (ev) => { ev.preventDefault(); /^\s*\d+\s*$/.test(i.value) ? say(Number(i.value)) : api.no('Type a whole number, or choose “It never stops”.'); } }, h('label.num', {}, 'Lines on the screen: ', i), h('button.main', {}, 'Check'), btn('It never stops', () => say(Infinity))), look);
    }
    fresh();
  },
});

act('muddle', {
  t: 'Lines in a muddle', dots: 2, ab: '“It never stops”', book: 'Puzzle 5: in the wrong order',
  p: 'Press the lines in the right order. Then push in the lines that belong to the loop.',
  build(work, api) {
    const S = [
      { t: 'The lift goes up from floor 1 to floor 4, and then the doors open.', want: 'Floor 1\nFloor 2\nFloor 3\nFloor 4\nDoors open', l: ['floor = 1', 'while floor <= 4:', 'print("Floor", floor)', 'floor = floor + 1', 'print("Doors open")'] },
      { t: 'The well is empty after 20 litres. Every bucket takes 5. Show how much is left after each bucket.', want: '15\n10\n5\n0\nEmpty', l: ['water = 20', 'while water > 0:', 'water = water - 5', 'print(water)', 'print("Empty")'] },
      { t: 'Ask for the password of the cave until it is “sesame”.', typed: ['open', 'sesame'], want: 'The rock moves.', l: ['word = input("Password? ")', 'while word != "sesame":', 'word = input("No. Password? ")', 'print("The rock moves.")'] },
    ]; let k = 0; const done = new Set(), area = h('div'); work.append(area);
    function open() {
      const s = S[k], pool = until(() => shuffle(s.l), (x) => x.join() !== s.l.join()), mine = [], out = h('div'), list = h('div'), left = h('div.cards');
      const draw = () => { out.replaceChildren(); list.replaceChildren(mine.length ? pyCode(mine.map((x) => (x.in ? '    ' : '') + x.t).join('\n')) : h('p', {}, 'Your program is still empty.'), h('div', {}, mine.map((x, i) => h('div', { style: 'display:flex;gap:6px;align-items:center;margin:5px 0' }, h('button.mini', { type: 'button', onclick: () => { x.in = !x.in; draw(); }, 'aria-label': `${x.in ? 'Pull out' : 'Push in'} line ${i + 1}` }, x.in ? '⇤' : '⇥'), h('button.mini', { type: 'button', onclick: () => { mine.splice(i, 1); draw(); }, 'aria-label': `Take away line ${i + 1}` }, '×'), h('span', {}, `Line ${i + 1}${x.in ? ', pushed in' : ''}`))))); left.replaceChildren(...pool.filter((t) => !mine.some((x) => x.t === t)).map((t) => btn(h('code', {}, t), () => { mine.push({ t, in: false }); draw(); }))); };
      area.replaceChildren(h('p', {}, h('b', {}, `${k + 1} of ${S.length}. `), s.t), left, list, row(btn('Run it', () => {
        if (mine.length < s.l.length) return api.no('Use all the lines.'); const r = Py.all(mine.map((x) => (x.in ? '    ' : '') + x.t).join('\n'), s.typed || [], 3000);
        out.replaceChildren(h('div.screen', {}, r.shown || (r.error ? '' : 'nothing'), r.error ? pyFault(r.error) : r.never ? '\n... and so on. It never stops.' : ''));
        if (r.error || r.never || r.waits || r.left || r.shown.trim() !== s.want) return api.no(r.error ? 'Python cannot run this yet. Read the note.' : r.never ? 'The loop never ends. Is the line that changes the value pushed in?' : 'It runs, but it shows something else. Compare the screen with the sentence above.');
        done.add(k); if (done.size === S.length) return api.win('All three programs work. In each of them, one line inside the loop changes the value that the loop asks about.'); api.say('It works.', 'good'); out.append(row(btn('Next program', () => { k = (k + 1) % S.length; api.say(''); open(); }, '.main')));
      }, '.main')), out); draw();
    }
    open();
  },
});

act('word', {
  t: 'Teach Python a new word', dots: 3, ab: '“Who is at the door?” and “Teach Python a cheer”', book: '“Teach Python a new word”, and puzzle 6',
  p: 'A function is a set of steps with a name. Finish each program.',
  build(work, api) {
    challenges(work, api, [
      { t: 'Hafiz and Mei Ling should fly a kite too. Call the function for them. Do not write any new print line.', code: 'def fly(name):\n    print(name, "runs along the beach.")\n    print("The kite goes up!")\n\nfly("Kaya")', tests: [{ want: ['Kaya', 'Hafiz', 'Mei Ling'].map((n) => `${n} runs along the beach.\nThe kite goes up!`).join('\n') }], need: (c) => ((c.match(/print/g) || []).length > 2 ? 'It works. But try it with only the two print lines that were there.' : null), why: 'Two short lines, and six new lines on the screen. If you change the steps once, all three people do it the new way.' },
      { t: 'The steps are there, but nothing appears on the screen. Python has learned the word, and nobody has used it yet. Say hello to Priya.', code: 'def hello(name):\n    print("Hello,", name)', tests: [{ want: 'Hello, Priya' }], need: (c) => (/^[ \t]*hello[ \t]*\(/m.test(c) ? null : 'Use the word hello, with the name in brackets.'), hint: 'Write a new line below, not pushed in: the name of the function, and then "Priya" in brackets.', why: 'def only teaches. The steps run when you call the name.' },
      { t: 'Write the whole function “row”. It gets a number, and shows this many stars in one row. A hint: "*" * 3 gives ***.', code: '# write the function here\n\nrow(1)\nrow(3)\nrow(5)', tests: [{ want: '*\n***\n*****' }], also: [{ swap: [['row(5)', 'row(2)']], want: '*\n***\n**' }], leave: 'Keep the three lines that use row.', need: (c) => (/def +row/.test(c) ? null : 'Teach Python the word row with def.'), hint: 'The first line is: def row(number): The second one is pushed in, and shows "*" * number.', why: 'You have written a function by yourself. Try row(20).' },
      { t: 'The game should ask again until the player types left or right. Now it asks only once.', code: 'way = input("Left or right? ")\nprint("You go", way)', tests: [{ typed: ['left'], want: 'You go left' }, { typed: ['up', 'right'], want: 'You go right' }, { typed: ['', 'back', 'LEFT', 'left'], want: 'You go left' }], hint: 'Between the two lines, you need a while loop with two questions, joined by and.', why: 'The loop goes on while the answer is not left and also not right. Players may try as often as they like.' },
    ]);
  },
});

// ------------------------------------------------ 5 It sounds right
act('writer', {
  t: 'A machine that writes', dots: 2, ab: '“Eight sentences from four”, “A dice for words” and “A longer memory”', book: '“Try it”, and puzzle 9',
  p: ['This machine has read the sentences below, and nothing else. It has one rule: choose any word that came straight after this word in the examples.', 'Choose the words yourself. Find three sentences that sound good, but that nobody told the machine.'],
  build(work, api) {
    const area = h('div'); work.append(area);
    function fresh() {
      const P = shuffle(['Mr Tan', 'Mrs Tan', 'Uncle Raju', 'Uncle Hock', 'Cik Aminah', 'Cik Rosnah']).slice(0, 4), V = shuffle(['feeds', 'paints', 'mends', 'loves']).slice(0, 2), T = shuffle(['the boat', 'the cats', 'the gate', 'the bicycle']);
      const ex = [[P[0], V[0], T[0]], [P[1], V[1], T[1]], [P[2], V[0], T[2]], [P[3], V[1], T[0]]].map((x) => x.join(' ')), told = new Set(ex), next = {}; ex.forEach((s) => { const w = ['START', ...s.split(' '), 'END']; w.slice(1).forEach((x, i) => { (next[w[i]] ||= []).includes(x) || next[w[i]].push(x); }); });
      const found = new Set(); let mine = []; const line = h('p.big', { style: 'font-size:24px;min-height:1.3em' }), choice = h('div'), log = h('div');
      const draw = () => { const at = mine.at(-1) || 'START', o = next[at]; line.textContent = mine.length ? `${mine.join(' ')} ...` : '...'; choice.replaceChildren(h('p', {}, mine.length ? `After “${at}”, the machine has seen:` : 'A sentence can begin with:'), row(...o.map((w) => btn(w === 'END' ? '. (the end)' : w, () => { if (w !== 'END') { mine.push(w); if (mine.length > 14) { api.no('This sentence is long enough. The machine does not notice that. Start a new one.'); mine = []; } return draw(); } end(); })))); };
      function end() { const s = mine.join(' '); mine = []; draw(); if (told.has(s)) return api.say(`“${s}.” That is one of the examples. The machine has only repeated it.`); found.add(s); log.replaceChildren(h('h4', {}, 'New sentences'), h('ul', {}, [...found].map((x) => h('li', {}, `${x}.`)))); found.size >= 3 ? api.win('Three sentences that nobody told the machine. They sound right, because every step has been seen before. Are they true? Nothing inside the machine can tell you. You would have to ask these people.') : api.say(`“${s}.” Nobody ever said this. ${3 - found.size} more.`, 'good'); }
      area.replaceChildren(h('ul', {}, ex.map((s) => h('li', {}, `${s}.`))), line, choice, log, row(btn('Other examples', () => { api.say(''); fresh(); }))); draw();
    }
    fresh();
  },
});

act('claims', {
  t: 'Check it against the page', dots: 2, ab: '“The library that never closes”', book: 'Puzzle 10: check the claims',
  p: 'An AI tool wrote some sentences about the Singapore Stone. All of them sound sure. Compare each one with this short text, and with nothing else.',
  build(work, api) {
    work.append(h('div.msg', {}, 'In 1819, people found a great slab of sandstone at the mouth of the Singapore River. It was about 3 metres high, with about 50 lines of writing. In 1843, the British blew it up to make room for building. A few pieces were saved, and one is in the National Museum of Singapore. The writing is at least 600 years old. Nobody has been able to read it.'));
    sorter(work, api, { bins: ['The text says so', 'The text says something else', 'The text does not say'], n: 6, items: [
      ['The slab was about as high as a room.', 0, 'About 3 metres is roughly the height of a room, so the text agrees, in other words.'], ['The stone was made of granite.', 1, 'The text says sandstone. One wrong word is easy to miss in a good sentence.'], ['You can see a piece of it in a museum.', 0, 'One piece is in the National Museum of Singapore.'], ['The writing tells of a great sea journey.', 1, 'Nobody has been able to read it, so nobody can say what it tells.'], ['It took three days to blow it up.', 2, 'It may be right or wrong. This text cannot help you. You need another source.'], ['The stone was found in 1843.', 1, 'It was found in 1819. The year 1843 is real too, but it belongs to something else.'], ['A farmer found it by chance.', 2, 'The text says only “people”. A nice detail is not evidence.'], ['The writing is more than 500 years old.', 0, 'At least 600 years is more than 500.'], ['Every piece of the stone was lost.', 1, 'A few pieces were saved.'], ['The writer of the stone was a king.', 2, 'The text does not say who wrote it. Nobody knows.'],
    ], end: '“The text does not say” is not the same as “wrong”. It means: look somewhere else.' });
  },
});

// ------------------------------------------------ 6 Watch somebody get stuck
act('polite', {
  t: 'Yes, in many ways', dots: 3, ab: '“What is left after lower()?” and “Let more people in”', book: '“For whom does the program still go wrong?”',
  p: 'A guide asks, “Do you want a tour?” Everybody answers in their own way. Mend the program, and not the people.',
  build(work, api) {
    const yes = 'The tour begins.', no = 'Have a nice day.', T = (l) => l.map(([v, y]) => ({ typed: [v], want: y ? yes : no })), base = (mid, c = 'answer == "yes"') => `answer = input("Do you want a tour? ")\n${mid}if ${c}:\n    print("${yes}")\nelse:\n    print("${no}")`;
    challenges(work, api, [
      { t: 'Capital letters.', code: base(''), tests: T([['yes', 1], ['Yes', 1], ['YES', 1], ['no', 0], ['No', 0]]), hint: 'Turn every letter into a small letter, before the question: answer = answer.lower()', why: 'One line helps everybody who starts with a capital letter.' },
      { t: 'Spaces that nobody can see. A new word helps: answer.strip() takes away the spaces at both ends.', code: base('answer = answer.lower()\n'), tests: T([['yes', 1], ['yes ', 1], [' Yes', 1], ['no ', 0]]), hint: 'Write answer = answer.strip() in a line of its own, before the if.', why: 'On a phone, the keyboard often adds a space after a word. The person cannot see it, and thinks that the machine is stupid.' },
      { t: 'Polite people. “in” asks if some letters are part of a string: "yes" in answer', code: base('answer = answer.lower()\nanswer = answer.strip()\n'), tests: T([['yes', 1], ['Yes please', 1], ['oh yes!', 1], ['no thank you', 0], ['maybe', 0]]), hint: 'Change the question after if: if "yes" in answer:', why: 'Now the program understands more people. But what does it do with “yesterday I had a tour”? Try it above. Every new rule brings new cases.' },
    ]);
  },
});

act('require', {
  t: 'Can you test it?', dots: 1, ab: '“From a complaint to a requirement”', book: '“From a complaint to a requirement”',
  p: 'After the first players, there is a list of wishes. Which ones can two people check, and get the same answer?',
  build(work, api) {
    sorter(work, api, { bins: ['You can test it', 'Too vague'], n: 6, items: [
      ['Every question shows which words you may type.', 0, 'Go through all the questions, and look.'], ['The game is fun for everybody.', 1, 'Fun means something different for each person.'], ['The text stays until the player presses Enter.', 0, 'Wait for a minute, and see if it is still there.'], ['The ending is better.', 1, 'Better than what? Say what the ending must have.'], ['A game takes less than five minutes.', 0, 'Use a clock.'], ['It reacts quickly.', 1, 'Say how quickly, such as “in one second”.'], ['It accepts yes, Yes and YES.', 0, 'Type all three.'], ['The story is easy to understand.', 1, 'You could write: “Three of three players can say what happened.”'], ['No line has more than 60 letters.', 0, 'Count the longest line.'], ['It looks modern.', 1, 'Two people could argue about this all day.'],
    ], end: 'A vague wish is not useless. Ask the person what happened, and turn it into something that you can test.' });
  },
});

act('story', {
  t: 'Your own story, with testers', dots: 3, ab: 'The project “The Chooser”, and “Watch, and write it down”', book: 'The project “A story with two endings”',
  p: ['Here is a small game to begin with. Change the words, add a question, or start again with your own idea. Everything stays on this page, so copy your program before you leave.', 'Play it until you have seen three different endings. For a third ending, you need a second question.'],
  build(work, api) {
    const ends = new Map(), log = h('div');
    const box = pyBox({ label: 'Your story', step: false, code: 'print("It is dark in the library.")\nanswer = input("Do you open the old book? ")\nanswer = answer.lower()\nif answer == "yes":\n    print("A map falls out of it.")\n    print("THE END: the map")\nelse:\n    print("You hear the book sigh.")\n    print("THE END: the sad book")', onend: (r, code) => {
      if (r.error || r.never) return api.no('The game stopped before its end. Read the note, and mend the line.'); const e = r.shown.trim().split('\n').at(-1); if (box.last !== code) { ends.clear(); box.last = code; } if (!/THE END/.test(e)) return api.no('This path has no ending. Every path should finish with a line that begins with THE END.');
      ends.set(e, r.typed.join(', ')); log.replaceChildren(table(['Ending', 'What the player typed'], [...ends], '.tight'));
      ends.size >= 3 ? api.win('Three endings, and all of them work. Now give it to a friend. Say nothing, and write down where they stop to think.') : api.say(`${some(ends.size, 'ending')} found in this version. ${3 - ends.size} to go.`);
    } });
    const copy = btn('Copy my program', async () => { try { await navigator.clipboard.writeText(box.code); copy.textContent = 'Copied'; } catch { copy.textContent = 'Select the text, and copy it'; } });
    work.append(box, log, row(copy));
  },
});

// ------------------------------------------------ partners of the Activities Book
act('swap', {
  t: 'Swap without losing anything', dots: 2, ab: '“Tea in the red cup” and “Which lines can change places?”',
  p: 'A box holds one value, and a new value pushes the old one out. Mend the three programs.',
  build(work, api) {
    challenges(work, api, [
      { t: 'The shells and the stones should change places. Now the shells are gone. You may use a third box.', code: 'left = "shells"\nright = "stones"\nleft = right\nright = left\nprint(left, right)', tests: [{ want: 'stones shells' }], also: [{ swap: [['left = "shells"', 'left = "sand"'], ['right = "stones"', 'right = "leaves"']], want: 'leaves sand' }], leave: 'Leave the first two lines as they were. Move what is in the boxes.', need: (c) => (/print *\( *left *, *right *\)/.test(c) ? null : 'Leave the last line as it is.'), hint: 'Put the shells somewhere safe before line 3 pushes them out.', why: 'With real bowls, you would also need a third one. First you save, and then you overwrite.' },
      { t: 'Three dancers stand in a row. The first one goes to the end, and the other two move up. It should show: Devi Tom Mei', code: 'first = "Mei"\nsecond = "Devi"\nthird = "Tom"\n\nprint(first, second, third)', tests: [{ want: 'Devi Tom Mei' }], also: [{ swap: [['first = "Mei"', 'first = "Ana"'], ['second = "Devi"', 'second = "Ben"'], ['third = "Tom"', 'third = "Cal"']], want: 'Ben Cal Ana' }], leave: 'Leave the first three lines as they were. Move what is in the boxes.', need: (c) => (/print *\( *first *, *second *, *third *\)/.test(c) ? null : 'Leave the last line as it is.'), hint: 'Save the first dancer in a new box. Then move up the second one, then the third one.', why: 'One extra box is enough, even for a row of a hundred dancers.' },
      { t: 'One ticket costs 3 dollars, and now four friends come along. It should show 12. Move one line.', code: 'price = 3\ncount = 2\ntotal = price * count\ncount = 4\nprint(total)', tests: [{ want: '12' }], also: [{ swap: [['price = 3', 'price = 5'], ['count = 4', 'count = 6']], want: '30' }], leave: 'It shows 12. But keep price = 3 and count = 4, and move one line.', hint: 'Python works out the total once, at the line where it stands. What was in count at that moment?', why: 'A spreadsheet works everything out again when a number changes. A program does it only when it comes to the line.' },
    ]);
  },
});

act('higher', {
  t: 'Higher or lower?', dots: 2, ab: '“Higher or lower?”',
  p: 'Python has a secret number from 1 to 60. After each guess, it says higher or lower. Find the number with at most 6 guesses, in two games one after another.',
  build(work, api) {
    let streak = 0; const area = h('div'); work.append(area);
    function fresh() {
      const secret = int(1, 60), log = [], i = h('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', size: 5 }), out = h('div'), bar = h('div'); let lo = 1, hi = 60;
      const strip = () => bar.replaceChildren(svg(620, 40, { class: 'fig', style: 'max-width:620px', 'aria-label': `The number can be from ${lo} to ${hi}.` }, g('rect', { x: 10, y: 8, width: 600, height: 16, fill: '#E3E8ED' }), g('rect', { x: 10 + (lo - 1) * 10, y: 8, width: (hi - lo + 1) * 10, height: 16, fill: '#0B7A75' }), log.map(([v]) => g('path', { d: `M${5 + v * 10} 3V29`, stroke: '#E4572E', 'stroke-width': 3 })), g('text', { x: 10, y: 39, 'font-size': 12 }, '1'), g('text', { x: 610, y: 39, 'font-size': 12, 'text-anchor': 'end' }, '60')));
      const form = h('form.nums', { onsubmit: (e) => {
        e.preventDefault(); const v = Number(i.value); if (!/^\d+$/.test(i.value.trim()) || v < 1 || v > 60) return api.no('Type a whole number from 1 to 60.');
        const could = v >= lo && v <= hi; i.value = ''; if (v < secret) lo = Math.max(lo, v + 1); if (v > secret) hi = Math.min(hi, v - 1); log.push([v, v === secret ? 'You have it!' : v < secret ? 'Higher' : 'Lower']); out.replaceChildren(table(['Guess', 'Python says'], log, '.tight')); strip();
        if (v === secret) { form.remove(); if (log.length > 6) { streak = 0; return api.no(`You have it, after ${log.length} guesses. How could each guess throw away more numbers?`); } streak++; const t = `Found with ${some(log.length, 'guess', 'guesses')}.`; return streak >= 2 ? api.win(`${t} If you always guess in the middle, 60 numbers become at most 30, then 15, 7, 3 and 1. So 6 guesses are always enough. With one more guess, you could even search through 127 numbers.`) : api.say(`${t} One more game.`, 'good'); }
        api.say(could ? `The number is from ${lo} to ${hi}. That leaves ${some(hi - lo + 1, 'number')}.` : 'You knew already that it could not be this one. Look at the green part.');
      } }, h('label.num', {}, 'Your guess ', i), h('button.main', {}, 'Guess'));
      strip(); area.replaceChildren(bar, form, out, row(btn('A new game', () => { if (log.length && log.at(-1)[1] !== 'You have it!') streak = 0; api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('race', {
  t: 'Race to the lighthouse', dots: 2, ab: 'The game “Be the computer” and “Think about the program”',
  p: 'You are the computer. Roll, follow the program, and type the new total. When the loop is over, show the last line. Can you do it without a mistake?',
  build(work, api) {
    const code = 'total = 0\nwhile total < 15:\n    roll = int(input("Your roll? "))\n    if roll > 4:\n        total = total + roll\n    elif roll > 2:\n        total = total + 3\n    else:\n        total = total - 1\nprint("I am at the lighthouse!")', area = h('div'); work.append(h('div.two', {}, pyCode(code), area));
    function fresh() {
      let total = 0, roll = 0, slips = 0; const log = [], head = h('p'), ask = h('div'), out = h('div');
      const next = (r) => (r > 4 ? total + r : r > 2 ? total + 3 : total - 1);
      const slip = (t) => { slips++; api.no(t); };
      const draw = () => {
        head.replaceChildren(h('b.big', {}, total), ' is in total.'); out.replaceChildren(log.length ? table(['Roll', 'total'], log, '.tight.low') : '');
        if (!roll) return ask.replaceChildren(row(btn('Ask for a roll', () => { if (total >= 15) return slip(`Look at line 2. Is ${total} below 15?`); roll = int(1, 6); api.say(''); draw(); }, '.main'), btn('Show the last line', () => { if (total < 15) return slip(`Not yet. ${total} is below 15, so the loop goes on.`); ask.replaceChildren(row(btn('Run it again', () => { api.say(''); fresh(); }))); slips ? api.no(`You are there after ${log.length} rolls, with ${some(slips, 'slip')}. A computer makes none. Try again!`) : api.win(`You are there after ${log.length} rolls, without a slip. Line 2 was asked ${log.length + 1} times: once before each roll, and once more to stop.`); })));
        const i = h('input', { type: 'text', autocomplete: 'off', size: 5 }); ask.replaceChildren(h('p', {}, 'The roll is ', h('b.big', {}, roll)), h('form.nums', { onsubmit: (e) => { e.preventDefault(); const v = Number(i.value.replace('−', '-')); if (!i.value.trim() || Number.isNaN(v)) return api.no('Type the new total.'); if (v !== next(roll)) return slip(roll > 4 ? `${roll} is more than 4. So line 5 runs, and all the others are skipped.` : roll > 2 ? `Is ${roll} more than 4? No. More than 2? Yes. So line 7 runs.` : `${roll} is not more than 4, and not more than 2. So line 9 runs.`); total = v; log.push([roll, total]); roll = 0; api.say(''); draw(); } }, h('label.num', {}, 'New total: ', i), h('button.main', {}, 'Check')));
      };
      area.replaceChildren(head, ask, out); draw();
    }
    fresh();
  },
});

unit({ id: 'unit5', lessons: [
  { t: 'Find the parts of a story', course: 'badang-1', acts: ['walk', 'paths'] },
  { t: 'From blocks to words', course: 'badang-2', acts: ['note', 'box', 'swap'] },
  { t: 'One choice, two paths', course: 'badang-3', acts: ['spaces', 'doors', 'ladder'] },
  { t: 'Again, and again', course: 'badang-4', acts: ['turns', 'race', 'higher', 'muddle', 'word'] },
  { t: 'It sounds right', course: 'badang-5', acts: ['writer', 'claims'] },
  { t: 'Watch somebody get stuck', course: 'badang-6', acts: ['require', 'polite', 'story'] },
] });
