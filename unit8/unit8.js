// Unit 8: Made for someone. All the people, places and minutes are invented.
'use strict';
const move = (l, i, d) => { [l[i], l[i + d]] = [l[i + d], l[i]]; };
const orderList = (l, name, redraw) => h('div', {}, l.map((x, i) => h('div', { style: 'display:flex;gap:6px;align-items:center;margin:6px 0' }, ...[[-1, '↑', 'up'], [1, '↓', 'down']].map(([d, s, w]) => h('button.mini', { type: 'button', disabled: !l[i + d], 'aria-label': `Move ${name(x).split(',')[0]} ${w}`, onclick: () => { move(l, i, d); redraw(); } }, s)), h('span', {}, name(x)))));

// ------------------------------------------------ 1 Ask before you build
act('open', {
  t: 'Which question opens the door?', dots: 1, ab: '“What do you ask next?” and “An interview that went wrong”', book: 'Puzzle 1: open or closed? And “Try it” b', p: 'You want to help somebody at the library. Some questions get only yes or no, or tell the person what you want to hear. Others bring a story.',
  build(work, api) {
    sorter(work, api, { bins: ['It opens the door', 'It closes the door'], n: 6, items: [
      ['Tell me about the last book that you could not find.', 0, 'It asks for something that really happened.'], ['Do you want an app for the library?', 1, 'Most people say yes, to be polite.'], ['What did you do when the shelf was empty?', 0, 'The person tells you what they do now.'], ['Isn’t the library too dark?', 1, 'It already contains your answer.'], ['Can you show me how you look for a book?', 0, 'You see where the person stops, and they may not even know it.'], ['Is the search hard or easy?', 1, 'You get one word, and you do not learn why.'], ['What was annoying about it?', 0, 'The person can say something that you never thought of.'], ['Would you use a map if we made one?', 1, 'Nobody knows what they would do. Ask what they did.'], ['And then what happened?', 0, 'Four words that keep a story going.'], ['You like comics, right?', 1, 'The easiest answer is “yes”.'],
    ], end: 'Ask what happened, and then be quiet for a moment.' });
  },
});

act('interview', {
  t: 'Four questions for Mdm Lim', dots: 2, ab: '“Listen to Mr Raju” and “Put something in that you can test”', book: 'The telephone call, and “Try it” a', p: ['Mdm Lim sells kueh at a small stall. Your team wants to make something for her. She has time for only four questions. Choose well.', 'After that, choose the three requirements that come from what she said, and that you can test.'],
  build(work, api) {
    const Q = [
      ['Do you like computers?', '“They are all right.”', []], ['What happened yesterday at lunch?', '“So many people at once! I gave the wrong box to two of them. They called their orders, and I forgot who was who.”', ['who']], ['Would you like an app with a chatbot?', '“Oh, that sounds nice, dear.”', []], ['Show me your hands while you work. What do you touch?', '“Flour, coconut and oil. If I touched a phone, it would be ruined in a day.”', ['hands']],
      ['Is it stressful?', '“Yes.”', []], ['How do your customers tell you what they want?', '“Most of them speak. Uncle Bala cannot speak, so he points at the kueh. That works well.”', ['point']], ['What did you do when you forgot an order?', '“I asked everybody again, and the line got longer. Eight people left.”', ['who', 'line']], ['Do you want to sell more?', '“Who doesn’t?”', []]];
    const Rq = shuffle([['Mdm Lim can see at once which box belongs to which customer.', 'who'], ['She never has to touch it with her hands while she works.', 'hands'], ['A customer can order without speaking.', 'point'], ['It looks modern.', null, 'Nobody asked for this, and you cannot test it.'], ['It can talk with the customers in ten languages.', null, 'She did not say that languages are a problem. This is your idea, and not her need.'], ['It makes her happy.', null, 'A good wish, but how would you test it?']]);
    const asked = [], area = h('div'), log = h('div'), end = h('div'); work.append(log, area, end); const known = new Set(), sel = new Set();
    const draw = () => { log.replaceChildren(...asked.map((i) => h('div', {}, h('p', { style: 'margin:8px 0 0' }, h('b', {}, `You: ${Q[i][0]}`)), h('div.msg', {}, h('b', {}, 'Mdm Lim'), Q[i][1])))); area.replaceChildren(asked.length < 4 ? h('div', {}, h('p', {}, `You can ask ${some(4 - asked.length, 'more question')}.`), h('div.cards', {}, Q.map(([q], i) => (asked.includes(i) ? null : btn(q, () => { asked.push(i); Q[i][2].forEach((k) => known.add(k)); api.say(''); draw(); })))) ) : choose3()); };
    const choose3 = () => h('div', {}, h('p', {}, h('b', {}, 'Which three requirements can you write down now?')), h('div.cards', {}, Rq.map((r, i) => h('button', { type: 'button', 'aria-pressed': sel.has(i), onclick: () => { sel.has(i) ? sel.delete(i) : sel.add(i); draw(); } }, r[0]))), row(btn('Check', check, '.main'), btn('Visit her again', () => { asked.length = 0; known.clear(); sel.clear(); api.say(''); draw(); })));
    const check = () => { if (sel.size !== 3) return api.no('Choose exactly three.'); const l = [...sel].map((i) => Rq[i]), bad = l.find((r) => !r[1]); if (bad) return api.no(`“${bad[0]}” ${bad[2]}`); const guess = l.find((r) => !known.has(r[1])); if (guess) return api.no(`“${guess[0]}” could be useful. But did she tell you anything about it? You are guessing. Visit her again, and use your four questions better.`); api.win('All three come from her own words, and you can test each of them. The best questions began with “what” or “show me”. A tray with numbers might do the job. It does not have to be a computer.'); };
    draw();
  },
});

