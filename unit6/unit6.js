// Unit 6: The screenshot that travelled. All the people and messages are invented.
'use strict';
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', mod = (a, n) => ((a % n) + n) % n;
const shift = (t, k) => [...t].map((c) => (ABC.includes(c) ? ABC[mod(ABC.indexOf(c) + k, 26)] : c)).join('');
const secret = (t) => h('p.code', { style: 'font-size:25px;margin:8px 0;overflow-wrap:anywhere' }, t);

// ------------------------------------------------ 1 Follow the screenshot
act('spread', {
  t: 'Two people who keep it', dots: 2, ab: '“Stop early, or stop late?”', book: 'The yellow person, and “Try it” a',
  p: ['Somebody sends a private photo to 3 people. Each of them sends it to 3 new people, and it happens once more. Then 39 people have it.', 'You may ask only two people to keep it to themselves. Press them. How few people can have it at the end?'],
  build(work, api) {
    const keep = new Set(), fig = h('div.scroll'), text = h('p'), best = [39];
    const X = (l, i) => (l === 0 ? 330 : 330 + (i - (3 ** l - 1) / 2) * [0, 200, 68, 23][l]), Y = [22, 84, 146, 206], gone = (l, i) => l > 1 && (keep.has(`${l - 1}-${Math.floor(i / 3)}`) || gone(l - 1, Math.floor(i / 3)));
    const draw = () => {
      let n = 0; const dots = [], lines = [];
      for (let l = 3; l >= 0; l--) for (let i = 0; i < 3 ** l; i++) {
        const off = gone(l, i), k = `${l}-${i}`, on = keep.has(k); if (l && !off) n++;
        if (l) lines.push(g('path', { d: `M${X(l - 1, Math.floor(i / 3))} ${Y[l - 1]}L${X(l, i)} ${Y[l]}`, stroke: off ? '#E1E6EB' : '#8A97A6', 'stroke-width': 1.5 }));
        const press = () => { if (on) keep.delete(k); else if (keep.size >= 2) return api.no('You can ask only two people. Press a yellow one to change your mind.'); else keep.add(k); draw(); };
        dots.push(g('circle', { cx: X(l, i), cy: Y[l], r: [15, 15, 13, 8][l], fill: off ? '#EEF1F5' : on ? '#F2B51D' : l ? '#E4572E' : '#1B2A4B', stroke: '#1B2A4B', 'stroke-width': off ? 0.6 : 1.5, ...(l && l < 3 && !off ? { role: 'button', tabindex: 0, 'aria-pressed': on, 'aria-label': `Round ${l}, person ${i + 1}`, style: 'cursor:pointer', onclick: press, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } } } : {}) }));
      }
      best[0] = Math.min(best[0], n); fig.replaceChildren(svg(660, 222, { role: 'group', class: 'fig', style: 'min-width:560px;max-width:760px', 'aria-label': 'The first sender at the top, and three rounds of people below' }, lines, dots)); text.replaceChildren(h('b.big', {}, n), ' people have it. ', keep.size < 2 ? `You can still ask ${2 - keep.size}.` : '');
      if (keep.size === 2) n === 15 ? api.win('Only 15, and not 39. Two people in round 1 stop 12 copies each. They still have the photo themselves, but nobody gets it from them. The earlier somebody stops, the more it helps. And late is still better than never.') : api.say(`${n} people. It can be fewer. Does it matter in which round the two people are?`);
    };
    work.append(fig, text, row(btn('Start again', () => { keep.clear(); api.say(''); draw(); }))); draw();
  },
});

act('grow', {
  t: 'Round after round', dots: 2, ab: '“Only two each”', book: 'The question about round 3',
  p: 'Work out how many people have a message after all the rounds. In every round, only the people who have just received it send it on.',
  build(work, api) {
    numbers(work, api, () => { const n = int(2, 5), r = n > 3 ? int(2, 3) : int(3, 4), l = range(r, 1).map((k) => n ** k), all = sum(l); return { q: h('p', {}, `One person sends it to ${n} people. Each of them sends it to ${n} new people, and so on. There are ${r} rounds.`), ask: [[`In round ${r}:`, l.at(-1)], ['All rounds together:', all]], hint: ([a, b]) => (a === n * r ? `Each round is ${n} times as large as the one before. It does not only grow by ${n}.` : a === l.at(-1) ? 'The last round is right. Now add up all the rounds.' : b === all + 1 ? 'You have counted the first sender, too. Count only the people who receive it.' : `Write the rounds in a row: ${n}, ${n} × ${n}, ...`), why: `${l.join(' + ')} = ${all}. In the last round alone, there are more people than in all the others together.` }; });
  },
});

act('mine', {
  t: 'Is it mine to share?', dots: 1, ab: '“Three rules for our chat”', book: 'Puzzle 4: mine to share?',
  p: 'You have these things on your phone. What do you do before you send them to a group?',
  build(work, api) {
    sorter(work, api, { bins: ['Share it', 'Ask first', 'Do not share it'], n: 6, items: [
      ['A drawing that you made last night.', 0, 'It is yours, and it is only about you.'], ['A video of the whole team after the match.', 1, 'Other people are in it. One of them may not want to be seen like that.'], ['A message in which a friend says that the parents are getting divorced.', 2, 'This belongs to the friend. If you are worried, ask an adult for advice, and leave out the name.'], ['The public timetable of the bus.', 0, 'It was made for everybody.'], ['A recipe from your aunt.', 1, 'It is hers. Most aunts say yes, and are happy that you asked.'], ['A photo of a classmate who is asleep in the bus.', 2, 'Nobody can say yes while they sleep. Delete it.'], ['The link to a song that you like.', 0, 'Everybody can find it.'], ['A photo of your friend’s new haircut.', 1, 'It is a photo of a person. Ask that person.'], ['A screenshot of somebody else’s chat that you received.', 2, 'You have it because somebody did not ask. You can stop it here.'], ['The phone number of a teammate, for somebody who wants it.', 1, 'Ask the teammate, or give the teammate the other number.'],
    ], end: 'If you are not sure, ask. It takes one minute, and a copy lasts for ever.' });
  },
});

