// Unit 1: The beat machine. The numbers, rhythms and pictures are new, so they do not give away the answers in the books.
'use strict';

// ================================================================ lesson 1
act('fits', {
  t: 'How many rhythms fit?', dots: 2, book: '“Leave nothing to guess”', ab: '“Which rows fit?”',
  p: 'There are 256 different rhythms of eight beats. I have one of them in mind. Turn on the sentences that you would send to a friend, until only one rhythm fits. Use as few sentences as you can.',
  build(work, api) {
    const all = range(256).map((i) => i.toString(2).padStart(8, '0'));
    const area = h('div'); work.append(area);
    function fresh() {
      const x = until(() => {
        const r = pick(all.filter((b) => { const n = differ(b, '00000000'); return n >= 3 && n <= 5; })), n = differ(r, '00000000');
        const beside = r.includes('11'), same = r.slice(0, 4) === r.slice(4), [i, j] = shuffle(range(6, 1)).slice(0, 2), head = differ(r.slice(0, 4), '0000');
        const cards = shuffle([
          [`There are ${n} strikes.`, (b) => differ(b, '00000000') === n],
          [`The first strike is on beat ${r.indexOf('1') + 1}.`, (b) => b.indexOf('1') === r.indexOf('1')],
          [`The last strike is on beat ${r.lastIndexOf('1') + 1}.`, (b) => b.lastIndexOf('1') === r.lastIndexOf('1')],
          [beside ? 'Somewhere, two strikes are next to each other.' : 'No two strikes are next to each other.', (b) => b.includes('11') === beside],
          [`Beats 1 to 4 and beats 5 to 8 are ${same ? 'the same' : 'not the same'}.`, (b) => (b.slice(0, 4) === b.slice(4)) === same],
          [`Beat ${i + 1} is a ${r[i] === '1' ? 'strike' : 'rest'}.`, (b) => b[i] === r[i]],
          [`Beat ${j + 1} is a ${r[j] === '1' ? 'strike' : 'rest'}.`, (b) => b[j] === r[j]],
          [`In beats 1 to 4, ${head === 1 ? 'there is 1 strike' : `there are ${head} strikes`}.`, (b) => differ(b.slice(0, 4), '0000') === head],
          ['Leave a little gap somewhere.', () => true],
        ]);
        let best = 99;
        for (let m = 0; m < 512; m++) { const on = cards.filter((_, k) => m >> k & 1); if (on.length < best && all.filter((b) => on.every((c) => c[1](b))).length === 1) best = on.length; }
        return { r, cards, best };
      }, (y) => y.best >= 3 && y.best <= 5);
      const on = new Set(), count = h('span.big'), left = h('div'), list = h('div.cards');
      const update = () => {
        const fit = all.filter((b) => [...on].every((k) => x.cards[k][1](b)));
        count.textContent = fit.length;
        left.replaceChildren(h('p', {}, count, fit.length === 1 ? ' rhythm fits.' : ' rhythms fit.'), h('p', {}, fit.length === 1 ? 'This is the one:' : 'Two friends could read your message and play these:'),
          ...(fit.length === 1 ? fit : [fit[0], fit.at(-1)]).map((b) => { const e = beats(b); return h('div.labelled', {}, e, row(playButton('Play', () => [b], (i) => e.now(i)))); }));
        if (fit.length === 1) api.win(on.size === x.best ? `Only one is left, and you needed ${on.size} sentences. Nobody can do it with fewer.` : `Only one is left. You used ${on.size} sentences, and it can be done with ${x.best}. Turn off a sentence that does not help.`);
        else if ([...on].some((k) => x.cards[k][0].startsWith('Leave')) && on.size < 9) api.say('“A little gap somewhere” ruled out nothing. It does not say where, and it does not say how long.');
        else api.say('');
      };
      list.append(...x.cards.map(([t], k) => { const b = btn(t, () => { on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); update(); }); b.setAttribute('aria-pressed', 'false'); return b; }));
      area.replaceChildren(h('div.two', {}, h('div', {}, h('p.lab', {}, 'Your message'), list), left), row(btn('A new rhythm', fresh))); update();
    }
    fresh();
  },
});

act('robot', {
  t: 'The delivery robot', dots: 2, book: '“Do it”: describe a picture', ab: '“The delivery robot”',
  p: 'The robot does exactly what your steps say. It cannot see, and it cannot guess. Bring it to the parcel.',
  build(work, api) {
    const N = 6, DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]], names = { F: 'Forward 1', L: 'Turn left', R: 'Turn right' };
    const area = h('div'); let mode = 'write', map, prog = [], sel = -1, timer = 0;
    const move = (s, c) => (c === 'F' ? { x: s.x + DIR[s.d][0], y: s.y + DIR[s.d][1], d: s.d } : { ...s, d: (s.d + (c === 'R' ? 1 : 3)) % 4 });
    const bad = (s) => s.x < 0 || s.y < 0 || s.x >= N || s.y >= N || map.walls.has(`${s.x},${s.y}`);
    function shortest() {
      const key = (s) => `${s.x},${s.y},${s.d}`, seen = new Set([key(map.start)]); let q = [[map.start, '']];
      while (q.length) { const next = []; for (const [s, way] of q) { if (s.x === map.goal.x && s.y === map.goal.y) return way; for (const c of 'FLR') { const t = move(s, c); if (bad(t) || seen.has(key(t))) continue; seen.add(key(t)); next.push([t, way + c]); } } q = next; }
      return null;
    }
    const walk = (p) => { let s = map.start; const at = [s]; for (const c of p) { s = move(s, c); at.push(s); if (bad(s)) break; } return at; };
    const arrives = (p) => { const at = walk(p), s = at.at(-1); return !bad(s) && s.x === map.goal.x && s.y === map.goal.y; };
    function fresh() {
      until(() => {
        const spots = shuffle(range(N * N).map((i) => ({ x: i % N, y: Math.floor(i / N) })));
        map = { start: { ...spots[0], d: int(0, 3) }, goal: spots[1], walls: new Set(spots.slice(2, 10).map((s) => `${s.x},${s.y}`)) };
        return map.way = shortest();
      }, (w) => w && w.length >= 7 && w.length <= 12 && /[LR].+[LR]/.test(w));
      prog = [];
      if (mode === 'mend') {
        const turns = [...map.way].map((c, i) => (c === 'F' ? -1 : i)).filter((i) => i >= 0), i = pick(turns);
        prog = [...map.way]; prog[i] = prog[i] === 'L' ? 'R' : 'L';
        if (arrives(prog)) return fresh();
      }
      sel = -1; api.say(''); draw();
    }
    const C = 60;
    const robot = (s) => g('g', { transform: `translate(${s.x * C + C / 2} ${(N - 1 - s.y) * C + C / 2}) rotate(${s.d * 90})` }, g('rect', { x: -19, y: -19, width: 38, height: 38, rx: 10, fill: '#0B7A75', stroke: '#1B2A4B', 'stroke-width': 2 }), g('path', { d: 'M0 -15 L10 -2 L-10 -2Z', fill: '#FFC93C' }), g('circle', { cx: -8, cy: 8, r: 3.5, fill: '#fff' }), g('circle', { cx: 8, cy: 8, r: 3.5, fill: '#fff' }));
    function floor(at) {
      return svg(N * C + 4, N * C + 4, { class: 'fig', style: 'max-width:400px', 'aria-label': `A floor of ${N} by ${N} squares. The robot is ${at.x + 1} from the left and ${at.y + 1} from the bottom, facing ${['up', 'right', 'down', 'left'][at.d]}. The parcel is ${map.goal.x + 1} from the left and ${map.goal.y + 1} from the bottom.`, viewBox: `-2 -2 ${N * C + 4} ${N * C + 4}` },
        range(N * N).map((i) => { const x = i % N, y = Math.floor(i / N), w = map.walls.has(`${x},${y}`); return g('rect', { x: x * C, y: (N - 1 - y) * C, width: C, height: C, fill: w ? '#C9D3DC' : '#fff', stroke: '#8A97A6' }); }),
        [...map.walls].map((w) => { const [x, y] = w.split(',').map(Number), X = x * C, Y = (N - 1 - y) * C; return g('path', { d: `M${X + 12} ${Y + 22}h36v10h-36zM${X + 16} ${Y + 32}v14M${X + 44} ${Y + 32}v14`, fill: '#A8672A', stroke: '#6E431A', 'stroke-width': 3 }); }),
        g('g', { transform: `translate(${map.goal.x * C + 14} ${(N - 1 - map.goal.y) * C + 16})` }, g('rect', { width: 32, height: 28, rx: 3, fill: '#E4572E', stroke: '#1B2A4B', 'stroke-width': 2 }), g('path', { d: 'M16 0V28M0 14H32', stroke: '#fff', 'stroke-width': 3 })), robot(at));
    }
    function draw(at = map.start, now = -1, crash = false) {
      const chips = prog.map((c, i) => { const b = btn(`${i + 1}. ${names[c]}`, () => { sel = sel === i ? -1 : i; draw(); }); b.setAttribute('aria-pressed', sel === i); if (i === now) b.style.outline = `4px solid ${crash ? '#C2182F' : '#FFC93C'}`; return b; });
      const add = (c) => () => { stop(); if (prog.length >= 30) return api.no('Thirty steps are enough. Look for a shorter way.'); if (sel >= 0) { prog.splice(++sel, 0, c); } else prog.push(c); draw(); };
      area.replaceChildren(h('div.side', {}, h('div', { style: 'width:min(400px,100%)' }, floor(at)), h('div', {},
        h('p.lab', {}, 'Your steps'), prog.length ? h('div.cards', {}, chips) : h('p', {}, 'No steps yet. Press a button below to add one.'),
        row(...'FLR'.split('').map((c) => btn(`+ ${names[c]}`, add(c)))),
        sel >= 0 ? h('div', {}, h('p', {}, `Step ${sel + 1} is chosen. A new step goes after it.`), row(btn('Remove this step', () => { prog.splice(sel, 1); sel = -1; draw(); }), prog[sel] !== 'F' ? btn('Turn the other way', () => { prog[sel] = prog[sel] === 'L' ? 'R' : 'L'; draw(); }) : null)) : prog.length ? h('p', {}, 'To change a step, press it.') : null,
        row(btn('Run', run, '.main'), btn('Clear', () => { stop(); prog = []; sel = -1; draw(); })))),
      row(btn('A new floor', () => { stop(); mode = 'write'; fresh(); }), btn('A program to mend', () => { stop(); mode = 'mend'; fresh(); api.say('One turn in this program is wrong. Run it, find the first step that goes wrong, and change only that step.'); })));
    }
    const stop = () => { clearInterval(timer); timer = 0; stops.delete(stop); };
    function run() {
      if (!prog.length) return api.no('Add a step first.');
      stopAll(); stops.add(stop); sel = -1; api.say(''); const at = walk(prog); let i = 0;
      timer = setInterval(() => {
        i++;
        if (i < at.length && bad(at[i])) { stop(); draw(at[i - 1], i - 1, true); return api.no(`At step ${i}, the robot hits something and stops. It did what step ${i} said. Is step ${i} wrong, or an earlier one?`); }
        draw(at[Math.min(i, at.length - 1)], i - 1);
        if (i >= prog.length) {
          stop(); const s = at.at(-1);
          if (s.x !== map.goal.x || s.y !== map.goal.y) return api.no('The robot has finished your steps, and it is not at the parcel. Find the first step where it leaves the way that you had in mind.');
          api.win(`It arrived in ${some(prog.length, 'step')}. ${prog.length <= map.way.length ? 'No program can do it in fewer.' : `The shortest program has ${map.way.length}. Can you find it?`}`);
        }
      }, 380);
    }
    work.append(area); fresh();
  },
});