// ------------------------------------------------ 2 Three ways to do it
act('mustwish', {
  t: 'One “no” can be enough', dots: 2, ab: '“Out, or still in?” and “How to make any idea win”', book: 'The table with three ideas, and “Try it” b', p: 'Read what the person said. Then look at the table. Which idea do you choose?',
  build(work, api) {
    const S = [
      { who: 'Mr Osman, 74, waters the garden of his block', says: '“My eyes are not good any more. I don’t own a phone. I forget which plants I have done. A bit of colour would be nice.”', must: ['Works without a phone', 'Large enough for weak eyes', 'Shows which plants are done'], wish: ['Has bright colours', 'Is the first of its kind', 'Costs nothing at all'] },
      { who: 'Siew Ling, 9, goes home alone by bus', says: '“I once missed my stop, because I was reading. I may not use a phone in the bus. It must fit into my pocket. I like cats.”', must: ['Tells her before her stop', 'Works without a phone', 'Fits into a pocket'], wish: ['Has a cat on it', 'Plays music', 'Can be ready tomorrow'] },
      { who: 'Coach Devan trains a team outdoors', says: '“Paper gets wet, and then I lose the list of who is here. I have only one hand free. There is no power on the field. It would be great if it looked sporty.”', must: ['Survives the rain', 'Can be used with one hand', 'Needs no plug'], wish: ['Looks sporty', 'Makes a sound', 'Saves the list for a year'] },
    ]; let k = 0; const area = h('div'); work.append(area);
    function open() {
      const s = S[k], good = int(0, 2), lines = shuffle([...s.must.map((t) => [t, 1]), ...s.wish.map((t) => [t, 0])]), miss = shuffle(range(3)), T = lines.map(([t, m]) => ({ t, m, v: range(3).map((i) => (m ? i === good || miss[i] !== s.must.indexOf(t) : i !== good || s.wish.indexOf(t) === 0)) }));
      const name = (i) => `Idea ${'ABC'[i]}`;
      area.replaceChildren(h('div.msg', {}, h('b', {}, s.who), s.says), table(['', ...range(3).map(name)], T.map((l) => [l.t, ...l.v.map((v) => (v ? 'yes' : h('b', { style: 'color:#C2182F' }, 'no')))]).concat([[h('b', {}, 'Number of yes'), ...range(3).map((i) => h('b', {}, T.filter((l) => l.v[i]).length))]])), h('div.seg', {}, range(3).map((i) => btn(`Choose ${name(i)}`, () => {
        const f = T.find((l) => l.m && !l.v[i]); if (f) return api.no(`${name(i)} has ${T.filter((l) => l.v[i]).length} times yes. But look at the line “${f.t}”. Read again what the person said. Can they use it at all?`);
        const w = `${name(i)} has the fewest yes, and it is still the right one. It fails only wishes.`; if (++k === S.length) { k = 0; api.win(`${w} You have helped all three people. Do not count the yes. Ask which no matters.`); } else api.say(`${w} Now the next person.`, 'good'); open();
      }))));
    }
    open();
  },
});