// ------------------------------------------------ 2 A letter is a number
function wheel(k) { // the outer ring has the letters of the message, the inner ring the letters of the code
  const at = (r, a) => [150 + r * Math.sin(a), 150 - r * Math.cos(a)], S = 2 * Math.PI / 26;
  return svg(300, 300, { class: 'fig', style: 'max-width:330px', 'aria-label': `A code wheel with the key ${k}. A becomes ${ABC[mod(k, 26)]}.` }, g('circle', { cx: 150, cy: 150, r: 146, fill: '#E4F3F1', stroke: '#1B2A4B', 'stroke-width': 2 }), g('circle', { cx: 150, cy: 150, r: 112, fill: '#fff', stroke: '#1B2A4B', 'stroke-width': 2 }), g('path', { d: 'M136 6h28v66h-28z', fill: '#FFE9A8' }), range(26).map((i) => [[128, ABC[i], '#0B7A75'], [94, ABC[mod(i + k, 26)], '#B0391A']].map(([r, t, c]) => { const [x, y] = at(r, i * S); return g('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: c }, t); })), g('text', { x: 150, y: 146, 'text-anchor': 'middle', 'font-size': 14 }, 'key'), g('text', { x: 150, y: 172, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700 }, mod(k, 26)));
}
const W4 = ['KITE', 'LAMP', 'RAIN', 'BOAT', 'MANGO', 'TIGER', 'CLOUD', 'PIANO', 'ZEBRA', 'YACHT', 'VOICE', 'EXTRA', 'JUICE', 'WINDY', 'SATAY', 'TAXI', 'QUIZ', 'JAZZ'];
act('wheel', {
  t: 'Turn the wheel', dots: 1, ab: '“Hide and open” and “A tired spy”', book: '“Try it” a and b, puzzle 1, and the project “A code wheel”', p: 'Outside, there is the alphabet. Inside, there is the code. Turn the inner ring to the key, and read. To open a message, read from the inside to the outside.',
  build(work, api) {
    let k = 0; const pic = h('div'), q = h('div'), sl = slider('Turn the inner ring by', 0, 25, 0, (v) => { k = v; pic.replaceChildren(wheel(k)); }); pic.append(wheel(0));
    work.append(h('div.two', {}, h('div', {}, pic, sl), q));
    words(q, api, () => { const w = pick(W4), key = int(1, 25), hide = Math.random() < 0.5, c = shift(w, key); return { q: [h('p', {}, h('b', {}, hide ? 'Hide this word' : 'Open this word'), `. The key is ${key}.`), secret(hide ? w : c)], label: hide ? 'The code:' : 'The word:', ans: hide ? c : w, hint: (v) => (v === shift(hide ? w : c, hide ? -key : key) ? 'You went in the wrong direction. To hide, read from the outside to the inside. To open, read from the inside to the outside.' : `Is the wheel set to ${key}? Then A is above ${ABC[key]}.`), why: hide ? `Yes, ${w} becomes ${c}.` : `Yes, it is ${w}.` }; }, { goal: 3 });
  },
});

act('crack', {
  t: 'No key? Try them all', dots: 2, ab: '“Forward is also back”', book: '“Try them all”',
  p: 'You have found a message, but not the key. The machine can try a key in a second. How many keys do you need?',
  build(work, api) {
    const M = ['THE CAT SLEEPS ON THE ROOF', 'BRING THE BLUE UMBRELLA', 'THE SECRET DOOR IS OPEN', 'WE MEET UNDER THE BIG TREE', 'THERE IS CAKE IN ROOM SEVEN', 'LOOK BEHIND THE OLD PIANO', 'THE LAST BUS LEAVES AT TEN'], area = h('div'); work.append(area);
    function fresh() {
      const m = pick(M), key = int(1, 25), c = shift(m, key), tried = new Set(), out = h('div'), i = h('input', { type: 'text', inputMode: 'numeric', autocomplete: 'off', size: 4 });
      area.replaceChildren(secret(c), h('form.nums', { onsubmit: (e) => { e.preventDefault(); const k = Number(i.value); if (!(Number.isInteger(k) && k >= 1 && k <= 25)) return api.no('A key is a whole number from 1 to 25.'); tried.add(k); out.prepend(h('p', {}, h('b', {}, `Key ${k}: `), shift(c, -k))); i.value = ''; if (k === key) api.win(`Open, after ${some(tried.size, 'key')}. ${tried.size <= 3 ? 'Did you guess, or did you look at the short words? A word of three letters is often THE.' : 'There is a quicker way. A word of three letters is often THE. How far is it from T to the first letter of the code?'} With 25 keys, nobody is safe for long.`); else api.say(''); } }, h('label.num', {}, 'Try the key ', i), h('button.main', {}, 'Try')), out, row(btn('Another message', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('shape', {
  t: 'What the code cannot hide', dots: 2, ab: '“Codes have a shape”', book: 'What can Devi already know?',
  p: 'You do not know the key. But equal letters always get equal codes. Which of these words could it be? Mark all of them.',
  build(work, api) {
    const G = [['BOOK', 'MOON', 'KEEP', 'FOOD', 'SEEN'], ['LILY', 'PAPA', 'NINE', 'TUTU'], ['BELL', 'HILL', 'GRASS', 'BALL', 'KISS'], ['LAMP', 'BIRD', 'FISH', 'MILK', 'SONG'], ['LEVEL', 'RADAR', 'REFER'], ['APPLE', 'HAPPY', 'LETTER', 'YELLOW']], form = (w) => [...w].map((c) => w.indexOf(c)).join(), all = G.flat(), area = h('div'); work.append(area);
    function fresh() {
      const w = pick(all.filter((x) => all.filter((y) => form(y) === form(x)).length > 1)), fit = all.filter((x) => form(x) === form(w)), list = shuffle([...shuffle(fit).slice(0, 3), ...shuffle(all.filter((x) => form(x) !== form(w))).sort((a, b) => Math.abs(a.length - w.length) - Math.abs(b.length - w.length)).slice(0, 5)]), on = new Set(), c = shift(w, int(1, 25));
      area.replaceChildren(secret(c), h('div.seg', {}, list.map((x) => h('button', { type: 'button', 'aria-pressed': false, onclick: (e) => { on.has(x) ? on.delete(x) : on.add(x); e.currentTarget.setAttribute('aria-pressed', on.has(x)); } }, x))), row(btn('Check', () => { const bad = list.filter((x) => on.has(x) !== (form(x) === form(w))); if (bad.length) return api.no(on.has(bad[0]) ? `${bad[0]} cannot be right. Compare it letter by letter with ${c}: where are two letters the same?` : 'There is one more. Look at which places have the same letter, and not at the letters themselves.'); api.win(`Yes. ${listOf(list.filter((x) => on.has(x)))} have the same pattern as ${c}. A code that keeps the pattern gives a lot away.`); }, '.main'), btn('Another code', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('keyword', {
  t: 'A key that keeps changing', dots: 3, book: '“Make it stronger”',
  p: 'A key word is a row of keys. With the key word CAB, the first letter gets the key C, which is 2. The second gets A, which is 0. The third gets B, which is 1. Then it begins again with C.',
  build(work, api) {
    let k = 0; const pic = h('div', {}, wheel(0)), q = h('div'), sl = slider('Turn the inner ring by', 0, 25, 0, (v) => { k = v; pic.replaceChildren(wheel(k)); }); work.append(h('div.two', {}, h('div', {}, pic, sl), q));
    words(q, api, () => { const w = pick(['SEVEN', 'BANANA', 'NOON', 'COCOA', 'EERIE', 'PEPPER']), key = pick(['BED', 'FAN', 'ICE', 'GEM', 'DUCK']), run = (d) => [...w].map((c, i) => shift(c, d * ABC.indexOf(key[i % key.length]))).join(''), c = run(1), hide = Math.random() < 0.5; return { q: [h('p', {}, h('b', {}, hide ? 'Hide this word' : 'Open this word'), `. The key word is ${key}: ${[...key].map((x) => `${x} is ${ABC.indexOf(x)}`).join(', ')}.`), secret(hide ? w : c)], label: hide ? 'The code:' : 'The word:', ans: hide ? c : w, hint: (v) => { const a = hide ? c : w, i = [...a].findIndex((x, j) => x !== v[j]); return `Look at letter ${i + 1}. Its key is ${key[i % key.length]}, which is ${ABC.indexOf(key[i % key.length])}.`; }, why: `${w} becomes ${c}. Compare the letters that were equal in ${w}. Now most of them are different, so the pattern is harder to see.` }; });
  },
});

// ------------------------------------------------ 3 Teach Python the code
act('places', {
  t: 'Places and leftovers', dots: 2, ab: '“Which place?” and “What is left over?”', book: '“Try it” a and b, and puzzles 2 and 5', p: 'You are the computer again. The first letter of a string is in place 0.',
  build(work, api) {
    showsWhat(work, api, () => pick([
      () => { const w = pick(['tiger', 'mango', 'cloud', 'piano']), a = int(0, 2); return { code: `word = "${w}"\nprint(word[${a}])\nprint(word.index("${w[a + 2]}"))`, why: 'Square brackets give a letter. index gives a place.', hint: `Write the numbers 0, 1, 2, 3, 4 under the letters of ${w}.` }; },
      () => { const a = int(27, 70), b = int(3, 25); return { code: `print(${a} % 26)\nprint(${b} % 26)`, why: `${a} is ${Math.floor(a / 26)} × 26, and ${a % 26} more. ${b} is less than 26, so all of it is left.`, hint: 'How many times does 26 fit into the number? What is left over?' }; },
      () => { const w = pick(['pepper', 'banana', 'coconut', 'balloon']), l = pick([...new Set(w)].filter((x) => w.split(x).length > 2)); return { code: `count = 0\nfor letter in "${w}":\n    if letter == "${l}":\n        count = count + 1\nprint(count)`, why: `It counts how often ${l} stands in ${w}.`, hint: 'print is not pushed in. So it runs only once, at the end.' }; },
      () => { const w = pick(['fly', 'sun', 'zip']); return { code: `for letter in "${w}":\n    print(letter, letter)`, why: 'The loop takes the letters one after another, and starts a new line each time.', hint: 'How many times does the line inside the loop run?' }; },
      () => { const p = int(20, 25), k = int(7, 12); return { code: `place = ${p}\nkey = ${k}\nprint(place + key)\nprint((place + key) % 26)`, why: 'The second line goes round, like a clock with 26 hours.', hint: 'First add. Then take away 26.' }; },
    ])());
  },
});

act('robot', {
  t: 'Let Python do it', dots: 3, ab: '“Two programs that lose letters” and “But people use spaces”', book: '“Go round, like a clock”, “Try it” c, and puzzle 6',
  p: 'By hand, it takes minutes. Here is the program of the lesson, but it is not ready yet.',
  build(work, api) {
    const A = 'abc = "abcdefghijklmnopqrstuvwxyz"\n', prog = (w, k, f) => [...w].map((c) => f(c, k)).join('\n'), enc = (c, k) => (/[a-z]/.test(c) ? shift(c.toUpperCase(), k).toLowerCase() : c), T = (l, k) => l.map((w) => ({ typed: [w], want: prog(w, k, enc) }));
    const ask = 'word = input("Word: ")\n', loopy = (new_) => `${A}key = 4\n${ask}for letter in word:\n    place = abc.index(letter)\n    new = ${new_}\n    print(abc[new])`;
    challenges(work, api, [
      { t: 'It works for “sun”, but it stops with an error for “taxi”. Run it with both, and mend it.', code: loopy('place + key'), tests: T(['sun', 'taxi', 'zzz'], 4), hint: 'x is in place 23, and 23 + 4 = 27. There is no place 27. Use % 26 for the sum. Do not forget the brackets.', why: '(place + key) % 26 goes round the alphabet. The brackets matter: without them, Python would work out key % 26 first.' },
      { t: 'Now the program should open messages that were hidden with the key 4. Change one thing.', code: loopy('(place + key) % 26'), tests: ['wyr', 'xebm', 'eee'].map((w) => ({ typed: [w], want: prog(w, -4, enc) })), hint: 'To hide, you add the key. What do you do to open?', why: 'Taking away 4 opens the message. For Python, -4 % 26 is 22, so it also goes round at the lower end.' },
      { t: 'Messages have spaces, but there is no space in abc. So the program stops. Show a space as a space, and hide all the other letters.', code: loopy('(place + key) % 26'), tests: ['at ten', 'go', 'a b c'].map((w) => ({ typed: [w], want: (r) => r.shown === `${prog(w, 4, enc)}\n`, goal: [...w].map((c) => (c === ' ' ? '(space)' : enc(c, 4))).join('\n') })), hint: 'Inside the loop, ask first: if letter == " ": and show the letter. Put the three old lines under else:, and push them in once more.', why: 'Your program now looks at each letter, and decides. Real programs need many such cases, for numbers, for É and for smileys.' },
    ]);
  },
});

// ------------------------------------------------ 4 In pieces
act('packets', {
  t: 'Put it together again', dots: 1, ab: '“One too many”', book: '“Try it” a, and puzzle 3',
  p: 'These packets have just arrived. Press them in the right order. Then ask for the one that is missing.',
  build(work, api) {
    const M = [[['DO', 'NOT', 'EAT', 'THE', 'RED', 'BERRIES'], 1], [['PRACTICE', 'IS', 'NOT', 'IN', 'THE', 'HALL'], 2], [['BRING', 'SHOES', 'BUT', 'NO', 'BALL', 'TODAY'], 3], [['WAIT', 'AT', 'GATE', 'B', 'UNTIL', 'SIX'], 3], [['THE', 'TEST', 'IS', 'NEVER', 'ON', 'FRIDAY'], 3], [['CALL', 'ME', 'AFTER', 'DINNER', 'NOT', 'BEFORE'], 2]]; let done = 0, last = -1; const area = h('div'); work.append(area);
    function fresh() {
      const m = until(() => int(0, M.length - 1), (x) => x !== last); last = m; const [w, gap] = M[m], n = w.length, here = until(() => shuffle(range(n).filter((i) => i !== gap)), (x) => x.some((v, i) => i && v < x[i - 1])), mine = [], line = h('p.big', { style: 'font-size:22px;min-height:1.4em' }), box = h('div.cards'), step2 = h('div');
      const draw = () => { line.textContent = mine.map((i) => w[i]).join(' ') || '...'; box.replaceChildren(...here.filter((i) => !mine.includes(i)).map((i) => btn([`${i + 1} of ${n}: `, h('b', {}, w[i])], () => { const next = Math.min(...here.filter((j) => !mine.includes(j))); if (i !== next) return api.no('Look at the numbers. One of the packets that are left has a smaller number.'); mine.push(i); api.say(''); draw(); if (mine.length === here.length) ask(); }))); };
      const ask = () => step2.replaceChildren(h('p', {}, 'This is the message without the missing packet. Which one do you ask for?'), h('div.seg', {}, range(n).map((i) => btn(`Packet ${i + 1}`, () => { if (i !== gap) return api.no(`Packet ${i + 1} is here already. Where is the gap in the numbers?`); done++; const t = `Packet ${gap + 1} says “${w[gap]}”. The whole message is: ${w.join(' ')}.`; line.textContent = w.join(' '); step2.replaceChildren(row(btn('Another message', fresh, '.main'))); done >= 3 ? api.win(`${t} Without the numbers, nobody would have noticed the gap.`) : api.say(`${t} ${done === 1 ? 'Two more messages.' : 'One more message.'}`, 'good'); }))));
      area.replaceChildren(box, line, step2); draw();
    }
    fresh();
  },
});

act('lossy', {
  t: 'Ask for one, or send it all again?', dots: 3, ab: '“Say it twice, or ask again?”', book: 'The question about Kaya’s phone, and “If a packet is lost”',
  p: ['A photo is cut into 20 packets. On the way, some get lost. Rule A sends all 20 again until one round arrives without a gap. Rule B asks only for the missing ones.', 'Send the photo a few hundred times with each rule. At which loss does Rule A become hopeless?'],
  build(work, api) {
    let loss = 5; const seen = new Map(), out = h('div'), ask = h('div'), lost = (n) => range(n).filter(() => Math.random() * 100 < loss).length;
    const A = () => { let s = 0; for (let i = 0; i < 400; i++) { s += 20; if (!lost(20)) return s; } return s; }, B = () => { let s = 0, m = 20; while (m) { s += m; m = lost(m); } return s; };
    const draw = () => { const max = Math.max(...[...seen.values()].map((x) => x[0]), 40); out.replaceChildren(table(['Lost', 'Rule A sends', 'Rule B sends', ''], [...seen].sort((a, b) => a[0] - b[0]).map(([k, [a, b]]) => [`${k} of 100`, `${Math.round(a)}${a > 7000 ? ' or more' : ''}`, Math.round(b), h('div', {}, h('div', { style: `height:11px;width:${Math.max(3, a / max * 190)}px;background:#E4572E;border-radius:3px;margin-bottom:3px` }), h('div', { style: `height:11px;width:${Math.max(3, b / max * 190)}px;background:#0B7A75;border-radius:3px` }))]))); if (seen.size >= 3) question(); };
    const question = () => { if (ask.firstChild) return; ask.append(h('p', {}, h('b', {}, 'When 10 of 100 packets get lost, why is Rule A so slow?')), h('div.seg', {}, shuffle([['With 20 packets, a round without any loss is rare', 1], ['The packets get larger in every round', 0], ['Rule A loses more packets out of 100 than Rule B', 0]]).map(([t, ok]) => btn(t, () => (ok ? api.win('Each packet arrives 9 times out of 10. But all 20 in the same round? That happens only about 12 times in 100. Rule B keeps what it has, and asks for the rest. That is why packets have numbers.') : api.no('No. Both rules send the same kind of packets through the same net. Look at what happens to the packets that have already arrived.')))))); };
    work.append(slider('Packets that get lost', 0, 30, 5, (v) => { loss = v; }, { show: (v) => `${v} of 100` }), row(btn('Send 300 photos with each rule', () => { seen.set(loss, [sum(range(300).map(A)) / 300, sum(range(300).map(B)) / 300]); draw(); if (seen.size < 3) api.say(`Now move the slider, and try ${3 - seen.size === 1 ? 'one more' : 'two more'}.`); }, '.main')), out, ask);
  },
});

// ------------------------------------------------ 5 The relay that peeks
act('relay', {
  t: 'You are the box', dots: 2, ab: '“What does the little lock promise?”', book: '“Can the box read it? Would you notice a change?”',
  p: 'You are the Wi-Fi box. Every message goes through you. Try to read each one, and try to change one letter. Then answer the questions.',
  build(work, api) {
    const M = ['MEET ME AT SIX', 'THE KEY IS RED', 'BRING THE MAP'], modes = [['plain', 'Not protected'], ['shift', 'A code with a key from 1 to 25'], ['modern', 'Modern encryption (shown as a picture)']], done = new Set(), area = h('div'); let mode = 'plain'; const seg = choose('How is the message protected?', modes, 'plain', (v) => { mode = v; api.say(''); open(); }); work.append(seg, area);
    const HEX = () => range(28).map(() => '0123456789abcdef'[int(0, 15)]).join('').match(/.{4}/g).join(' ');
    function open() {
      const m = pick(M), key = int(3, 22); let now = mode === 'plain' ? m : mode === 'shift' ? shift(m, key) : HEX(); const orig = now, view = h('div'), log = h('div'), tried = { read: false, change: false }; let k = 0;
      const show = () => view.replaceChildren(h('p', {}, 'This goes through you:'), secret(now)); const quiz = h('div');
      const ready = () => { if (!tried.read || !tried.change || quiz.firstChild) return; const A = { plain: [true, false], shift: [true, false], modern: [false, true] }[mode], ans = [null, null]; quiz.append(...['Could you read it?', 'Would the friend notice the change?'].map((t, i) => choose(t, [[true, 'Yes'], [false, 'No']], null, (v) => { ans[i] = v; if (ans.includes(null)) return; if (ans[0] !== A[0]) return api.no(mode === 'shift' ? 'You found a key that opens it. So the box can read it.' : 'Look at what you saw. Could you make sense of it?'); if (ans[1] !== A[1]) return api.no('Look at what the friend saw after your change.'); done.add(mode); done.size === 3 ? api.win('Only modern encryption stops you, and it also shows that somebody has touched the message. You can still see that a message was sent, when, and roughly how long it was.') : api.say(`Right. Now try another kind of protection. ${done.size} of 3 done.`, 'good'); }))); };
      const read = () => { tried.read = true; if (mode === 'plain') log.append(h('p', {}, `You read: “${now}”. That was easy.`)); else if (mode === 'shift') { const s = h('p', {}, 'Key 0: ', now), sl = slider('Try the key', 0, 25, 0, (v) => { k = v; s.textContent = `Key ${v}: ${shift(now, -v)}`; }); log.append(sl, s); } else log.append(h('p', {}, 'You try a key, and another one. There are so many keys that you would never finish. You see only signs without a pattern.')); ready(); };
      const change = () => { tried.change = true; const c = [...orig], i = until(() => int(0, c.length - 1), (x) => c[x] !== ' '); c[i] = pick([...(mode === 'modern' ? '0123456789abcdef' : ABC)].filter((x) => x !== c[i])); now = c.join(''); show(); log.append(h('p', {}, mode === 'modern' ? 'The phone of the friend says: “This message has been damaged or changed. I will not show it.”' : `The friend opens it and reads: “${mode === 'plain' ? now : shift(now, -key)}”. ${mode === 'plain' ? '' : 'The code itself does not say that anything is wrong. '}It looks like a typing mistake, if anybody sees it at all.`)); ready(); };
      show(); area.replaceChildren(view, row(btn('Try to read it', (e) => { e.currentTarget.disabled = true; read(); }), btn('Change one letter', (e) => { e.currentTarget.disabled = true; change(); })), log, quiz);
    }
    open();
  },
});

act('seal', {
  t: 'A number that notices', dots: 3, ab: '“A number that notices”', book: '“Do it”: what could you add to a note?',
  p: ['Two friends add a check number to each note. They use A = 0, B = 1, C = 2 and so on, add up all the letters, and keep what is left after dividing by 26.', 'One of these notes was changed on the way. Which one?'],
  build(work, api) {
    const S = (w) => sum([...w].map((c) => ABC.indexOf(c))) % 26, L = ['DESK', 'HALL', 'BIKE', 'CAFE', 'GATE', 'LIFT', 'ROOF', 'POOL', 'FIELD', 'STAGE'], area = h('div'); work.append(area);
    const NEAR = { DESK: 'DECK', HALL: 'BALL', BIKE: 'BAKE', CAFE: 'CAKE', GATE: 'LATE', LIFT: 'LOFT', ROOF: 'ROOT', POOL: 'TOOL', FIELD: 'YIELD', STAGE: 'STATE' };
    function fresh() {
      const w = shuffle(L).slice(0, 4), bad = int(0, 3), shown = w.map((x, i) => (i === bad ? NEAR[x] : x));
      area.replaceChildren(h('div.scroll', {}, h('table.t.tight', {}, h('tbody', {}, [ABC.slice(0, 13), ABC.slice(13)].map((l) => h('tr', {}, [...l].map((c) => h('td', { style: 'text-align:center;padding:3px 7px' }, h('b', {}, c), h('br'), ABC.indexOf(c)))))))), h('div.cards', {}, shown.map((x, i) => btn(`${x}, check number ${S(w[i])}`, () => {
        if (i !== bad) return api.no(`${[...x].map((c) => ABC.indexOf(c)).join(' + ')} = ${sum([...x].map((c) => ABC.indexOf(c)))}. ${sum([...x].map((c) => ABC.indexOf(c))) >= 26 ? `After dividing by 26, ${S(x)} is left.` : ''} The check number is right.`);
        api.win(`${x} gives ${S(x)}, and the note says ${S(w[i])}. So a letter was changed. The word looks fine, and only the number tells you. But this check is weak: swap two letters, and the sum stays the same. And somebody who knows the rule can change the number, too. Real apps use a check that needs the key.`);
      }))), row(btn('Four other notes', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('sees', {
  t: 'Who can see what?', dots: 1, ab: '“What the box writes down” and “The lock was perfect”', book: '“Try it”, and puzzle 7', p: 'You send a photo in a chat with end-to-end encryption. Who can find out what?',
  build(work, api) {
    sorter(work, api, { bins: ['Yes', 'No'], n: 6, items: [
      ['The owner of the Wi-Fi box sees that your phone uses this chat app.', 0, 'The label must show where the packets go.'], ['The owner of the Wi-Fi box sees the photo.', 1, 'The photo is locked before it leaves your phone.'], ['Your friend can save the photo, and send it on.', 0, 'At the end, the message is open. Now everything depends on your friend.'], ['The company that runs the app sees the photo on its way.', 1, 'With end-to-end encryption, only the two phones have the key.'], ['Somebody who looks over your friend’s shoulder sees the photo.', 0, 'No lock helps when the screen is open.'], ['The owner of the Wi-Fi box sees at what time you send something.', 0, 'The packets go through the box at that moment.'], ['A stranger who catches the packets can read the words below the photo.', 1, 'Without the key, the stranger has only signs without a pattern.'], ['A website is honest, because its address begins with https.', 1, 'https protects the way to the website. It says nothing about the people behind it.'], ['The Wi-Fi box can guess that you sent something large, such as a photo.', 0, 'It sees how much goes through, but not what.'],
    ], end: 'Encryption protects the journey. Trust protects the end.' });
  },
});

// ------------------------------------------------ 6 Would Grandma use it?
act('call', {
  t: 'The voice on the telephone', dots: 2, ab: '“Another way to check” and “It is really her voice”', book: 'The message to Grandma',
  p: 'You are helping Mr Pillai, who is 70. The telephone rings. Choose what he says. Can he end the call without giving anything away, and find out the truth?',
  build(work, api) {
    const area = h('div'); let given; work.append(area);
    const N = {
      a: ['“Hello! This is the bank. Somebody is stealing from your account right now!”', [['“Oh no! What should I do?”', 'b'], ['“Which bank?”', 'c'], ['“I will call the bank myself.” He puts down the phone.', 'end']]],
      b: ['“Stay calm, sir, and stay on the line. If you hang up, the money is gone. First, I must check that it is really you. What is your full name, and your birthday?”', [['He tells them.', 'd', 'his name and birthday'], ['“You called me. You should know that.”', 'e'], ['“I will call the number on my bank card.” He puts down the phone.', 'end']]],
      c: ['“Your bank, sir. The one where you have your money. We have no time! What is your full name?”', [['He tells them.', 'd', 'his name'], ['“You do not know which bank I use?”', 'e'], ['He puts down the phone, and looks at the number on his bank card.', 'end']]],
      d: ['“Thank you, sir. I have sent you a code by message. Read it to me, and I can stop the thief.”', [['He reads the code aloud.', 'lost', 'the code'], ['“The message says: never tell anybody this code.”', 'e'], ['He puts down the phone, and calls the bank himself.', 'end']]],
      e: ['“Sir, my boss will be very angry. The police are listening to this call. Do not tell your family, or the thief will know!”', [['“The police? Then I will wait on the line.”', 'd'], ['“Can you send me a photo of your staff card?”', 'f'], ['“Goodbye.” He calls the number on his bank card.', 'end']]],
      f: ['Ten seconds later, a photo arrives. It shows a smiling person, and the sign of a bank.', [['“Good, now I believe you.”', 'd'], ['“Anybody can make such a picture.” He puts down the phone.', 'end']]],
    };
    const go = (k) => {
      if (k === 'end') { const gave = given.length ? `Before that, the caller got ${listOf(given)}. He should tell the bank about this, too.` : 'The caller got nothing.'; area.replaceChildren(h('div.msg', {}, 'The real bank says: “We did not call you. You did the right thing.”'), row(btn('Play again', start))); if (given.length) return api.say(`He is safe. ${gave} Play again. Can he do it without giving anything away?`, 'good'); return api.win(`He is safe. ${gave} He did not have to win the talk, or to prove that the caller was lying. He only had to stop, and check in another way, with a number that he already had. In Singapore, he can also call the ScamShield Helpline, 1799.`); }
      if (k === 'lost') { area.replaceChildren(h('div.msg', {}, 'The line is dead. The next message says that $2,300 has left the account.'), row(btn('Play again', start))); return api.no('With the code, the caller could take the money. Now he should call the bank at once, and then the police. And he should not be ashamed: the callers do this all day long. Play again, and look for the words that stopped him from checking.'); }
      const [t, o] = N[k]; area.replaceChildren(h('div.msg', {}, h('b', {}, 'The caller'), t), h('div.cards', {}, shuffle(o).map(([w, next, gives]) => btn(w, () => { if (gives) given.push(gives); go(next); }))));
    };
    const start = () => { given = []; api.say(''); go('a'); }; start();
  },
});

act('defend', {
  t: 'Which defence fits?', dots: 2, ab: '“Good advice for the wrong person”', book: '“Match a defence to the attack”', p: 'Four defences are ready. For each problem, choose the one that would really help.',
  build(work, api) {
    sorter(work, api, { bins: ['A key that nobody can guess', 'Encryption on the way', 'Check in another way', 'Ask the person first'], n: 5, items: [
      ['Somebody tries all the numbers from 0000 to 9999 on a bicycle lock.', 0, 'With more digits, trying them all takes too long.'], ['The Wi-Fi in a café may be run by a stranger.', 1, 'The stranger sees the packets, but cannot open them.'], ['“Hi, it’s your cousin with a new number. Can you send me money?”', 2, 'Call the old number. A question to the new number asks only the stranger.'], ['You want to post a photo with three friends in it.', 3, 'No machine can decide this for you.'], ['The password of the class computer is “password”.', 0, 'It is one of the first words that anybody would try.'], ['A letter with your marks is sent through five computers.', 1, 'Each of the five could read an open letter.'], ['“You have won a bicycle! Click here within ten minutes.”', 2, 'Look for the shop yourself, and not through the link.'], ['A friend tells you a secret, and you want advice from somebody.', 3, 'Ask the friend, or ask for advice without the name.'],
    ], end: 'A strong lock on the wrong door helps nobody.' });
  },
});

// ------------------------------------------------ Look wider
const LONG = ['THE MARKET OPENS BEFORE THE SUN IS UP. PEOPLE CARRY BASKETS OF FISH AND FRUIT, AND THE TEA SELLER SINGS THE SAME OLD SONG. EVERY MORNING, A SMALL GREY CAT SITS NEXT TO THE FISH STALL AND WAITS. NOBODY KNOWS WHERE IT SLEEPS, BUT EVERYBODY KNOWS ITS NAME.', 'WHEN THE RAIN CAME, THE CHILDREN RAN TO THE OLD BRIDGE. THEY HAD MADE THREE BOATS OUT OF PAPER, AND THE STREAM WAS FAST. THE FIRST BOAT SANK AT ONCE. THE SECOND ONE HIT A STONE. THE THIRD ONE WENT ROUND THE BEND, AND THEY NEVER SAW IT AGAIN.', 'THERE IS A CLOCK IN THE TOWER THAT IS ALWAYS TEN MINUTES LATE. THE PEOPLE OF THE TOWN DO NOT WANT TO MEND IT. THEY SAY THAT THESE TEN MINUTES ARE A PRESENT, AND THAT EVERYONE NEEDS A LITTLE MORE TIME BEFORE THE DAY BEGINS.'];
act('kindi', {
  t: 'Be al-Kindi', dots: 3, ab: 'The project “A code to be broken”, and “Mix the whole alphabet”', book: '“Be al-Kindi”, and puzzle 8',
  p: ['Here, every letter has its own secret letter, and there is no simple key. There are far too many such codes to try them all. But you can count.', 'Press a letter in the chart, and then type what you think it stands for. In English, the most common letters are often E, T, A, O, I and N.'],
  build(work, api) {
    let text, map, back, mine, sel; const top = h('div'), chart = h('div'), out = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px 13px;margin:14px 0' }), tools = h('div'); work.append(chart, tools, out, top);
    function draw() {
      const cnt = [...map.keys()].map((c) => [map.get(c), [...text].filter((x) => x === c).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]), max = cnt[0][1];
      chart.replaceChildren(h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;align-items:flex-end' }, cnt.map(([c, n]) => h('button', { type: 'button', 'aria-pressed': sel === c, 'aria-label': `Secret letter ${c}, ${n} times${mine[c] ? `, you think it is ${mine[c]}` : ''}`, style: 'min-width:36px;padding:3px;display:grid;justify-items:center;font-size:15px;line-height:1.3', onclick: () => { sel = c; draw(); tools.querySelector('input').focus({ preventScroll: true }); } }, h('small', {}, n), h('span', { style: `display:block;width:18px;height:${Math.max(2, n / max * 60)}px;background:${sel === c ? '#fff' : '#0B7A75'}` }), c, h('b', { style: `color:${sel === c ? '#fff' : '#B0391A'};min-height:1.3em` }, mine[c] || '·')))));
      const i = h('input', { type: 'text', maxLength: 1, size: 2, autocomplete: 'off', value: mine[sel] || '', oninput: () => { const v = i.value.toUpperCase(); if (v && !ABC.includes(v)) { i.value = ''; return; } if (v) { Object.keys(mine).forEach((k) => mine[k] === v && delete mine[k]); mine[sel] = v; } else delete mine[sel]; const used = [...new Set([...text].filter((x) => ABC.includes(x)))]; const right = used.filter((x) => mine[map.get(x)] === x).length; draw(); if (right >= 12 && right / used.length > 0.6) return api.win(`You have broken it: ${right} letters are right. ${right < used.length ? 'You can guess the rest now. ' : ''}Nobody told you a key. You looked at data, as al-Kindi did about 1,200 years ago.`); if (v) api.say(''); } });
      tools.replaceChildren(h('div.nums', {}, h('label.num', {}, 'The secret letter ', h('b.code', {}, sel), ' stands for ', i), btn('Is my last guess right?', () => { const c = back.get(sel); if (!mine[sel]) return api.no('Type a letter first.'); mine[sel] === c ? api.say(`Yes, ${sel} is ${c}.`, 'good') : api.no(`No, ${sel} is not ${mine[sel]}.`); })));
      out.replaceChildren(...text.split(' ').map((w) => h('span', { style: 'white-space:nowrap' }, [...w].map((c) => (ABC.includes(c) ? h('span', { style: `display:inline-grid;justify-items:center;min-width:15px;${map.get(c) === sel ? 'background:#FFE9A8' : ''}` }, h('b', { style: 'color:#B0391A;height:1.4em' }, mine[map.get(c)] || '·'), h('small', {}, map.get(c))) : h('span', {}, c))))));
    }
    function fresh() { const s = until(() => shuffle([...ABC]), (x) => x.every((c, i) => c !== ABC[i])); text = pick(LONG); map = new Map([...ABC].map((c, i) => [c, s[i]])); back = new Map([...map].map(([a, b]) => [b, a])); mine = {}; sel = map.get('E'); const c = [...ABC].sort((a, b) => text.split(b).length - text.split(a).length); sel = map.get(c[0]); draw(); }
    top.append(h('p', {}, 'Stuck? Look at the words of one letter. In English, there are only two common ones: A and I. Then look for a word of three letters that appears often.'), row(btn('Another text', () => { api.say(''); fresh(); }))); fresh();
  },
});

// ------------------------------------------------ partners of the Activities Book
act('route', {
  t: 'The fastest way through the net', dots: 2, ab: '“The fastest way”',
  p: 'The numbers say how many milliseconds a packet needs on each line. Find the fastest way from you to Mei. Then a line breaks, and you look again.',
  build(work, api) {
    const N = { You: [50, 130], A: [180, 50], B: [180, 215], C: [350, 50], D: [350, 215], Mei: [480, 130] }, E = [['You', 'A'], ['You', 'B'], ['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'D'], ['C', 'Mei'], ['D', 'Mei']], area = h('div'); work.append(area);
    const ways = (w, broken) => { const r = [], go = (p, t) => { const at = p.at(-1); if (at === 'Mei') return r.push([p, t]); E.forEach(([a, b], i) => { if (i === broken) return; const to = a === at ? b : b === at ? a : null; if (to && !p.includes(to)) go([...p, to], t + w[i]); }); }; go(['You'], 0); return r.sort((a, b) => a[1] - b[1]); };
    const line = (a, b) => E.findIndex((e) => e.includes(a) && e.includes(b));
    function fresh() {
      const x = until(() => { const w = E.map(() => int(1, 9)), l = ways(w), p = l[0][0], broken = line(...p.slice(1, 3)), m = ways(w, broken); return { w, l, m, broken }; }, ({ l, m }) => l[0][1] < l[1][1] && m[0][1] < m[1][1] && l[0][0].length > 4); let part = 0, path = ['You']; const fig = h('div'), text = h('p'), seg = h('div.seg');
      const time = () => sum(path.slice(1).map((n, i) => x.w[line(path[i], n)]));
      const draw = () => {
        const on = path.slice(1).map((n, i) => line(path[i], n));
        fig.replaceChildren(svg(530, 265, { class: 'fig', style: 'max-width:600px', 'aria-label': E.map(([a, b], i) => (part && i === x.broken ? `${a} to ${b} is broken` : `${a} to ${b}: ${x.w[i]}`)).join('. ') }, E.map(([a, b], i) => { const [p, q] = [N[a], N[b]], cut = part && i === x.broken, m = [p[0] + (q[0] - p[0]) * 0.42, p[1] + (q[1] - p[1]) * 0.42]; return [g('path', { d: `M${p}L${q}`, stroke: cut ? '#C2182F' : on.includes(i) ? '#0B7A75' : '#8A97A6', 'stroke-width': on.includes(i) ? 8 : 3, 'stroke-dasharray': cut ? '4 9' : 'none' }), g('circle', { cx: m[0], cy: m[1], r: 14, fill: '#fff', stroke: cut ? '#C2182F' : '#8A97A6' }), g('text', { x: m[0], y: m[1] + 6, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 }, cut ? '×' : x.w[i])]; }), Object.entries(N).map(([k, [a, b]]) => [g('circle', { cx: a, cy: b, r: 26, fill: path.includes(k) ? '#0B7A75' : '#fff', stroke: '#1B2A4B', 'stroke-width': 2.5 }), g('text', { x: a, y: b + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 600, fill: path.includes(k) ? '#fff' : '#1B2A4B' }, k)])));
        text.replaceChildren('Your way: ', h('b', {}, path.join(' → ')), `, ${time()} milliseconds`); const at = path.at(-1);
        seg.replaceChildren(...Object.keys(N).filter((n) => at !== 'Mei' && !path.includes(n) && line(at, n) >= 0 && !(part && line(at, n) === x.broken)).map((n) => btn(`Go to ${n}`, () => { path.push(n); api.say(''); draw(); })), btn('Start again', () => { path = ['You']; api.say(''); draw(); }));
      };
      const check = () => { if (path.at(-1) !== 'Mei') return api.no('The packet is not at Mei’s phone yet.'); const best = (part ? x.m : x.l)[0][1]; if (time() > best) return api.no(`It arrives after ${time()} milliseconds. There is a faster way. The way with the fewest lines is not always the fastest.`); if (part) return api.win(`${best} milliseconds. The packets find a new way, and nobody has to repair anything first. If the first packet is still on the slow way, a later one can even arrive before it. That is why packets have numbers.`); part = 1; const old = path.join(' → '); path = ['You']; draw(); api.say(`${best} milliseconds, by ${old}. That is the fastest way. Now one line on it has just broken. What is the fastest way now?`, 'good'); };
      area.replaceChildren(fig, text, seg, row(btn('This is the fastest way', check, '.main'), btn('Another net', () => { api.say(''); fresh(); }))); draw();
    }
    fresh();
  },
});

act('size', {
  t: 'How large should a packet be?', dots: 3, ab: '“Large packets or small ones?” and “Say it twice, or ask again?”',
  p: ['A letter has 240 characters. Each packet also needs a label of 6 characters. If one character of a packet is damaged on the way, the whole packet has to be sent again.', 'Find a good size for the quiet line, and one for the noisy line.'],
  build(work, api) {
    const Z = [4, 8, 12, 16, 24, 40, 60, 80, 120, 240], P = { quiet: 0.0004, noisy: 0.02 }, cost = (s, p) => 240 / s * (s + 6) / (1 - p) ** (s + 6), done = new Set(), seen = { quiet: new Map(), noisy: new Map() }; let on = 'quiet', k = 4; const out = h('div');
    const seg = choose('The line', [['quiet', 'quiet: 4 of 10,000 characters are damaged'], ['noisy', 'noisy: 200 of 10,000 characters are damaged']], 'quiet', (v) => { on = v; api.say(''); draw(); });
    const draw = () => { const l = [...seen[on]].sort((a, b) => a[0] - b[0]), max = Math.max(...l.map((x) => x[1]), 1); out.replaceChildren(l.length ? table(['Characters in a packet', 'Packets', 'Characters on the way, on average', ''], l.map(([s, c]) => [s, 240 / s, c.toLocaleString('en-SG'), h('div', { style: `height:13px;width:${Math.max(4, c / max * 170)}px;background:#0B7A75;border-radius:3px` })]), '.tight') : ''); };
    work.append(seg, slider('Characters of the letter in one packet', 0, Z.length - 1, k, (v) => { k = v; }, { show: (v) => Z[v] }), row(btn('Send the letter', () => { seen[on].set(Z[k], Math.round(cost(Z[k], P[on]))); api.say(''); draw(); }, '.main'), btn('This is a good size', () => {
      if (seen[on].size < 3) return api.no('Send the letter with at least three sizes first.'); const best = Math.min(...Z.map((s) => cost(s, P[on]))), c = cost(Z[k], P[on]);
      if (c > best * 1.06) return api.no(Z[k] < Z[Z.map((s) => cost(s, P[on])).indexOf(best)] ? 'It can be better. Here, the labels take a large part of the way.' : 'It can be better. Here, too much has to be sent again after a mistake.'); done.add(on);
      if (done.size === 2) return api.win('On a quiet line, large packets save labels. On a noisy one, small packets save repeats. Nobody can say which size is best without knowing the line.'); api.say(`Yes, ${Z[k]} is a good size for the ${on} line. Is it good for the other line, too?`, 'good');
    })), out); draw();
  },
});

act('six', {
  t: 'Wait, or ask?', dots: 3, ab: 'The game “Six packets” and “Wait, or ask?”',
  p: ['Six packets are missing. In each turn, you wait or you ask. If you wait, a dice says which packet comes, and perhaps you have it already. If you ask for a missing one, it arrives in 3 of 6 cases.', 'Play once. Then find the best plan: how long do you wait, and when do you begin to ask?'],
  build(work, api) {
    let have, turns, plan = 6; const seen = new Map(), game = h('div'), lab = h('div'), out = h('div'); work.append(game, lab);
    const start = () => { have = new Set(); turns = 0; draw('Begin.'); };
    const draw = (t) => { const end = have.size === 6; game.replaceChildren(h('div.cards', { role: 'img', 'aria-label': `${have.size} of 6 packets are here` }, range(6, 1).map((n) => h('span', { style: `border:2px ${have.has(n) ? 'solid #0B7A75' : 'dashed #8A97A6'};background:${have.has(n) ? '#0B7A75' : '#fff'};color:${have.has(n) ? '#fff' : '#5B6675'};border-radius:9px;padding:9px 13px;font-weight:600` }, `${n} of 6`))), h('p', {}, `${t} ${end ? `All six are here after ${turns} turns.` : `Turns: ${turns}`}`), row(end ? btn('Play again', start) : [btn('Wait', () => { const n = int(1, 6), old = have.has(n); have.add(n); turns++; draw(`Packet ${n} comes${old ? ', and you have it already' : ''}.`); }), btn('Ask for a missing one', () => { const n = range(6, 1).find((x) => !have.has(x)), ok = int(1, 6) > 3; if (ok) have.add(n); turns++; draw(ok ? `You ask for packet ${n}, and it arrives.` : `You ask for packet ${n}, and it is lost again.`); })])); };
    const one = (m) => { let miss = 6, t = 0; while (miss) { t++; if (miss > m ? Math.random() < miss / 6 : Math.random() < 0.5) miss--; } return t; };
    const words = (m) => (m === 0 ? 'always wait' : m === 6 ? 'always ask' : `wait at first, and ask when ${m} or fewer are missing`);
    lab.append(h('h4', {}, 'Your plan'), pickList('What do you do?', range(7).map((m) => [m, words(m)]), 6, (v) => { plan = +v; }), row(btn('Play 5,000 games with this plan', () => { seen.set(plan, sum(range(5000).map(() => one(plan))) / 5000); api.say(''); out.replaceChildren(table(['Plan', 'Turns on average'], [...seen].sort((a, b) => a[0] - b[0]).map(([m, t]) => [words(m), round(t, 1)]), '.tight')); }, '.main'), btn('This is the best plan', () => { if (seen.size < 3) return api.no('Test at least three plans first.'); if (plan === 2 || plan === 3) return api.win('Yes, about 9.7 turns. While many are missing, nearly every packet is a new one, so you only wait. At the end, most of them are old ones, and it is better to ask. With exactly three missing, both are equally good. Phones do the same: they first listen, and then ask for the gaps.'); api.no(plan > 3 ? 'There is a better one. If five are missing, how many of the six numbers on the dice help you?' : 'There is a better one. If only one is missing, how many of the six numbers on the dice help you?'); })), out);
    start();
  },
});

act('push', {
  t: 'Find the push', dots: 1, ab: '“Find the push” and “Trick, or true?”', p: 'A trick needs a push, so that you act before you think. What kind of push is in each sentence?',
  build(work, api) {
    sorter(work, api, { bins: ['Hurry', 'Keep it secret', 'Fear', 'A reward', 'No push'], n: 6, items: [
      ['“Only 9 minutes are left to confirm your ticket.”', 0, 'A clock is running, so you have no time to ask anybody.'], ['“Answer before the bus leaves, or it is too late.”', 0, 'If something is really urgent, there is still time for one question.'], ['“Please don’t mention this to your parents. It’s a surprise.”', 1, 'A stranger who wants a secret does not want you to get help.'], ['“Let us keep this between you and me.”', 1, 'You may always tell an adult whom you trust.'], ['“We have a video of you. Everybody will see it.”', 2, 'They want you to be ashamed, and to be alone with it. Tell somebody.'], ['“Your account will be reported to the police.”', 2, 'The police do not work through chat messages with links.'], ['“You are visitor number 10,000! A new bicycle is yours.”', 3, 'You cannot win a game that you have never played.'], ['“Test our game for an hour, and earn 300 dollars.”', 3, 'A lot of money for nothing is bait.'], ['“Training is in the small hall today. Bring water.”', 4, 'It asks for nothing. If you are not sure, look at the notice board.'], ['“Your library book can be picked up until the end of the month.”', 4, 'There is no link and no hurry. You can ask at the desk.'],
    ], end: 'When you feel a push, stop. Then check in a way that you already know.' });
  },
});

unit({ id: 'unit6', lessons: [
  { t: 'Follow the screenshot', course: 'shot-1', acts: ['mine', 'spread', 'grow'] },
  { t: 'A letter is a number', course: 'shot-2', acts: ['wheel', 'crack', 'shape', 'keyword', 'kindi'] },
  { t: 'Teach Python the code', course: 'shot-3', acts: ['places', 'robot'] },
  { t: 'In pieces', course: 'shot-4', acts: ['packets', 'route', 'lossy', 'six', 'size'] },
  { t: 'The relay that peeks', course: 'shot-5', acts: ['sees', 'relay', 'seal'] },
  { t: 'Would Grandma use it?', course: 'shot-6', acts: ['push', 'call', 'defend'] },
] });