act('tear', {
  t: 'Fold and tear', dots: 2, book: '“Do it”: describe a picture', ab: '“Fold and tear”',
  p: ['“Fold the paper in half. Fold it in half again. Tear off a corner. Open it.” Four friends can follow these words and get four different papers. Make them all here.', 'The words below are exact, so you always get the same paper. Try it with real paper too.'],
  build(work, api) {
    // A point of the sheet lands on fold(point). The torn places are all the points that land on the corner.
    const ways = [['down', 'top edge down to the bottom edge'], ['over', 'left edge over to the right edge']];
    const holes = (a, b, c) => {
      let w = [0, 1], ht = [0, 1]; const folds = [];
      for (const f of [a, b]) if (f === 'down') { const m = (ht[0] + ht[1]) / 2; folds.push(['y', m]); ht = [m, ht[1]]; } else { const m = (w[0] + w[1]) / 2; folds.push(['x', m]); w = [m, w[1]]; }
      let pts = [{ x: c.includes('left') ? w[0] : w[1], y: c.includes('top') ? ht[0] : ht[1] }];
      for (const [k, m] of folds.reverse()) pts = pts.flatMap((p) => [p, { ...p, [k]: 2 * m - p[k] }]);
      return { pts: [...new Map(pts.map((p) => [`${p.x},${p.y}`, p])).values()], w, ht };
    };
    const keyOf = (pts) => pts.map((p) => `${p.x},${p.y}`).sort().join(' '), corners = ['top left', 'top right', 'bottom left', 'bottom right'];
    const every = new Set(ways.flatMap(([a]) => ways.flatMap(([b]) => corners.map((c) => keyOf(holes(a, b, c).pts))))), found = new Map();
    const W = 150, H = 200, paper = (pts, small, box) => svg(W + 6, H + 6, { viewBox: `-3 -3 ${W + 6} ${H + 6}`, style: `width:${small ? 64 : 190}px`, 'aria-label': pts ? `The open sheet, torn at ${some(pts.length, 'place')}` : 'The folded paper' },
      box ? [g('rect', { width: W, height: H, fill: 'none', stroke: '#8A97A6', 'stroke-dasharray': '5 5' }), g('rect', { x: box.w[0] * W, y: box.ht[0] * H, width: (box.w[1] - box.w[0]) * W, height: (box.ht[1] - box.ht[0]) * H, fill: '#FFC93C', stroke: '#1B2A4B', 'stroke-width': 2 })] : [
        g('rect', { width: W, height: H, fill: '#FFF3CC', stroke: '#1B2A4B', 'stroke-width': 2 }), pts.map((p) => g('circle', { cx: p.x * W, cy: p.y * H, r: 15, fill: '#fff', stroke: '#1B2A4B', 'stroke-width': 2 })),
        g('path', { d: `M-3 -3H${W + 3}V${H + 3}H-3ZM-1 -1V${H + 1}H${W + 1}V-1Z`, fill: '#fff', 'fill-rule': 'evenodd' })]);
    let a = 'down', b = 'over', c = 'top left';
    const view = h('div.fields'), shelf = h('div.cards'), first = choose('First, fold the', ways, a, (v) => { a = v; show(); }), second = choose('Then fold the', ways, b, (v) => { b = v; show(); }), third = choose('Tear off this corner of the folded paper', corners, c, (v) => { c = v; show(); });
    const show = () => { const x = holes(a, b, c); view.replaceChildren(h('div', {}, h('p.lab', {}, 'Folded'), paper(null, false, x))); };
    const open = () => {
      const x = holes(a, b, c), k = keyOf(x.pts), isNew = !found.has(k); found.set(k, x.pts); show(); view.append(h('div', {}, h('p.lab', {}, 'Opened'), paper(x.pts)));
      shelf.replaceChildren(...[...found.values()].map((p) => paper(p, true)));
      const text = `${isNew ? 'This one is new.' : 'You have made this one before.'} You have ${found.size} of the ${every.size} different papers.`;
      found.size === every.size ? api.win(`${text} The four sentences at the top fit all of them. That is why they are not good steps.`) : api.say(text);
    };
    work.append(h('div.two', {}, h('div', {}, first, second, third, row(btn('Tear it and open it', open, '.main'))), view), h('p.lab', {}, 'Your papers'), shelf, h('p', {}, 'Can you get one hole in the middle and nothing else? Which steps would you write for a friend?')); show();
  },
});