// ------------------------------------------------ 3 The first version
act('tour', {
  t: 'Plan the visit', dots: 2, ab: '“Twenty minutes” and “Is there a better plan?”', book: 'The visit of Haziq, “Try it” a, and puzzle 8',
  p: ['The program takes the places from the top of the list, and goes to each one that still fits. So the order is a decision.', 'Reach both goals with the same list.'],
  build(work, api) {
    const area = h('div'); work.append(area);
    const go = (l, left) => { const out = []; l.forEach((p) => { if (p[1] <= left) { out.push(p); left -= p[1]; } }); return [out, left]; }, perms = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])));
    function fresh() {
      const x = until(() => { const n = shuffle(['the aquarium', 'the tower', 'the old ship', 'the café', 'the garden', 'the small train', 'the workshop']).slice(0, 5), l = n.map((p) => [p, int(1, 5) * 5]), time = pick([40, 45, 50]), must = pick(l), all = perms(l).map((o) => go(o, time)[0]).filter((o) => o.includes(must)), best = Math.max(...all.map((o) => o.length)); return { l, time, must, best }; }, ({ l, time, must, best }) => { const [o] = go(l, time), sorted = go([...l].sort((a, b) => a[1] - b[1]), time)[0]; return must[1] >= 15 && !o.includes(must) && best >= 3 && best < 5 && !sorted.includes(must); }), l = [...x.l];
      const draw = () => {
        const code = `minutes = [${l.map((p) => p[1]).join(', ')}]\nleft = ${x.time}\nfor time in minutes:\n    if time <= left:\n        print("Go. It takes", time)\n        left = left - time\nprint("Minutes left:", left)`, [o, rest] = go(l, x.time), a = o.includes(x.must), b = o.length >= x.best;
        area.replaceChildren(h('div.two', {}, h('div', {}, h('p', {}, h('b', {}, `You have ${x.time} minutes.`)), orderList(l, (p) => `${p[0]}, ${p[1]} minutes`, draw), h('p', {}, a ? '✓ ' : '○ ', `Your grandfather sees ${x.must[0]}.`, h('br'), b ? '✓ ' : '○ ', `You visit ${x.best} places, and that is the most possible with ${x.must[0]}.`)), h('div', {}, pyCode(code), labelled('Screen', h('div.screen', {}, Py.all(code).shown.trim())), h('p', {}, `So you go to ${listOf(o.map((p) => p[0]))}.`))), row(btn('Another visit', () => { api.say(''); fresh(); })));
        a && b ? api.win(`Both goals, with ${some(rest, 'minute')} left. What the person really wants goes to the top. After that, the short visits come first.`) : api.say(a ? `${x.must[0][0].toUpperCase() + x.must[0].slice(1)} is in the plan. Can you fit in one more place?` : '');
      }; draw();
    }
    fresh();
  },
});

act('finish', {
  t: 'Mend the first version', dots: 3, ab: '“All of them fit!”', book: 'Puzzles 4 and 9, and “What does this first version still not do?”', p: 'These programs run without any error. But they do not do what the person needs.',
  build(work, api) {
    challenges(work, api, [
      { t: 'You have $20 for a party, and buy three things. The program should show what is left: 3.', code: 'money = 20\nfor price in [6, 4, 7]:\n    money = 20 - price\nprint(money)', tests: [{ want: '3' }], also: [{ swap: [['[6, 4, 7]', '[5, 5, 1]']], want: '9' }, { swap: [['20', '30'], ['[6, 4, 7]', '[5, 8]']], want: '17' }], leave: 'Leave the 20 dollars and the three prices as they were.', hint: 'Run it step by step, and watch money. Why does it jump back to 20 each time?', why: 'Now each price is taken away from what is left, and not from the 20 at the beginning.' },
      { t: 'Tell the person what does not fit, too. The screen should also show “No time for” and the minutes.', code: 'minutes = [15, 20, 10]\nleft = 30\nfor time in minutes:\n    if time <= left:\n        print("Go. It takes", time)\n        left = left - time', tests: [{ want: 'Go. It takes 15\nNo time for 20\nGo. It takes 10' }], also: [{ swap: [['[15, 20, 10]', '[25, 10, 5]']], want: 'Go. It takes 25\nNo time for 10\nGo. It takes 5' }], leave: 'Leave the list of minutes as it was.', hint: 'Add else: under the if, with one line that is pushed in.', why: 'A program that silently leaves something out makes people wonder. Two short lines answer their question.' },
      { t: 'After each place, the person walks for 2 minutes. This program counts the walking, but it plans too much: at the end, there are fewer than 0 minutes left. A place should be chosen only if the visit and the walk both fit.', code: 'minutes = [10, 9, 8]\nleft = 20\nfor time in minutes:\n    if time <= left:\n        print("Go. It takes", time)\n        left = left - time - 2\nprint("Minutes left:", left)', tests: [{ want: 'Go. It takes 10\nMinutes left: 8' }], also: [{ swap: [['[10, 9, 8]', '[18, 1]']], want: 'Go. It takes 18\nMinutes left: 0' }, { swap: [['[10, 9, 8]', '[19, 5, 11]']], want: 'Go. It takes 5\nGo. It takes 11\nMinutes left: 0' }], leave: 'Leave the list of minutes as it was, and change the question after if.', hint: 'The question should ask about the visit and the walk together: time + 2.', why: 'With time + 2 <= left, the program asks the right question. The 8 at the end is not enough for 8 + 2. Perhaps no walk is needed after the last place. What would you ask the person?' },
    ]);
  },
});

// ------------------------------------------------ 4 The helpful stranger
act('differ', {
  t: 'Find the number that shows it', dots: 2, ab: '“Free for some”', book: '“With how many minutes would you find the mistake?”', p: 'On the left is your program. On the right is the version of an AI tool: “I have cleaned it up. It works perfectly.” One small thing is different. Which number gives two different answers?',
  build(work, api) {
    const P = [
      () => { const n = int(4, 12) * 5; return [`marks = int(input("Marks: "))\nif marks >= ${n}:\n    print("You are in the team.")\nelse:\n    print("Try again in June.")`, ['>=', '>'], 'Marks', 'Exactly on the edge, >= says yes and > says no.']; },
      () => { const n = int(3, 9) * 10; return [`weight = int(input("Kilograms: "))\nif weight <= ${n}:\n    print("The bag may come with you.")\nelse:\n    print("The bag is too heavy.")`, ['<=', '<'], 'Kilograms', 'The bag with exactly this weight is allowed in your rule, and not in the other one.']; },
      () => { const n = int(3, 6); return [`count = int(input("Tickets: "))\nprice = 0\nwhile count > 0:\n    price = price + ${n}\n    count = count - 1\nprint("Pay", price)`, ['count > 0', 'count > 1'], 'Tickets', 'For 0 tickets, both show 0. For every other number, one ticket is missing. So 0 is a bad test here, and 1 is a good one.']; },
      () => { const a = int(5, 7), b = int(12, 16); return [`age = int(input("Age: "))\nif age >= ${a} and age <= ${b}:\n    print("Half price")\nelse:\n    print("Full price")`, [`<= ${b}`, `<= ${b - 1}`], 'Age', `Only the age of ${b} shows it. All the other ages give the same answer.`]; },
      () => { const n = int(6, 12); return [`people = int(input("People: "))\nif people > ${n}:\n    print("Take the hall.")\nelif people > 1:\n    print("Take the small room.")\nelse:\n    print("Take a desk.")`, ['people > 1', 'people > 2'], 'People', 'Two people get a room in your program, and a desk in the other one.']; },
    ]; const todo = shuffle(P), area = h('div'); let k = 0, tests = 0; work.append(area);
    function fresh() {
      const [a, [x, y], lab, why] = todo[k % todo.length](), b = a.replace(x, y), i = h('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', size: 6 }), rows = []; const out = h('div'); tests = 0;
      area.replaceChildren(h('div.two', {}, h('div', {}, h('b', {}, 'Your program'), pyCode(a)), h('div', {}, h('b', {}, 'The AI tool’s version'), pyCode(b))), h('form.nums', { onsubmit: (e) => { e.preventDefault(); const v = i.value.trim(); if (!/^\d+$/.test(v)) return api.no('Type a whole number.'); if (Number(v) > 5000) return api.no('Take a number below 5,000.'); tests++; i.value = ''; const [p, q] = [a, b].map((c) => Py.all(c, [v]).shown.trim()); const tr = h('tr', {}, [v, p, q].map((t) => h('td', {}, t))); if (p !== q) tr.className = 'hot'; rows.push(tr); out.replaceChildren(table([lab, 'Yours', 'The AI tool’s'], rows, '.tight')); if (p === q) return api.no('The same answer. This test cannot see the difference. Compare the two programs, sign by sign.'); k++; const t = `Found with ${some(tests, 'test')}. ${why}`; k >= 3 ? api.win(`${t} Three out of three. If you run borrowed code only with a “normal” number, you may never see such a mistake.`) : api.say(`${t} ${3 - k === 1 ? 'One more pair.' : 'Two more pairs.'}`, 'good'); out.append(row(btn('Next pair', () => { api.say(''); fresh(); }, '.main'))); } }, h('label.num', {}, `${lab}: `, i), h('button.main', {}, 'Run both')), out);
    }
    fresh();
  },
});

act('advice', {
  t: 'Take it, mend it or leave it?', dots: 2, ab: '“What would convince you?”', book: '“Four questions for borrowed code”, and “Try it”', p: 'Your program helps people at a repair corner: “Your bicycle is ready on ...”. An AI tool has ideas. What do you do with each one?',
  build(work, api) {
    sorter(work, api, { bins: ['Take it', 'Mend it first', 'Leave it out'], n: 6, items: [
      ['“I show the day of the week beside the date.” You understand every line, and it passes your tests.', 0, 'It helps the person, it is tested, and you can explain it.'], ['“I ask for the home address, so that it feels more personal.”', 2, 'Nobody needs an address to pick up a bicycle here.'], ['“I accept yes in any letters.” It works for Yes and YES, but not for “ yes” with a space.', 1, 'A good idea with a small hole. Mend it, and test again.'], ['“This line makes it faster. You do not need to understand it.”', 2, 'You answer for the program, so you must be able to explain it.'], ['“I use a larger font for the date.” Mr Osman can read it without glasses now.', 0, 'You have watched a real person use it.'], ['“I send every name to another website to check the spelling.”', 2, 'The names belong to people who trust you.'], ['“I sort the bicycles by date.” The 10th comes before the 9th, because they are strings.', 1, 'Sorting by date is useful. Turn the strings into numbers first.'], ['“I added a game for people who wait.” Nobody waits in the repair corner.', 2, 'It may be fun, but it does not help this person.'], ['“I say how many are left to repair.” It is always one too many.', 1, 'Find the edge where the counting starts or stops.'],
    ], end: 'The tool may suggest. You decide, and you answer for it.' });
  },
});