// ================================================================ lesson 2
const PARTS = [['horns', 'no horns'], ['stripes', 'no stripes'], ['big ears', 'no ears'], ['one eye', 'two eyes']];
function creature(bits) {
  const [horn, stripe, ear, one] = [...bits].map((b) => b === '1');
  return svg(100, 100, { 'aria-label': `A creature with ${listOf([...bits].map((b, i) => PARTS[i][b === '1' ? 0 : 1]))}` },
    ear && [g('circle', { cx: 15, cy: 50, r: 12, fill: '#7FC8C2', stroke: '#1B2A4B', 'stroke-width': 3 }), g('circle', { cx: 85, cy: 50, r: 12, fill: '#7FC8C2', stroke: '#1B2A4B', 'stroke-width': 3 })],
    horn && g('path', { d: 'M28 32L22 6L44 24ZM72 32L78 6L56 24Z', fill: '#FFC93C', stroke: '#1B2A4B', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
    g('rect', { x: 18, y: 22, width: 64, height: 68, rx: 28, fill: '#7FC8C2', stroke: '#1B2A4B', 'stroke-width': 3 }),
    stripe && g('path', { d: 'M22 73H78M27 82H73', stroke: '#C9431F', 'stroke-width': 5 }),
    one ? [g('circle', { cx: 50, cy: 44, r: 12, fill: '#fff', stroke: '#1B2A4B', 'stroke-width': 3 }), g('circle', { cx: 50, cy: 44, r: 5, fill: '#1B2A4B' })] : [37, 63].map((x) => [g('circle', { cx: x, cy: 44, r: 8, fill: '#fff', stroke: '#1B2A4B', 'stroke-width': 3 }), g('circle', { cx: x, cy: 44, r: 3.5, fill: '#1B2A4B' })]),
    g('path', { d: 'M40 62Q50 69 60 62', fill: 'none', stroke: '#1B2A4B', 'stroke-width': 3, 'stroke-linecap': 'round' }));
}
act('creature', {
  t: 'Dress a creature in four bits', dots: 1, book: '“Do it”: four messages with two pencils', ab: '“Faces in four bits” and “Drinks in three bits”',
  p: 'Read the code table first. It changes every time, because a code is only an agreement.',
  build(work, api) {
    const area = h('div'); work.append(area); let turn = 0;
    function fresh() {
      const slots = shuffle(range(4)).map((k) => [k, pick(['1', '0'])]); // which part each bit is about, and which value means "has it"
      const bits = range(4).map(() => pick(['0', '1'])).join(''), look = Array(4).fill('0'); slots.forEach(([k, yes], i) => { look[k] = bits[i] === yes ? '1' : '0'; });
      const target = look.join(''), words = (k, on) => PARTS[k][on ? 0 : 1], read = turn++ % 2 === 0;
      const code = table(['Bit', 'If it is 1', 'If it is 0'], slots.map(([k, yes], i) => [['1st', '2nd', '3rd', '4th'][i], words(k, yes === '1'), words(k, yes === '0')]));
      let mine = read ? '0000' : '', view = h('div', { style: 'width:170px' });
      const check = () => {
        if (read) {
          if (mine === target) return api.win('That is the one. With another code table, the same four bits would give another creature.');
          const i = slots.findIndex(([k]) => mine[k] !== target[k]); return api.no(`Look at the ${['1st', '2nd', '3rd', '4th'][i]} bit. It is ${bits[i]}. What does the table say about it?`);
        }
        const v = input.value.replace(/\s/g, ''); if (!/^[01]{4}$/.test(v)) return api.no('Type four digits. Use only 1 and 0.');
        const i = differ(v, bits) ? [...v].findIndex((b, k) => b !== bits[k]) : -1;
        i < 0 ? api.win('Right. Somebody who has the same table can now draw your creature.') : api.no(`Look at the ${['1st', '2nd', '3rd', '4th'][i]} bit. Which row of the table is it, and what do you see on the creature?`);
      };
      const input = h('input', { type: 'text', inputMode: 'numeric', size: 7, maxLength: 7, 'aria-label': 'Four bits', autocomplete: 'off' });
      const draw = () => view.replaceChildren(creature(read ? mine : target));
      area.replaceChildren(h('div.two', {}, h('div', {}, code), h('div', {},
        read ? h('p', {}, 'The message is ', h('span.code', {}, bits), '. Make the creature.') : h('p', {}, 'Write the four bits for this creature.'), h('div.fields', { style: 'align-items:center' }, view,
          read ? h('div', {}, PARTS.map((p, k) => choose(p[0][0].toUpperCase() + p[0].slice(1), [['1', p[0]], ['0', p[1]]], '0', (v) => { mine = mine.slice(0, k) + v + mine.slice(k + 1); draw(); }))) : input))), row(btn('Check', check, '.main'), btn('Next', () => { api.say(''); fresh(); }))); draw();
    }
    fresh();
  },
});

act('guess', {
  t: 'Guess the creature', dots: 2, book: '“How much can a few bits say?”', ab: 'The game “Guess the face”',
  p: 'I have chosen one of these 16 creatures. Ask questions that can be answered with yes or no. A creature that is ruled out turns pale. How few questions do you need?',
  build(work, api) {
    const all = shuffle(range(16).map((i) => i.toString(2).padStart(4, '0'))), area = h('div'); work.append(area);
    let secret, left, asked;
    const ask = (text, test) => {
      if (left.length === 1) return; const yes = test(secret), before = left.length; asked++; left = left.filter((b) => test(b) === yes); draw();
      const tail = `${yes ? 'Yes' : 'No'}. ${before === left.length ? 'You knew that already.' : `${before} were possible, and now ${left.length}.`} Questions: ${asked}.`;
      if (left.length > 1) return api.say(`${text} ${tail}`);
      api.win(`${text} ${tail} ${asked < 4 ? 'That was partly luck.' : asked === 4 ? 'Four good questions are always enough, because each one cuts the number in half: 16, 8, 4, 2, 1.' : 'It can always be done with four. Which question would cut 16 in half?'}`);
    };
    function draw() {
      area.replaceChildren(h('div.creatures', {}, all.map((b, i) => h(`button${left.includes(b) ? '' : '.out'}`, { type: 'button', disabled: !left.includes(b), 'aria-label': `Is it creature ${i + 1}? ${creature(b).getAttribute('aria-label')}`, onclick: () => ask(`Is it creature ${i + 1}?`, (x) => x === b) }, creature(b), String(i + 1)))),
        row(...PARTS.map((p, k) => btn(k === 3 ? 'Has it got only one eye?' : `Has it got ${p[0]}?`, () => ask(k === 3 ? 'Only one eye?' : `${p[0][0].toUpperCase() + p[0].slice(1)}?`, (x) => x[k] === '1')))),
        h('p', {}, 'You can also press a creature to ask, “Is it this one?”'), row(btn('A new secret', fresh), btn('Swap: you choose, I ask', swap)));
    }
    function fresh() { secret = pick(all); left = [...all]; asked = 0; api.say(''); draw(); }
    function swap() {
      api.say(''); let bits = '';
      const next = () => {
        if (bits.length === 4) { area.replaceChildren(h('p', {}, 'It is this one:'), h('div', { style: 'width:150px' }, creature(bits)), h('p', {}, 'Your four answers were ', h('span.code', {}, bits), ', if 1 is yes and 0 is no. One bit is the answer to one question.'), row(btn('Play again', swap), btn('I will guess', fresh))); return api.win('Four questions, every time.'); }
        area.replaceChildren(h('div.creatures', {}, all.map((b, i) => h('div', { style: 'text-align:center;font-size:14px' }, creature(b), i + 1))), h('p', {}, 'Choose one, and keep it secret. ', h('b', {}, `Question ${bits.length + 1}: ${bits.length === 3 ? 'has it got only one eye?' : `has it got ${PARTS[bits.length][0]}?`}`)), row(btn('Yes', () => { bits += '1'; next(); }), btn('No', () => { bits += '0'; next(); })));
      };
      next();
    }
    fresh();
  },
});

act('square', {
  t: 'Find the damaged bit', dots: 3, ab: '“Which message was damaged?”',
  p: ['A message of 16 bits is written as a square. The sender adds a check bit at the end of each row and under each column, so that every row and every column has an even number of 1s.', 'One bit changed on the way. Find it, and press it.'],
  build(work, api) {
    const area = h('div'); work.append(area); let flips = 1;
    function fresh() {
      const N = 5, a = range(4).map(() => range(4).map(() => int(0, 1))); a.forEach((r) => r.push(sum(r) % 2)); a.push(range(5).map((c) => sum(a.map((r) => r[c])) % 2));
      const sent = a.flat().join(''), hit = shuffle(range(N * N)).slice(0, flips), got = [...sent].map((b, i) => (hit.includes(i) ? (b === '1' ? '0' : '1') : b));
      const cells = got.map((b, i) => { const e = btn(b, () => press(i)); e.setAttribute('aria-label', `Row ${Math.floor(i / N) + 1}, column ${i % N + 1}: ${b}`); e.style.cssText = `padding:0;min-height:0;aspect-ratio:1;font-size:19px;background:${i % N === 4 || i >= 20 ? '#E4F3F1' : '#fff'}`; return e; });
      const odd = (list) => list.filter((i) => got[i] === '1').length % 2;
      function press(i) {
        if (flips === 1) return i === hit[0] ? (cells[i].style.background = '#FFC93C', api.win('Found it. Only one row and only one column are odd, and they cross at the damaged bit. Now you can mend it, because a wrong bit has only one other value.'))
          : api.no(`Row ${Math.floor(i / N) + 1} has an ${odd(range(N).map((k) => Math.floor(i / N) * N + k)) ? 'odd' : 'even'} number of 1s, and column ${i % N + 1} has an ${odd(range(N).map((k) => k * N + i % N)) ? 'odd' : 'even'} number. Look for the row that is odd.`);
        cells[i].style.background = hit.includes(i) ? '#FFC93C' : '#FDECEE'; if (hit.includes(i)) press.found.add(i);
        press.found.size === 2 ? api.win('Those are the two. But the odd rows and columns fit more than one pair, so you could not be sure. This check can mend one wrong bit, and it can only notice two.') : api.say(hit.includes(i) ? 'That is one of them.' : 'This bit is fine.');
      }
      press.found = new Set();
      area.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(5,minmax(0,58px));gap:6px' }, cells), h('p', {}, 'The green squares are the check bits.'), row(btn('A new message', () => { flips = 1; api.say(''); fresh(); }), btn('What if two bits change?', () => { flips = 2; fresh(); api.say('Two bits are wrong now. Which ones? Can you be sure?'); })));
    }
    fresh();
  },
});

act('enough', {
  t: 'How many bits are enough?', dots: 2, book: '“How much can a few bits say?” and puzzle 6', ab: '“How many bits are enough?”',
  p: 'Everything in a set needs its own pattern of bits, and all the patterns are equally long.',
  build(work, api) {
    const sets = [['A clinic has', 'patients waiting', 9, 60], ['A library has', 'shelves', 33, 200], ['A bubble tea shop sells', 'flavours', 9, 31], ['A town has', 'bus stops', 65, 500], ['A game has', 'different cards', 20, 120], ['A choir has', 'singers', 17, 70]];
    numbers(work, api, () => {
      const [a, b, lo, hi] = pick(sets), n = until(() => int(lo, hi), (x) => ![26, 40, 12, 7, 5, 10].includes(x)), need = Math.ceil(Math.log2(n));
      return { q: [h('p', {}, `${a} `, h('b', {}, `${n} ${b}`), '. How many bits does each one need?'), h('p', {}, 'Each new bit doubles the number of patterns: 1 bit makes 2, 2 bits make 4, 3 bits make 8, and so on.')], ask: [['Bits:', need], ['Patterns that are left over:', 2 ** need - n]],
        hint: ([v]) => (v === need ? `The bits are right. ${v} bits make ${2 ** need} patterns, and ${n} of them are used.` : v < need ? `${v} bits make only ${2 ** Math.max(0, v)} patterns. That is not enough for ${n}.` : v > 20 ? 'That is far too many. Each new bit doubles the number, so it grows quickly.' : `${v} bits are enough, but you can do it with fewer. How many patterns do ${v - 1} bits make?`),
        why: `Yes. ${need - 1} bits make ${2 ** (need - 1)} patterns, which is too few for ${n}. ${need} bits make ${2 ** need}.` };
    });
  },
});

// ================================================================ lesson 3
function randomProgram(level) {
  const one = () => pick([D, D, Z]), some2 = (n) => range(n).map(one);
  return until(() => (level === 1 ? [loop(int(2, 4), ...some2(int(2, 4)))] : level === 2 ? [...some2(int(1, 2)), loop(int(2, 3), ...some2(int(2, 3))), ...some2(int(0, 2))] : [...some2(int(0, 1)), loop(2, ...shuffle([loop(2, ...some2(int(1, 1))), ...some2(int(1, 2))])), ...some2(int(0, 1))]),
    (p) => { const b = bitsOf(p), n = differ(b, '00000000'); return b.length === 8 && n >= 2 && n <= 6 && !['10111001', '10010010', '10011001'].includes(b); });
}
act('finger', {
  t: 'Put your finger on the block', dots: 2, book: '“Try it” and puzzles 3, 5 and 8', ab: '“Fill in the boxes” and “Follow the finger”',
  p: 'Fill in the boxes that the program strikes. Then run it, and watch which block is playing. There is no end to these, so stop when they feel easy.',
  build(work, api) {
    let level = 1, p; const area = h('div'); work.append(choose('Program', [[1, 'one loop'], [2, 'blocks around a loop'], [3, 'a loop in a loop']], 1, (v) => { level = v; fresh(); }), area);
    function fresh() {
      stopAll(); api.say(''); p = randomProgram(level); const e = program(p), mine = beats('00000000', { edit: true, label: 'Your prediction' }), run = order(p), real = bitsOf(p), out = h('div');
      const check = () => {
        const i = [...real].findIndex((b, k) => b !== mine.bits[k]);
        if (i < 0) { mine.wrong([]); return api.win(`Right. ${blocksIn(p)} blocks play ${real.length} beats, with ${some(differ(real, '00000000'), 'strike')}.`); }
        mine.wrong([i]); api.no(`${i === 0 ? 'Look at beat 1.' : `Beat${i > 1 ? `s 1 to ${i} are` : ' 1 is'} right. Look at beat ${i + 1}.`} Move your finger through the program, and count one beat for each block. Which block plays beat ${i + 1}?`);
      };
      area.replaceChildren(h('div.two', {}, e, h('div', {}, h('p.lab', {}, 'My prediction'), mine, row(btn('Check', check, '.main'), playButton('Run the program', () => [real], (i) => { e.now(i >= 0 ? run[i] : null); mine.now(i); if (i >= 0) out.replaceChildren(h('p.lab', {}, 'What it plays'), beats(real.slice(0, i + 1).padEnd(8, '0'), { colour: 1 })); }, { bpm: 90 }), btn('A new program', fresh)), out)));
    }
    fresh();
  },
});

act('exact', {
  t: 'Exactly so many beats', dots: 2, book: 'Puzzle 8', ab: '“Exactly eight beats” and “Change one number”',
  p: 'Build a program that plays the right number of beats and strikes. The blocks do not tell you the total, so work it out before you run it.',
  build(work, api) {
    const area = h('div'); work.append(area); let goal;
    function fresh() {
      stopAll(); api.say('');
      goal = until(() => { const p = [loop(int(3, 6), ...shuffle([D, Z, pick([D, Z])]).slice(0, int(2, 3))), ...range(int(1, 2)).map(() => pick([D, Z]))]; const b = bitsOf(p); return { n: b.length, s: differ(b, '0'.repeat(b.length)), k: blocksIn(p) }; }, (x) => x.n >= 9 && x.n <= 20 && x.s >= 3 && x.s < x.n);
      const b = builder(() => api.say('')), out = h('div');
      const run = () => {
        const bits = bitsOf(b.prog), way = order(b.prog), k = blocksIn(b.prog), s = differ(bits, '0'.repeat(bits.length)); if (!bits.length) return api.no('Add some blocks first.');
        if (bits.length > 64) return api.no(`This plays ${bits.length} beats. That is far more than ${goal.n}.`);
        const e = beats(bits, { small: true }); out.replaceChildren(h('p.lab', {}, 'What it plays'), e);
        play([bits], (i) => { b.now(i >= 0 ? way[i] : null); e.now(i); });
        if (bits.length === goal.n && s === goal.s) api.win(`${bits.length} beats and ${s} strikes. You used ${k} blocks. ${k <= goal.k ? 'That is short.' : `It can be done with ${goal.k}, if a loop does more of the work.`}`);
        else api.no(`It plays ${some(bits.length, 'beat')} and ${some(s, 'strike')}. You want ${goal.n} beats and ${goal.s} strikes.${bits.length !== goal.n ? ' One more turn of a loop adds all the beats inside it.' : ' The number of beats is right.'}`);
      };
      area.replaceChildren(h('p', {}, h('span.big', {}, goal.n), ' beats, with ', h('span.big', {}, goal.s), ' strikes'), h('div.two', {}, b, h('div', {}, row(btn('Run', run, '.main'), btn('Clear', () => { stopAll(); b.clear(); }), btn('A new goal', fresh)), out)));
    }
    fresh();
  },
});

act('long', {
  t: 'Too long to draw', dots: 3, ab: '“Too long to draw”',
  p: 'This program plays too many beats to draw. Work out one turn of the loop first. Then multiply.',
  build(work, api) {
    numbers(work, api, () => {
      const inner = loop(int(3, 9), pick([D, Z])), body = shuffle([inner, D, ...(int(0, 1) ? [Z] : [])]), p = [...(int(0, 1) ? [D] : []), loop(int(5, 12), ...body), ...(int(0, 1) ? [Z] : [])];
      const b = bitsOf(p), one = bitsOf(body), s = differ(b, '0'.repeat(b.length)), s1 = differ(one, '0'.repeat(one.length)), big = p.find((x) => Array.isArray(x));
      return { q: program(p), ask: [['Beats:', b.length], ['Strikes:', s]],
        hint: ([n, m]) => (n === blocksIn(p) ? 'You counted the blocks that you can see. Count what happens.' : n === b.length ? 'The beats are right. Now count only the drums.' : m === s ? 'The strikes are right. Now count the rests too.' : `One turn of the big loop plays ${one.length} beats. How many turns are there? Is there anything above or below the loop?`),
        why: `One turn of the big loop has ${some(s1, 'strike')} in ${one.length} beats, and there are ${big[1]} turns.${p.length > 1 ? ' Then add the blocks outside the loop.' : ''} That makes ${b.length} beats and ${s} strikes.` };
    });
  },
});

// ================================================================ lesson 4
act('short', {
  t: 'Say it once', dots: 2, book: '“Try it”: draw rings', ab: '“Find the rings”, “Nearly right” and “Few blocks, or easy to read?”',
  p: 'Play this rhythm with as few blocks as you can. Look for the part that repeats. Something may be left over at the beginning or at the end.',
  build(work, api) {
    const area = h('div'); work.append(area);
    // the fewest blocks that can play each piece of the rhythm, counting "repeat" as one block
    function fewest(s) {
      const memo = new Map();
      const f = (t) => {
        if (t.length < 2) return t.length; if (memo.has(t)) return memo.get(t); memo.set(t, 99); let best = t.length;
        for (let i = 1; i < t.length; i++) best = Math.min(best, f(t.slice(0, i)) + f(t.slice(i)));
        for (let k = 1; k <= t.length / 2; k++) if (t.length % k === 0 && t.length / k <= 12 && t.slice(0, k).repeat(t.length / k) === t) best = Math.min(best, 1 + f(t.slice(0, k)));
        memo.set(t, best); return best;
      };
      return f(s);
    }
    function fresh() {
      stopAll(); api.say('');
      const goal = until(() => bitsOf([...range(int(0, 1)).map(() => pick([D, Z])), loop(int(3, 5), ...range(int(2, 4)).map(() => pick([D, D, Z]))), ...range(int(0, 2)).map(() => pick([D, Z]))]), (b) => b.length >= 9 && b.length <= 18 && /0/.test(b) && /11|00/.test(b) && fewest(b) >= 4 && fewest(b) <= 7), best = fewest(goal);
      const show = beats(goal, { colour: 1 }), mine = h('div'), b = builder(() => { api.say(''); const bits = bitsOf(b.prog); mine.replaceChildren(h('p.lab', {}, `Yours: ${some(blocksIn(b.prog), 'block')}, ${some(bits.length, 'beat')}`), bits.length && bits.length <= 48 ? beats(bits, { small: true }) : ''); });
      const check = () => {
        const bits = bitsOf(b.prog), k = blocksIn(b.prog), i = [...goal].findIndex((x, j) => x !== bits[j]);
        if (!bits.length) return api.no('Add some blocks first.');
        if (bits === goal) return k === best ? api.win(`It plays the same, with ${k} blocks in place of ${goal.length}. It cannot be shorter. But is it easy to read? That matters too.`) : api.say(`It plays the same, with ${k} blocks. It can be done with ${best}. Is there still something that you wrote twice?`, 'good');
        api.no(i < 0 ? `The first ${goal.length} beats are right, but your program goes on for too long.` : bits.length <= i ? `Good so far, but your program stops after beat ${bits.length}.` : `The first difference is at beat ${i + 1}.`);
      };
      area.replaceChildren(h('p.lab', {}, `The rhythm: ${goal.length} beats`), show, row(playButton('Play the rhythm', () => [goal], (i) => show.now(i))), h('div.two', {}, b, h('div', {}, mine, row(btn('Check', check, '.main'), playButton('Play mine', () => [bitsOf(b.prog).slice(0, 64) || '0'], (i) => b.now(i >= 0 ? order(b.prog)[i] : null)), btn('Clear', () => b.clear()), btn('A new rhythm', fresh)))));
    }
    fresh();
  },
});

const ARROWS = { U: [0, -1, '↑', 'up'], D: [0, 1, '↓', 'down'], L: [-1, 0, '←', 'left'], R: [1, 0, '→', 'right'] };
act('draw', {
  t: 'Draw with a loop', dots: 2, ab: '“Draw with a loop” and “Design a border”',
  p: 'Each arrow moves the pencil one square. Choose the arrows and the number of turns, so that your line covers the grey one. Or press “Draw my own”.',
  build(work, api) {
    const W = 14, H = 9, S = 30; let goal, body = [], n = 3, start, free = false;
    const path = (b, k) => { const pts = [start]; for (let i = 0; i < k; i++) for (const c of b) { const [x, y] = pts.at(-1); pts.push([x + ARROWS[c][0], y + ARROWS[c][1]]); } return pts; };
    const inside = (pts) => pts.every(([x, y]) => x >= 0 && y >= 0 && x <= W && y <= H);
    const segs = (pts) => new Set(pts.slice(1).map((p, i) => [p, pts[i]].map(String).sort().join('-'))), same = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
    const fig = h('div'), prog = h('div'), turns = pickList('Turns', range(9, 2), 3, (v) => { n = +v; draw(); });
    const line = (pts, colour, width) => g('polyline', { points: pts.map(([x, y]) => `${x * S},${y * S}`).join(' '), fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    function draw() {
      const mine = path(body, n), ok = inside(mine);
      fig.replaceChildren(svg(W * S + 20, H * S + 20, { class: 'fig', viewBox: `-10 -10 ${W * S + 20} ${H * S + 20}`, 'aria-label': 'A grid with your line' }, range(W + 1).map((x) => g('path', { d: `M${x * S} 0V${H * S}`, stroke: '#D7DEE5' })), range(H + 1).map((y) => g('path', { d: `M0 ${y * S}H${W * S}`, stroke: '#D7DEE5' })),
        !free && line(path(goal.b, goal.n), '#B9C4CE', 13), line(mine, '#E4572E', 5), g('circle', { cx: start[0] * S, cy: start[1] * S, r: 7, fill: '#1B2A4B' })));
      prog.replaceChildren(h('p.lab', {}, `repeat ${n}:`), h('div.cards', {}, body.map((c, i) => { const b = btn(`${ARROWS[c][2]} ×`, () => { body.splice(i, 1); draw(); }); b.setAttribute('aria-label', `${ARROWS[c][3]}, remove`); return b; }), body.length ? null : 'No arrows yet.'));
      if (!body.length) return api.say('');
      if (!ok) return api.no('The line leaves the paper. Use fewer turns, or other arrows.');
      if (free) return api.say(`${some(body.length, 'arrow')} in the loop make ${body.length * n} moves.`);
      if (same(segs(mine), segs(path(goal.b, goal.n)))) api.win(`That is the line. You wrote ${some(body.length, 'arrow')}, and the pencil made ${body.length * n} moves.`); else api.say(`${some(body.length, 'arrow')} in the loop make ${body.length * n} moves.`);
    }
    function fresh() {
      free = false; body = [];
      until(() => { start = [int(1, W - 1), int(1, H - 1)]; goal = { n: int(3, 5), b: until(() => range(int(3, 5)).map(() => pick(Object.keys(ARROWS))), (b) => b.every((c, i) => ({ U: 'D', D: 'U', L: 'R', R: 'L' })[c] !== b[(i + 1) % b.length])).join('') }; const p = path(goal.b, goal.n); return inside(p) && new Set(goal.b).size > 1 && segs(p).size === p.length - 1; }, (x) => x);
      draw();
    }
    work.append(h('div.two', {}, fig, h('div', {}, prog, row(...Object.entries(ARROWS).map(([k, a]) => { const b = btn(`+ ${a[2]}`, () => { if (body.length < 8) { body.push(k); draw(); } }); b.setAttribute('aria-label', `Add ${a[3]}`); return b; })), turns)), row(btn('A new line', fresh), btn('Clear', () => { body = []; draw(); }), btn('Draw my own', () => { free = true; body = []; start = [2, 4]; draw(); })));
    fresh();
  },
});

act('tile', {
  t: 'Which tile comes much later?', dots: 2, ab: '“Tiles on the wall”',
  p: 'A row of tiles repeats. You can see only the beginning. Do not draw the rest: use the loop.',
  build(work, api) {
    const shapes = { circle: (c) => g('circle', { cx: 20, cy: 20, r: 16, fill: c }), triangle: (c) => g('path', { d: 'M20 4L37 36H3Z', fill: c }), square: (c) => g('rect', { x: 5, y: 5, width: 30, height: 30, fill: c }), diamond: (c) => g('path', { d: 'M20 2L36 20L20 38L4 20Z', fill: c }) }, colours = { circle: '#0B7A75', triangle: '#E4572E', square: '#FFC93C', diamond: '#5B4FC0' };
    const tile = (s) => svg(40, 40, { style: 'width:40px;stroke:#1B2A4B;stroke-width:2', 'aria-label': s }, shapes[s](colours[s]));
    const area = h('div'); work.append(area);
    function fresh() {
      const names = Object.keys(shapes), k = int(3, 5), part = until(() => range(k).map(() => pick(names)), (p) => new Set(p).size >= 2 && !range(k - 1, 1).some((d) => k % d === 0 && p.every((x, i) => x === p[i % d])) && p.some((x, i) => x === p[(i + 1) % k])), n = int(31, 99), seen = k * 2 + int(1, k - 1), r = n % k, right = part[(n - 1) % k];
      const show = range(seen).map((i) => part[i % k]);
      const answer = (s) => () => {
        if (s === right) return api.win(`Yes. ${k} tiles repeat. ${r ? `Tile ${n - r} ends a full turn, because ${k} goes into ${n - r}. Tile ${n} is number ${r} in the next turn` : `${k} goes into ${n}, so tile ${n} is the last one of a turn`}: a ${right}.`);
        api.no(`How many tiles are there before the pattern begins again? Find a number close to ${n} that is in that times table.`);
      };
      area.replaceChildren(h('div.cards', { style: 'gap:5px' }, show.map(tile), h('b', {}, '...')), h('p', {}, 'What is tile ', h('b', {}, n), '?'), row(...names.filter((x) => part.includes(x)).map((s) => h('button', { type: 'button', onclick: answer(s), style: 'display:flex;gap:8px;align-items:center' }, tile(s), s)), btn('Another row', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

// ================================================================ lesson 5
act('parts', {
  t: 'Two parts, one song', dots: 2, book: '“Try it” a, and puzzle 9', ab: '“What do you hear?”',
  p: 'You hear a strike when either part strikes.',
  build(work, api) {
    const or = (a, b) => [...a].map((x, i) => (x === '1' || b[i] === '1' ? '1' : '0')).join(''), rand = (n) => until(() => range(8).map(() => int(0, 1)).join(''), (b) => differ(b, '00000000') === n);
    const area = h('div'); work.append(area); let turn = 0;
    function fresh() {
      stopAll(); const kind = turn++ % 3, a = rand(int(3, 4)), b = until(() => rand(3), (x) => differ(x, a) >= 3 && or(a, x) !== '11111111' && or(a, x) !== a), both = or(a, b);
      const one = beats(a), two = beats(kind ? '00000000' : b, { edit: kind > 0, colour: 1, label: 'Part 2' }), tog = beats(kind ? both : '00000000', { edit: !kind, colour: 3, label: 'Together' });
      const free = differ(a, '00000000'), task = ['Fill in what the audience hears.', 'Write Part 2, so that exactly one of the two plays on every beat.', 'The audience heard the last row. Find a Part 2 that fits, with as few strikes as possible.'][kind];
      const rows = [labelled('Part 1', one), labelled('Part 2', two), kind === 1 ? null : labelled('Together', tog)];
      const check = () => {
        if (kind === 0) { const i = [...both].findIndex((x, k) => x !== tog.bits[k]); return i < 0 ? api.win('Right. When both parts strike on the same beat, you still hear one strike.') : api.no(`Look at beat ${i + 1}. Does either part strike there?`); }
        const p = two.bits;
        if (kind === 1) { const i = [...a].findIndex((x, k) => x === p[k]); return i < 0 ? api.win('No gap, and no crash. Every bit is the opposite of Part 1. You can only do this in one way.') : api.no(`On beat ${i + 1}, ${a[i] === '1' ? 'both parts play' : 'nobody plays'}.`); }
        if (or(a, p) !== both) { const i = [...both].findIndex((x, k) => x !== or(a, p)[k]); return api.no(`On beat ${i + 1}, the audience heard ${both[i] === '1' ? 'a strike, but nobody plays' : 'nothing, but your Part 2 plays'}.`); }
        const need = [...both].filter((x, i) => x === '1' && a[i] === '0').length, k = differ(p, '00000000');
        return k === need ? api.win(`Right, with ${some(k, 'strike')}. But you cannot be sure that this was the real Part 2. On the ${free} beats where Part 1 strikes, Part 2 could also have played. So ${2 ** free} different parts fit.`) : api.say(`It fits. Part 1 already plays on some of those beats, so you can take away ${some(k - need, 'strike')}.`, 'good');
      };
      area.replaceChildren(h('p', {}, h('b', {}, task)), ...rows.filter(Boolean), row(btn('Check', check, '.main'), playButton('Play both parts', () => [a, two.bits], (i) => { one.now(i); two.now(i); tog.now(i); }), btn('Next', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('lamps', {
  t: 'When do they flash together?', dots: 3, book: '“Try it” b and c, and puzzle 7', ab: '“They do not start together” and “Never together”',
  p: 'Two lamps flash again and again. When do they first flash in the same second? Some pairs never do.',
  build(work, api) {
    const area = h('div'); work.append(area); let level = 1;
    function fresh() {
      api.say(''); let a, b, s, t, first;
      until(() => { a = int(3, 9); b = int(a + 1, 15); s = level === 1 ? 0 : int(1, a); t = level === 1 ? 0 : int(1, b); const m = lcm(a, b); first = 0; for (let x = level === 1 ? 1 : 0; x <= 2 * m && !first; x++) if (x >= s && x >= t && (x - s) % a === 0 && (x - t) % b === 0) first = x; return { m, first }; }, (x) => x.m <= 60 && (level === 1 ? x.m > b || Math.random() < 0.1 : s !== t && (x.first ? x.first > b + 3 : Math.random() < 0.6)) && ![[6, 9], [4, 6], [8, 12], [4, 10], [4, 5], [6, 10], [3, 7], [5, 8], [6, 15], [9, 12]].some(([p, q]) => a === p && b === q));
      const m = lcm(a, b), f = gcd(a, b), end = Math.max(first || 0, m) + Math.min(a, b), list = (x, d) => range(4).map((i) => (x || (level === 1 ? 0 : x)) + i * d).join(', ');
      const input = h('input', { type: 'text', inputMode: 'numeric', size: 5, autocomplete: 'off', 'aria-label': 'Seconds' }), out = h('div');
      const show = () => { const X = (x) => 14 + x * 660 / end; out.replaceChildren(svg(690, 96, { class: 'fig', 'aria-label': `A line of ${end} seconds with every flash of both lamps` }, g('path', { d: 'M14 48H674', stroke: '#1B2A4B' }), range(Math.floor(end / 5) + 1).map((i) => g('text', { x: X(i * 5), y: 92, 'font-size': 12, 'text-anchor': 'middle', fill: '#5B6472' }, i * 5)), range(end + 1).filter((x) => x >= s && (x - s) % a === 0).map((x) => g('circle', { cx: X(x), cy: 28, r: 7, fill: '#2F6FD0', stroke: '#1B2A4B' })), range(end + 1).filter((x) => x >= t && (x - t) % b === 0).map((x) => g('rect', { x: X(x) - 7, y: 60, width: 14, height: 14, fill: '#E4572E', stroke: '#1B2A4B' })), first ? g('path', { d: `M${X(first)} 12V80`, stroke: '#1B2A4B', 'stroke-width': 3, 'stroke-dasharray': '4 3' }) : null)); };
      const won = (text) => { show(); api.win(text); };
      const check = (e) => {
        e?.preventDefault(); const v = Number(input.value); if (!input.value.trim() || !Number.isInteger(v)) return api.no('Type a whole number of seconds.');
        if (v === first && first) return won(level === 1 ? `Yes, after ${m} seconds. The table of ${b}: ${range(m / b, 1).map((i) => i * b).join(', ')}. ${a} goes into ${m}, and not into an earlier one.` : `Yes. They meet at ${first} seconds, and after that every ${m} seconds.`);
        const on = (x, d) => v >= x && (v - x) % d === 0;
        api.no(v === 0 && level === 1 ? 'They start together at 0. When is the next time?' : on(s, a) && on(t, b) ? `They flash together at ${v}, but they have done that before.` : on(s, a) ? `At ${v} seconds, only the blue lamp flashes.` : on(t, b) ? `At ${v} seconds, only the red lamp flashes.` : `At ${v} seconds, neither lamp flashes.`);
      };
      const never = () => { if (first) return api.no('They do meet. Write down more flashes of the slower lamp, and test each one.'); won(f === 2 ? `Right, never. One lamp flashes only on ${s % 2 ? 'odd' : 'even'} seconds, and the other only on ${t % 2 ? 'odd' : 'even'} seconds.` : `Right, never. ${f} goes into both ${a} and ${b}. So the blue lamp always leaves ${s % f} when you divide by ${f}, and the red lamp always leaves ${t % f}. A number cannot do both.`); };
      area.replaceChildren(h('p', {}, h('b', {}, '● Blue: '), `${list(s, a)}, and so on. `, h('b', {}, '■ Red: '), `${list(t, b)}, and so on.`), h('form.nums', { onsubmit: check }, h('label.num', {}, 'They next flash together at ', input, ' seconds'), h('button.main', {}, 'Check'), level === 2 ? btn('They never do', never) : null), out, row(btn('Show me the line', () => { show(); api.say(''); }), btn('Another pair', fresh)));
    }
    work.prepend(choose('The lamps', [[1, 'start together'], [2, 'do not start together']], 1, (v) => { level = v; fresh(); })); fresh();
  },
});

act('band', {
  t: 'A body band of three', dots: 2, book: '“Do it”: clap and stamp, and “Try it” c', ab: '“A body band” and “A month of small jobs”',
  p: 'Three players each strike every few beats. Choose their numbers. Mark the beats where all three land together, and then play it.',
  build(work, api) {
    const N = 36, area = h('div'), names = ['Tap', 'Clap', 'Click'], nums = [2, 3, 6]; let mine;
    const bitsFor = (k) => range(N, 1).map((i) => (i % k === 0 ? '1' : '0')).join('');
    const lists = h('div.fields', {}, names.map((n, i) => pickList(`${n} every`, range(7, 2).map((x) => [x, `${x} beats`]), nums[i], (v) => { nums[i] = +v; draw(); })));
    function draw() {
      stopAll(); api.say(''); mine = beats('0'.repeat(N), { edit: true, colour: 2, label: 'Beats where all three meet', small: false }); mine.style.gridTemplateColumns = 'repeat(auto-fill, minmax(38px, 1fr))';
      const rows = nums.map(bitsFor), m = lcm(lcm(nums[0], nums[1]), nums[2]), right = rows[0].split('').map((_, i) => (rows.every((r) => r[i] === '1') ? '1' : '0')).join('');
      const lights = names.map((n) => h('span.lab', { style: 'padding:6px 14px;border-radius:99px;border:2px solid #1B2A4B' }, n));
      const check = () => {
        const bad = range(N).filter((i) => mine.bits[i] !== right[i]); mine.wrong(bad.slice(0, 1));
        if (!bad.length) return api.win(m > N ? `Right. They all meet for the first time on beat ${m}, so nothing happens in ${N} beats.` : `Right. They meet every ${m} beats. ${m < nums[0] * nums[1] * nums[2] ? `That is sooner than ${nums.join(' × ')} = ${nums[0] * nums[1] * nums[2]}. Which numbers share something?` : 'Here you can simply multiply the three numbers.'}`);
        const i = bad[0] + 1; api.no(right[bad[0]] === '1' ? `You missed beat ${i}. All three numbers go into ${i}.` : `On beat ${i}, ${listOf(nums.map((k, j) => [k, names[j]]).filter(([k]) => i % k).map(([, n]) => n.toLowerCase()))} ${nums.filter((k) => i % k).length > 1 ? 'are' : 'is'} silent.`);
      };
      area.replaceChildren(h('p', {}, 'Everybody starts counting at 1. I think that all three sounds come together on:'), mine, row(btn('Check', check, '.main'), playButton(`Play ${N} beats`, () => nums.map(bitsFor), (i) => { mine.now(i); lights.forEach((l, k) => { l.style.background = i >= 0 && rows[k][i] === '1' ? '#FFC93C' : '#fff'; }); }, { bpm: 170 }), ...lights));
    }
    work.append(lists, area); draw();
  },
});

// ================================================================ lesson 6
act('strangers', {
  t: 'Four strangers and one sheet', dots: 2, book: 'The table of four classmates, and “Do it”', ab: '“Your test sheet” and “Too many changes”',
  p: 'You cannot be there to help. Send your sheet to four readers, and watch what each of them does. Change one line at a time, and test again, until all four play the same.',
  build(work, api) {
    const bits = '1101001010110000', lines = [
      ['What the boxes mean', ['(nothing)', 'Play the coloured ones', 'Coloured box: one strike. Empty box: wait for one beat']],
      ['How fast', ['Not too fast', '(nothing)', 'Two beats in every second']],
      ['After the first row of 8', ['(nothing)', 'Then the rest', 'Go on to the second row without a gap']],
      ['How many times', ['A few times', 'Play all 16 beats 3 times', '(nothing)']],
      ['How it ends', ['Finish nicely', '(nothing)', 'Stop after the last beat, and put your hands down']]];
    const good = [2, 2, 2, 1, 2], readers = ['Aravind', 'Li Ting', 'Hana', 'Josh'];
    const guess = [ // what each reader does when a line is missing or not exact
      ['plays the empty boxes too, twice as softly', 'skips every empty box, so all the gaps disappear', 'waits at the empty boxes', 'stops and looks for an explanation'],
      ['plays very slowly', 'plays as fast as possible', 'plays at a walking speed', 'speeds up in the middle'],
      ['stops after beat 8', 'goes on', 'waits for a long time, and then goes on', 'plays the first row again'],
      ['plays it once', 'plays it 3 times', 'plays it 5 times', 'plays until somebody says stop'],
      ['adds a loud extra strike', 'just stops', 'gets slower and slower', 'looks up and asks, “Is that all?”']];
    const said = ['“It was fine.”', '“I like it!”', '“Very clear.”', '“Easy.”'];
    const now = lines.map(() => 0), boxes = beats(bits), out = h('div'); let tests = 0, last = null;
    const send = () => {
      const changed = last ? now.filter((v, i) => v !== last[i]).length : 1; last = [...now]; tests++;
      const wrong = range(5).filter((i) => now[i] !== good[i]);
      const did = (k) => { if (!wrong.length) return 'Plays exactly your piece, 3 times, and stops.'; const t = listOf(wrong.slice(0, 2).map((i) => guess[i][k])); return `${t[0].toUpperCase()}${t.slice(1)}.`; };
      out.replaceChildren(h('p.lab', {}, `Test ${tests}`), table(['Who', 'What they did', 'What they said'], readers.map((r, k) => [r, did(k), said[(k + tests) % 4]])));
      if (!wrong.length) return api.win(`All four play the same, after ${some(tests, 'test')}. The sheet now does its work without you.`);
      api.no([changed > 1 ? `You changed ${changed} lines at once. If something is better now, you cannot tell which change did it. ` : '', 'They all sound happy, so do not go by what they said. What did they do differently from each other? Which line of the sheet is about that?'].join(''));
    };
    work.append(h('div.two', {}, h('div', {}, h('p.lab', {}, 'The sheet'), boxes, row(playButton('Hear it as you meant it', () => [bits], (i) => boxes.now(i), { bpm: 120 }))), h('div', {}, lines.map(([label, opts], i) => pickList(label, opts.map((o, k) => [k, o]), 0, (v) => { now[i] = +v; })))), row(btn('Give it to four strangers', send, '.main')), out);
  },
});

act('stuck', {
  t: 'Where do they stop?', dots: 1, ab: '“Where does it go wrong?”',
  p: 'Eight people each try the same guide. Press “Test” and watch how far they get. Then choose the step that you will rewrite first.',
  build(work, api) {
    const guides = [['Borrow a book from the machine', ['Press Start', 'Hold your card here', 'Put the book on the plate', 'Press Confirm', 'Take the slip']], ['Plant a seed', ['Fill the pot with soil', 'Make a small hole', 'Drop one seed in', 'Cover it a bit', 'Give it water']], ['Join the game', ['Open the page', 'Type the room code', 'Choose a name', 'Wait for the host', 'Press Ready']]];
    const area = h('div'); work.append(area); let which = 0;
    function fresh() {
      const [title, steps] = guides[which++ % guides.length], order2 = shuffle(range(5)), hard = [order2[0], order2[1]], mended = new Set(); let tested = false, turn = 0;
      const view = h('div');
      const test = () => {
        turn++; tested = true; const bad = hard.filter((i) => !mended.has(i)).sort((a, b) => a - b), stop = range(8).map((k) => (bad.length && k < 5 ? bad[0] : bad[1] !== undefined && k === 5 ? bad[1] : k === 6 && turn === 1 ? bad[0] ?? 5 : 5));
        const at = range(6).map((i) => stop.filter((s) => s === i).length);
        view.replaceChildren(h('p.lab', {}, `Test ${turn}, with eight new people`), table(['Step', 'Stopped here'], steps.map((s, i) => [`${i + 1}. ${s}${mended.has(i) ? ' (new words)' : ''}`, at[i] ? `${'●'.repeat(at[i])} ${some(at[i], 'person', 'people')}` : '']).concat([['Finished', `${'●'.repeat(at[5])} ${some(at[5], 'person', 'people')}`]])));
        view.at = at;
        if (!bad.length) return api.win(`Everybody finishes. You mended ${mended.size} steps, one at a time, and left the others alone. The second problem was hidden behind the first one.`);
        api.say(turn === 1 ? 'Which step will you rewrite?' : 'Better, and now you can see something new. Which step is next?');
      };
      const choice = steps.map((s, i) => btn(`Step ${i + 1}`, () => {
        if (!tested) return api.no('Test it first. Without a test, you would only be guessing.');
        const most = view.at.slice(0, 5).indexOf(Math.max(...view.at.slice(0, 5)));
        if (i !== most) return api.no(view.at[i] ? `One person stopped at step ${i + 1}, but more people stopped somewhere else.` : `Nobody stopped at step ${i + 1}. If you change something that works, you may break it.`);
        mended.add(i); api.say(`Step ${i + 1} has new words. Do they help? Test it again, with people who have not seen it before.`, 'good');
      }));
      area.replaceChildren(h('p', {}, 'The guide: ', h('b', {}, title)), h('ol', {}, steps.map((s) => h('li', {}, s))), row(btn('Test', test, '.main')), view, h('p.lab', {}, 'Rewrite'), row(...choice), row(btn('Another guide', () => { api.say(''); fresh(); })));
    }
    fresh();
  },
});

act('clap', {
  t: 'A clap for a hundred people', dots: 3, book: '“Do it”: a piece for strangers', ab: 'The project “A clap for Sports Day”',
  p: 'Make a clap of 16 beats with two parts, one for the left side and one for the right side. Then print the sheet, or send the link to a friend.',
  build(work, api) {
    const data = api.data(), ok = /^[01]{32}$/.test(data || ''), blank = '0'.repeat(16);
    let L = ok ? data.slice(0, 16) : blank, R = ok ? data.slice(16) : blank;
    const list = h('ul.sort'), name = h('input', { type: 'text', maxLength: 30, 'aria-label': 'Name of the clap', placeholder: 'Name of the clap' }), times = pickList('Play it', range(6, 1).map((n) => [n, some(n, 'time')]), 3), tempo = pickList('Speed', [[90, 'slow'], [130, 'medium'], [170, 'quick']], 130);
    const left = beats(L, { edit: true, label: 'Left side', onchange: (v) => { L = v; update(); } }), right = beats(R, { edit: true, colour: 1, label: 'Right side', onchange: (v) => { R = v; update(); } });
    const checks = () => { const h2 = (s) => s.slice(0, 8), t = (s) => s.slice(8), any = (f) => [...L].some((x, i) => f(x, R[i]));
      return [['One part of the rhythm repeats', (h2(L) === t(L) && L !== blank) || (h2(R) === t(R) && R !== blank)], ['Both sides land together at least once', any((a, b) => a === '1' && b === '1')], ['There is a beat when nobody claps', any((a, b) => a === '0' && b === '0')], ['Each side plays something of its own', L !== R && L !== blank && R !== blank]]; };
    function update() {
      const c = checks(); list.replaceChildren(...c.map(([t, y]) => h('li', {}, `${y ? '✓' : '○'} ${t}`)));
      const link = `#clap=${L}${R}`; if (L !== blank || R !== blank) history.replaceState(null, '', link); else if (location.hash.startsWith('#clap=')) history.replaceState(null, '', '#clap');
      c.every((x) => x[1]) ? api.win('Your clap passes all four checks. Now the real test: give it to somebody who was not here, and say nothing.') : api.say('');
    }
    const sheet = () => {
      const paper = document.querySelector('.paper'); paper.replaceChildren(h('h2', {}, name.value.trim() || 'Our clap'), h('p.lab', {}, 'Left side'), beats(L), h('p.lab', {}, 'Right side'), beats(R, { colour: 1 }), h('p', {}, 'A coloured box means one clap. An empty box means wait for one beat.'), h('p', {}, `Play all 16 beats ${some(+times.querySelector('select').value, 'time')}. Speed: ${tempo.querySelector('option:checked').textContent}. Stop after the last beat.`), h('p', {}, 'They stopped or guessed at: ______________________________'), h('p', {}, 'I changed: ______________________________'), h('p', {}, 'Made with G0 Computing (The Missing Years), computing.sg/g0book'));
      document.body.classList.add('sheeting'); print(); document.body.classList.remove('sheeting');
    };
    work.append(labelled('Left side', left), labelled('Right side', right), h('div.fields', {}, name, times, tempo), row(playButton('Play both sides', () => [L, R], (i) => { left.now(i); right.now(i); }, { sounds: [0, 1] }), btn('Print the sheet', sheet), btn('Copy the link', async () => { if (L === blank && R === blank) return api.no('Your clap is still empty. Choose some beats first.'); try { await navigator.clipboard.writeText(location.href); api.say('Copied. The link holds the beats. Tell your friend the speed, and how many times to play it.'); } catch { api.say('Copy the address of this page. It holds the beats. Tell your friend the speed, and how many times to play it.'); } }), btn('Clear', () => { L = R = blank; left.bits = L; right.bits = R; update(); })), list); update();
  },
});

unit({ id: 'unit1', lessons: [
  { t: 'Play what I played', course: 'beat-1', acts: ['fits', 'robot', 'tear'] },
  { t: 'One and zero', course: 'beat-2', acts: ['creature', 'guess', 'enough', 'square'] },
  { t: 'Predict, then play', course: 'beat-3', acts: ['finger', 'exact', 'long'] },
  { t: 'Say it once', course: 'beat-4', acts: ['short', 'draw', 'tile'] },
  { t: 'Two parts, one song', course: 'beat-5', acts: ['parts', 'lamps', 'band'], p: h('span', {}, 'The paper wheel in the book has a partner too: ', h('a', { href: '../wheel/' }, 'the beat wheel'), '. Two wheels turn together there.') },
  { t: 'A piece for strangers', course: 'beat-6', acts: ['stuck', 'strangers', 'clap'] },
] });