// ------------------------------------------------ 5 Try to break it
act('breakit', {
  t: 'Be unkind on Friday', dots: 3, ab: '“Two checks in one line”', book: '“Which answer gets through?” and “Try it” a', p: 'On Saturday, strangers will type into your program. It should ask again until the answer makes sense.',
  build(work, api) {
    const T = (l, f) => l.map((typed) => ({ typed, want: f(typed.at(-1)) }));
    challenges(work, api, [
      { t: 'How many people come to the table? If somebody types letters, or only presses Enter, ask again.', code: 'text = input("People: ")\npeople = int(text)\nprint("A table for", people)', tests: T([['4'], ['four', '4'], ['', '-2', '3'], ['2.5', '2']], (v) => `A table for ${v}`), hint: 'After line 1, add a loop: while not text.isdigit(): and ask again inside it.', why: 'isdigit says yes only if there is at least one character, and all of them are digits. So a minus sign and a point are caught, too.' },
      { t: 'Better. But a table has 8 chairs at most. Ask again for more than 8 people.', code: 'text = input("People: ")\nwhile not text.isdigit():\n    text = input("Type digits, such as 4: ")\npeople = int(text)\nprint("A table for", people)', tests: T([['8'], ['9', '8'], ['four', '4000', '5'], ['30', 'x', '6']], (v) => `A table for ${v}`), hint: 'Join two questions with or: while not text.isdigit() or int(text) > 8: Python looks at the second question only if the first one says no.', why: 'Two checks in one line: is it a number, and does it make sense? Because of the order, int never sees letters.' },
      { t: 'And what about 0 people? Mend that, too.', code: 'text = input("People: ")\nwhile not text.isdigit() or int(text) > 8:\n    text = input("Type a number up to 8: ")\npeople = int(text)\nprint("A table for", people)', tests: T([['1'], ['0', '1'], ['00', '9', 'zero', '7'], ['8']], (v) => `A table for ${v}`), hint: 'Add a third question with or: int(text) < 1', why: 'It survives everything that we tried. Now tell the player the rule in the question: “How many people, from 1 to 8?” Then most of them never see the loop.' },
    ]);
  },
});

act('planb', {
  t: 'A box for the bad day', dots: 2, ab: '“What if?” and “Two chargers”', book: '“The program is only one part”, and puzzle 7', p: ['Your class sells tickets for the school play at a table, with a laptop. Six things could go wrong. You may take only four things with you.', 'Choose them so that you can still sell tickets, whatever happens. Then test your box.'],
  build(work, api) {
    const F = [['The network is down', ['list', 'paper']], ['The battery is empty', ['power', 'paper']], ['It begins to rain', ['roof']], ['The person who knows the program is ill', ['steps', 'paper']], ['Somebody pays with a $50 note', ['coins']], ['The laptop breaks', ['paper']]], I = { list: 'The list of seats, saved on the laptop', power: 'A charger', paper: 'Paper tickets, with a seat plan and a pen', roof: 'A large umbrella for the table', steps: 'A sheet: how to start the program', coins: 'A box with small notes and coins', poster: 'A second poster', speaker: 'A loudspeaker with music', light: 'A string of coloured lights' };
    const on = new Set(), area = h('div'), out = h('div'); work.append(area, out);
    const draw = () => area.replaceChildren(h('div.cards', {}, Object.entries(I).map(([k, t]) => h('button', { type: 'button', 'aria-pressed': on.has(k), onclick: () => { if (on.has(k)) on.delete(k); else if (on.size === 4) return api.no('The box is full. Take something out first.'); else on.add(k); api.say(''); out.replaceChildren(); draw(); } }, t))), h('p', {}, h('b', {}, `${on.size} of 4 in the box`)), row(btn('Test the box', () => { if (!on.size) return api.no('The box is still empty.'); const r = F.map(([t, l]) => [t, l.find((k) => on.has(k))]), bad = r.filter((x) => !x[1]).length; out.replaceChildren(table(['What goes wrong', 'What helps'], r.map(([t, k]) => { const tr = h('tr', {}, h('td', {}, t), h('td', {}, k ? I[k] : '✗ nothing in the box')); if (!k) tr.className = 'miss'; return tr; }))); bad ? api.no(`${some(bad, 'problem')} without help. Is there one thing in the list that helps against several problems?`) : api.win(`You can sell tickets on every one of these days. Paper helps against four of the six problems, because it needs nothing else.${on.size === 4 ? ' And you still had room for one more thing.' : ''} It is slower than the laptop, and much better than closing the table.`); }, '.main')));
    draw();
  },
});

// ------------------------------------------------ 6 Hand it over
act('evidence', {
  t: 'Did it help?', dots: 1, ab: '“Saw it, or said it?”', book: '“Which note is the best evidence?” and “Try it” a', p: 'Your team made a sign with pictures, so that visitors find the clinic on the third floor by themselves. Which notes are evidence that the sign helps?',
  build(work, api) {
    sorter(work, api, { bins: ['Evidence that it helps', 'It tells you something else'], n: 6, items: [
      ['On Monday, 9 of 10 visitors found the clinic without asking. Before the sign, it was 3 of 10.', 0, 'You counted the same thing before and after.'], ['“What a pretty sign!” said the doctor.', 1, 'It is kind, and it is about the colours.'], ['A woman who cannot read followed the pictures to the door.', 0, 'You saw somebody do what the sign is made for.'], ['We worked on it for three weeks.', 1, 'This shows how hard you worked, and not what the sign does.'], ['The desk was asked for the way 41 times last week, and 12 times this week. The number of visitors was the same.', 0, 'Fewer questions, and the same number of visitors.'], ['About 300 people walk past the sign each day.', 1, 'They walk past. Do they find the clinic?'], ['We watched five people. One turned left at the lift, and got lost.', 0, 'This is evidence, too: it helped four of five, and you know where to mend it.'], ['The newspaper wrote about our team.', 1, 'Good news for you. Did it help a visitor?'], ['All of us think that it is clear.', 1, 'You made it. You already know the way.'],
    ], end: 'Go back to the requirement, and look for the note that tests it.' });
  },
});

act('nextyear', {
  t: 'A letter to somebody you do not know', dots: 2, ab: '“Every question is a missing sentence”', book: '“Make it live without you”, and “Try it”', p: 'Next year, Nadia will take over your program. She has never seen it. You wrote these notes. Which question can she not answer with them? Each time, one thing is missing.',
  build(work, api) {
    const N = { who: ['Whom is it for?', 'It is for visitors who have only half an hour, and do not know the school.'], start: ['How do I start it?', 'Open the file plan-6. Press Run, and type the minutes.'], change: ['How do I change the places?', 'All the places are in line 1. The most important one comes first.'], wrong: ['What can go wrong?', 'On a crowded day, walking takes twice as long. Then type 5 minutes less.'], helped: ['Who helped?', 'Haziq tested it for us, and an AI tool wrote the first draft of the loop.'] }, ids = Object.keys(N), area = h('div'); let left = shuffle(ids).slice(0, 3); work.append(area);
    const more = ['We had a lot of fun, and we ate too many biscuits.', 'The first version was green.', 'Good luck!'];
    const draw = () => { const gap = left[0]; area.replaceChildren(h('div.msg', {}, h('b', {}, 'Notes for next year'), shuffle([...ids.filter((k) => k !== gap).map((k) => N[k][1]), more[left.length - 1]]).map((t) => h('p', { style: 'margin:5px 0' }, t))), h('div.cards', {}, ids.map((k) => btn(N[k][0], () => { if (k !== gap) return api.no(`She can answer this one. The notes say: “${N[k][1]}”`); left.shift(); const t = `Right, that is missing. For example: “${N[k][1]}”`; if (!left.length) { left = shuffle(ids).slice(0, 3); api.win(`${t} All three gaps found. The best way to find such gaps is to give the notes to a stranger, and to sit on your hands.`); } else api.say(`${t} Look at the next version of the notes.`, 'good'); draw(); })))); }; draw();
  },
});

// ------------------------------------------------ partners of the Activities Book
act('plan', {
  t: 'Five days, three people', dots: 2, ab: '“Who does what, until when?”',
  p: ['Devi, Omar and Lin make a talking map for the blind visitors of a park. On Friday evening, it has to be tested. Choose the first day of each task.', 'Devi writes the text, and then she records it. The test needs the recording and the box. Nobody can do two things on one day.'],
  build(work, api) {
    const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], T = [['Write the text', 'Devi', 2, []], ['Record the text', 'Devi', 2, [0]], ['Build the box', 'Omar', 3, []], ['Paint a sign', 'Lin', 1, []], ['Test it in the park', 'all three', 1, [1, 2]]], s = [0, 0, 0, 0, 0], fig = h('div'), quiz = h('div'), C = ['#0B7A75', '#0B7A75', '#B4401C', '#6A2FB5', '#7A5700'];
    const draw = () => fig.replaceChildren(h('div', { style: 'max-width:560px;margin:14px 0' }, T.map(([t, w, n], i) => h('div', { style: 'margin:9px 0' }, h('div', {}, h('b', {}, t), `, ${w}, ${some(n, 'day')}${s[i] + n > 5 ? '. This is too long for the week!' : ''}`), h('div', { role: 'img', 'aria-label': listOf(D.slice(s[i], s[i] + n)), style: 'display:grid;grid-template-columns:repeat(5,1fr);gap:3px;margin-top:3px' }, D.map((d, k) => { const on = k >= s[i] && k < s[i] + n; return h('span', { style: `text-align:center;border-radius:6px;padding:4px 0;font-size:15px;${on ? `background:${C[i]};color:#fff;font-weight:700` : 'background:#EEF1F5;color:#5B6675'}` }, d); }))))));
    const check = () => {
      for (const [i, [t, , n, need]] of T.entries()) { if (s[i] + n > 5) return api.no(`“${t}” is not finished on Friday.`); for (const k of need) if (s[i] < s[k] + T[k][2]) return api.no(`“${t}” begins before “${T[k][0]}” is finished.`); } if (s[3] === s[4]) return api.no('On the day of the test, Lin is in the park with the others, and cannot paint.');
      api.say('It works. Now one question.', 'good'); if (quiz.firstChild) return; quiz.append(h('p', {}, h('b', {}, 'Tasks can take longer than you think. Which two tasks may not be late, not even by one day?')), h('div.cards', {}, shuffle([['Writing and recording', 1], ['Building and painting', 0], ['Writing and building', 0], ['Recording and painting', 0]]).map(([t, ok]) => btn(t, () => (ok ? api.win('Yes. They wait for each other, and together with the test they fill all five days. Omar has one day to spare, and Lin has three. So if Devi needs help, the others know who has time.') : api.no('Look for a chain of tasks that wait for each other. Count its days. Who has a free day before the test?')))))); };
    work.append(h('div.fields', {}, T.map(([t], i) => pickList(t, D.map((d, k) => [k, `from ${d}`]), 0, (v) => { s[i] = +v; api.say(''); quiz.replaceChildren(); draw(); }))), fig, row(btn('Check the plan', check, '.main')), quiz); draw();
  },
});

act('guard', {
  t: 'Past the guard', dots: 1, ab: '“Past the guard” and “Two checks in one line”', p: 'A program asks, “How many people live with you?” Before it uses the answer, it asks text.isdigit(). What happens to each answer?',
  build(work, api) {
    sorter(work, api, { bins: ['It stays outside', 'It gets in, and makes sense', 'It gets in, and makes no sense'], n: 6, items: [
      ['"four"', 0, 'Letters are not digits.'], ['"3.5"', 0, 'The point is not a digit.'], ['"-2"', 0, 'The minus sign is not a digit.'], ['"" (only Enter)', 0, 'There must be at least one digit.'], ['"5 " (with a space)', 0, 'A space is not a digit. Would you help this person?'], ['"4"', 1, 'One digit, and a normal family.'], ['"04"', 1, 'Both signs are digits, and int makes 4 of it.'], ['"11"', 1, 'A large family, and quite possible.'], ['"0"', 1, 'Somebody lives alone. A good program allows it.'], ['"900"', 2, 'Only digits. But nobody lives with 900 people.'], ['"20270104"', 2, 'Somebody has typed a date. Only digits, so the guard lets it in.'],
    ], end: 'The guard looks only at the signs. Your program needs a second question: does the number make sense?' });
  },
});

act('helper', {
  t: 'The unhelpful helper', dots: 3, ab: 'The game “The unhelpful helper” and “What did the helper teach you?”',
  p: 'You see a picture, and the helper does not. Choose the words for each shape. The helper follows them exactly, and as wrongly as the words allow. Get all three shapes right.',
  build(work, api) {
    const Z = [['(say nothing)', 12], ['small', 7], ['large', 168], ['as wide as a quarter of the paper', 50], ['as wide as half of the paper', 100], ['as wide as three quarters of the paper', 150]], Q = [['(say nothing)', (s) => [200 - s / 2 - 3, 200 - s / 2 - 14]], ['near the top', (s) => [s / 2 + 3, s / 2 + 9]], ['in a corner', (s) => [200 - s / 2, s / 2]], ['on the left', (s) => [s / 2 + 12, 200 - s / 2 - 2]], ['with its middle exactly in the middle of the paper', () => [100, 100]], ['in the top left corner, touching both edges', (s) => [s / 2, s / 2]], ['in the bottom right corner, touching both edges', (s) => [200 - s / 2, 200 - s / 2]], ['touching the bottom edge, exactly in the middle of it', (s) => [100, 200 - s / 2]], ['touching the top edge, exactly in the middle of it', (s) => [100, s / 2]]], K = ['circle', 'square', 'triangle'], C = ['#0B7A75', '#E4572E', '#6A2FB5'], area = h('div'); work.append(area);
    const shape = (i, s, [x, y], bad) => { const p = { fill: 'none', stroke: C[i], 'stroke-width': 5, 'stroke-dasharray': bad ? '7 5' : 'none' }, r = s / 2; return i === 0 ? g('circle', { cx: x, cy: y, r, ...p }) : i === 1 ? g('rect', { x: x - r, y: y - r, width: s, height: s, ...p }) : g('path', { d: `M${x} ${y - r}L${x + r} ${y + r}H${x - r}Z`, ...p }); };
    const paper = (l, t, bad = []) => h('figure', { style: 'margin:0' }, h('figcaption.lab', {}, t), svg(212, 212, { viewBox: '-6 -6 212 212', class: 'fig', style: 'max-width:250px', 'aria-label': l.map(([z, q], i) => `The ${K[i]}: ${Z[z][0]}, ${Q[q][0]}`).join('. ') }, g('rect', { x: -4, y: -4, width: 208, height: 208, fill: '#fff', stroke: '#1B2A4B', 'stroke-width': 2 }), l.map(([z, q], i) => shape(i, Z[z][1], Q[q][1](Z[z][1]), bad[i]))));
    function fresh() {
      const T = until(() => K.map(() => [int(3, 5), int(4, 8)]), (l) => new Set(l.map(String)).size === 3 && new Set(l.map((x) => x[1])).size === 3 && new Set(l.map((x) => x[0])).size > 1), mine = K.map(() => [0, 0]), out = h('div'); let tries = 0;
      out.append(h('p', {}, 'The helper’s paper is still empty.'));
      area.replaceChildren(h('div.two', {}, paper(T, 'Your secret picture'), out), ...K.map((k, i) => h('div', { style: 'margin:14px 0' }, h('b', {}, `Draw a ${k}`), h('div.two', { style: 'gap:6px 24px' }, pickList('How large?', Z.map((z, j) => [j, z[0]]), 0, (v) => { mine[i][0] = +v; }), pickList('Where?', Q.map((q, j) => [j, q[0]]), 0, (v) => { mine[i][1] = +v; })))), row(btn('Give it to the helper', () => {
        tries++; const bad = mine.map((m, i) => String(m) !== String(T[i])), n = bad.filter((x) => !x).length; out.replaceChildren(paper(mine, 'What the helper draws', bad)); if (n === 3) return api.win(`All three are right, after ${some(tries, 'try', 'tries')}. The words that work can be measured: half of the paper, touching the edge. “Large” and “near” mean something different to everybody. A computer is just such a helper, and so is a person who does not know what you know.`);
        const i = bad.indexOf(true), vague = mine[i][0] < 3 || mine[i][1] < 4; api.no(`${n} of 3 shapes are right. The helper says: “I did exactly what you wrote.” ${vague ? `Look at the ${K[i]}. Which of your words can mean more than one thing?` : `Your words for the ${K[i]} are clear, but they do not fit your picture.`}`);
      }, '.main'), btn('Another picture', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('rates', {
  t: '18 is more than 14, or is it?', dots: 2, ab: '“15 is more than 12”', p: 'Two versions were tried with a different number of people. Work out both for 100 people. Which one is really better?',
  build(work, api) {
    numbers(work, api, () => {
      const [what, done] = pick([['a map', 'found the lake alone'], ['a form', 'filled it in without help'], ['a game', 'understood the rules at once'], ['a sign', 'took the right bus']]), x = until(() => { const n = shuffle([20, 25, 50, 40, 10]).slice(0, 2), r = n.map((m) => int(Math.ceil(m * 0.3), m - 1)); return { n, r, c: n.map((m, i) => r[i] / m * 100) }; }, ({ n, r, c }) => c.every(Number.isInteger) && r[1] > r[0] && c[0] !== c[1] && (c[1] < c[0] || Math.random() < 0.25)), better = x.c[1] > x.c[0];
      return { q: [h('p', {}, `The team tested ${what}. With version 1, ${x.r[0]} of ${x.n[0]} people ${done}. With version 2, ${x.r[1]} of ${x.n[1]} people did. “${x.r[1]} is more than ${x.r[0]}!” says Hafiz.`)], ask: x.c.map((c, i) => [`Version ${i + 1}, of 100:`, c]), hint: ([a]) => (a !== x.c[0] ? `Version 1: ${x.n[0]} people fit into 100 exactly ${100 / x.n[0]} times. So take ${x.r[0]} just as many times.` : `Version 2: ${x.n[1]} people fit into 100 exactly ${100 / x.n[1]} times.`), why: better ? 'This time, version 2 is really better. But were the people and the weather the same both times?' : `Version 2 is not better: ${x.c[1]} of 100 is less than ${x.c[0]} of 100. It only had more visitors. Before you give it up, ask if anything else was different on that day.` };
    });
  },
});

unit({ id: 'unit8', lessons: [
  { t: 'Ask before you build', course: 'made-1', acts: ['open', 'interview'] },
  { t: 'Three ways to do it', course: 'made-2', acts: ['mustwish', 'plan'] },
  { t: 'The first version', course: 'made-3', acts: ['tour', 'finish'] },
  { t: 'The helpful stranger', course: 'made-4', acts: ['differ', 'advice'] },
  { t: 'Try to break it', course: 'made-5', acts: ['guard', 'breakit', 'planb'] },
  { t: 'Hand it over', course: 'made-6', acts: ['evidence', 'rates', 'nextyear', 'helper'] },
] });
