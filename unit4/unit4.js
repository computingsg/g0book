// Unit 4: Are we sleeping enough? All the students, answers and numbers are invented.
'use strict';

const normal = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) * 1.41; };
const mean = (a) => sum(a) / a.length;

// ================================================================ lesson 1
act('fair', {
  t: 'Is it a fair test?', dots: 2, book: '“Four small questions” and puzzle 10: a better test', ab: '“Find the unfair part”',
  p: ['“A paper clip on the nose makes a paper plane fly further.” Find out if this is true. Decide how each group throws. Then let both groups throw ten times.'],
  build(work, api) {
    const g2 = [{ clip: 'no', who: 'Ming', place: 'hall' }, { clip: 'yes', who: 'Ana', place: 'field' }], out = h('div');
    const far = (x) => Math.max(0.5, 5 + (x.clip === 'yes' ? 1.6 : 0) + (x.who === 'Ana' ? 1.8 : 0) + normal() * (x.place === 'field' ? 2.6 : 0.5));
    const panel = (x, i) => h('div.tile', {}, h('h4', {}, `Group ${'AB'[i]}`), choose('Paper clip', [['no', 'no clip'], ['yes', 'clip on the nose']], x.clip, (v) => { x.clip = v; }), choose('Who throws', ['Ming', 'Ana'], x.who, (v) => { x.who = v; }), choose('Where', [['hall', 'in the hall'], ['field', 'on the windy field']], x.place, (v) => { x.place = v; }));
    const go = () => {
      const d = g2.map((x) => range(10).map(() => round(far(x), 1))), m = d.map(mean), X = (v) => 40 + v * 48, diff = ['clip', 'who', 'place'].filter((k) => g2[0][k] !== g2[1][k]), names = { clip: 'the clip', who: 'the thrower', place: 'the place' };
      out.replaceChildren(svg(690, 150, { class: 'fig', 'aria-label': `Average of Group A: ${m[0].toFixed(1)} m. Average of Group B: ${m[1].toFixed(1)} m.` }, range(14).map((v) => [g('path', { d: `M${X(v)} 8V122`, stroke: '#E1E7EC' }), g('text', { x: X(v), y: 142, 'text-anchor': 'middle', 'font-size': 12, fill: '#5B6472' }, `${v}${v === 13 ? ' m' : ''}`)]),
        d.map((l, i) => [g('text', { x: 6, y: 45 + i * 56, 'font-size': 17, 'font-weight': 700 }, 'AB'[i]), l.map((v, k) => g('circle', { cx: X(v), cy: 34 + i * 56 + (k % 3) * 7, r: 6, fill: ['#0B7A75', '#E4572E'][i], 'fill-opacity': 0.75 })), g('path', { d: `M${X(m[i])} ${24 + i * 56}v38`, stroke: '#1B2A4B', 'stroke-width': 3 })])),
      h('p', {}, `The black lines are the averages: ${m[0].toFixed(1)} m and ${m[1].toFixed(1)} m.`));
      if (!diff.includes('clip')) return api.no('Both groups have the same clip. So this cannot tell you anything about clips.');
      if (diff.length > 1) return api.no(`${listOf(diff.map((k) => names[k]))[0].toUpperCase()}${listOf(diff.map((k) => names[k])).slice(1)} are different. If one group flies further, which of them did it? Nobody can tell.`);
      const c = g2[0].clip === 'yes' ? 0 : 1, up = m[c] - m[1 - c];
      if (g2[0].place === 'field') return api.say(`Only the clip is different, so the test is fair. But the wind pushes the planes about. This time the clip changed the average by ${up.toFixed(1)} m. Throw again. Does it stay the same? Where could you get a clearer answer?`);
      api.win(`Fair: only the clip is different. The planes with a clip flew ${up.toFixed(1)} m further on average, and this will be much the same if you throw again. If the clip had not helped, this test would have shown that too.`);
    };
    work.append(h('div.two', {}, g2.map(panel)), row(btn('Throw ten times each', go, '.main')), out);
  },
});

// ================================================================ lesson 2
act('leak', {
  t: 'What the average gives away', dots: 2, book: '“Try it” a, and puzzle 8: the tenth person', ab: '“Three in a group”',
  p: 'No names are shown. Can you still find out what one person said?',
  build(work, api) {
    numbers(work, api, () => {
      if (int(0, 1)) {
        const k = int(3, 5), [v, m] = until(() => { const a = range(k).map(() => int(5, 10)); return [a, mean(a)]; }, ([a, x]) => Number.isInteger(x * 2) && new Set(a).size > 1 && a[k - 1] !== x && !(k === 3 && x === 7)), x = v[k - 1], who = ['You', 'Hana', 'Omar', 'Bella'].slice(0, k - 1);
        return { q: h('p', {}, `The average sleep of ${k} friends is ${m} hours. ${who.map((n, i) => `${n} slept ${v[i]}`).join(', ')}. How long did the last friend sleep?`), ask: [['Hours:', x]], hint: ([a]) => (a === m ? 'That is the average of everybody. What do all of them make together?' : `All ${k} together slept ${k} × ${m} = ${k * m} hours. Take away what you know.`), why: `${k} × ${m} = ${k * m}, and ${k * m} − ${v.slice(0, -1).join(' − ')} = ${x}. The friend told nobody, and you still know.` };
      }
      const [n, all, rest, x] = until(() => { const N = pick([10, 20, 25]), r = int(12, 18) / 2, y = int(3, 10); return [N, ((N - 1) * r + y) / N, r, y]; }, ([N, a, r, y]) => Math.abs(a * 10 - Math.round(a * 10)) < 1e-9 && Math.abs(y - r) >= 2 && !(N === 10 && r === 6.5));
      const A = round(all, 1), T = round(n * A, 1), R = (n - 1) * rest;
      return { q: h('p', {}, `The ${n} members of a club slept ${A} hours on average. The ${n - 1} girls in it slept ${rest} hours on average. There is one boy. How long did he sleep?`), ask: [['Hours:', x]], hint: () => `All ${n} together slept ${n} × ${A} = ${T} hours. How many hours did the ${n - 1} girls sleep together?`, why: `${T} − ${R} = ${x}. Each number looked safe alone. Together, they tell on one person.` };
    });
  },
});

act('crowd', {
  t: 'Find me in the crowd', dots: 3, book: '“Does it earn its place?”', ab: '“Cross it out” and “No names, but...”',
  p: ['240 students answered a survey without names. The question was: “Do students who walk to school sleep longer?” You will put the answers on the school website. Which columns will you show?', 'Press a column to show it. A student who is the only one with a certain row can be found by a friend.'],
  build(work, api) {
    const F = [['way', 'Way to school', ['walks', 'bus', 'train', 'car']], ['sleep', 'Sleep', ['less than 6 h', '6 to 8 h', 'more than 8 h']], ['class', 'Class', range(6).map((i) => `1${'ABCDEF'[i]}`)], ['month', 'Birthday month', ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']], ['height', 'Height', ['short', 'middle', 'tall']], ['cca', 'CCA', ['choir', 'football', 'robotics', 'scouts', 'dance', 'chess', 'band', 'netball']]];
    const deal = (vals, n) => shuffle(range(n).map((i) => vals[i % vals.length])); let S;
    const make = () => { const cols = F.map((f) => deal(f[2], 240)); S = range(240).map((i) => Object.fromEntries(F.map((f, k) => [f[0], cols[k][i]]))); };
    const count = (on) => { const m = new Map(); S.forEach((s) => { const k = on.map((f) => s[f]).join('|'); m.set(k, (m.get(k) || 0) + 1); }); return m; };
    until(() => { make(); return Math.min(...count(['way', 'sleep']).values()); }, (x) => x >= 10);
    const on = new Set(['class', 'month', 'cca']), me = S[int(0, 239)], out = h('div');
    const draw = () => {
      const list = [...on], m = count(list), alone = [...m.values()].filter((x) => x === 1).length, small = [...m.values()].filter((x) => x < 5).length, same = m.get(list.map((f) => me[f]).join('|')), shown = F.filter((f) => on.has(f[0]));
      out.replaceChildren(h('p', {}, h('span.big', {}, alone), ` of 240 students ${alone === 1 ? 'is' : 'are'} the only one with their row.`), h('div', { style: 'display:grid;grid-template-columns:repeat(40,minmax(0,1fr));gap:2px;max-width:640px', role: 'img', 'aria-label': `${alone} of 240 dots are dark` }, S.map((s) => h('i', { style: `aspect-ratio:1;border-radius:50%;background:${m.get(list.map((f) => s[f]).join('|')) === 1 ? '#C9431F' : '#BFE3DF'}` }))),
        list.length ? h('p', {}, 'For example, one row says: ', h('b', {}, shown.map((f) => me[f[0]]).join(', ')), `. ${same === 1 ? 'Only one student fits this.' : `${same} students fit this.`}`) : '');
      if (!list.length) return api.say('Nobody can be found, and nobody can learn anything either.');
      if (!on.has('way') || !on.has('sleep')) return api.say(`This table cannot answer the question. ${!on.has('way') && !on.has('sleep') ? 'It needs two other columns.' : 'It needs one more column.'}`);
      if (list.length === 2) return api.win(`This answers the question, and the smallest group has ${Math.min(...m.values())} students. The other four columns told on people and helped nobody. It would have been better never to ask for them.`);
      api.no(`This can answer the question. But ${small ? `${some(small, 'group')} ${small === 1 ? 'has' : 'have'} fewer than five students` : 'not every column is needed'}. Which columns does the question not need?`);
    };
    const all = F.map(([k, t]) => { const b = btn(t, () => { on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); draw(); }); b.setAttribute('aria-pressed', on.has(k)); return b; });
    work.append(row(...all), out); draw();
  },
});

// ================================================================ lesson 3
act('clean', {
  t: 'Clean ten slips', dots: 2, book: '“Try it” and “Do it”: how long is your journey?', ab: '“All in centimetres” and “Mend it, or leave it out?”',
  p: 'Ten students wrote how long their journey to school takes. Turn every answer into minutes. If you cannot know what somebody meant, or if it is impossible, press “Leave out”.',
  build(work, api) {
    const area = h('div'); work.append(area); const words = { 20: 'twenty minutes', 30: 'half an hour', 45: 'three quarters of an hour', 60: 'one hour', 15: 'a quarter of an hour' };
    function fresh() {
      api.say(''); const p2 = (x) => String(x).padStart(2, '0'), A = int(12, 48), B = pick([5, 10, 20, 25, 35]), C = until(() => [int(20, 45), int(51, 59)], ([a, b]) => (60 - b) + a < 80), w = pick(Object.keys(words)), s = pick([12, 18, 24, 36]) , E = until(() => int(61, 95), (x) => x % 10);
      const list = shuffle([[`${A} min`, A], [`1h ${p2(B)}`, 60 + B], [words[w], +w], [`6.${C[1]} to 7.${p2(C[0])}`, 60 - C[1] + C[0]], [`${s * 60} seconds`, s], [`0.5 h`, 30], [`${E}`, E], [' ', null, 'Blank. No answer is not the same as 0.'], ...shuffle([['−10', null, 'A journey cannot take less than no time.'], ['not long', null, 'We cannot know how many minutes this is.'], ['900 min', null, 'That is 15 hours. It is impossible for a journey to school.'], ['same as my sister', null, 'We cannot know, and asking would break the promise of no names.']]).slice(0, 2)]);
      const cells = list.map((x, i) => { const inp = h('input', { type: 'text', inputMode: 'numeric', size: 5, autocomplete: 'off', style: 'width:92px', 'aria-label': `Slip ${i + 1}: ${x[0].trim() || 'blank'}, in minutes`, oninput: () => { b.setAttribute('aria-pressed', 'false'); } }), b = btn('Leave out', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (on) inp.value = ''; }); b.setAttribute('aria-pressed', 'false'); return { inp, b, note: h('span', { style: 'font-size:15.5px' }) }; });
      const check = () => {
        let bad = 0; list.forEach(([t, v, why], i) => {
          const c = cells[i], out = c.b.getAttribute('aria-pressed') === 'true', typed = c.inp.value.trim(), ok = v === null ? out : !out && typed !== '' && Number(typed) === v; if (!ok) bad++;
          c.inp.classList.toggle('bad', !ok); c.note.textContent = ok ? (why || '✓') : out ? 'You can know this one.' : v === null ? (typed ? 'What tells you that?' : 'Decide about this one.') : typed === '' ? 'Still open.' : /^1h/.test(t) ? '1 hour is 60 minutes, not 100.' : /to/.test(t) ? 'How many minutes to 7 o’clock? And after it?' : /h$/.test(t) ? '0.5 is half of 60.' : 'Look again.'; });
        if (bad) return api.no(`${10 - bad} of 10 slips are done well.`);
        const kept = list.filter((x) => x[1] !== null).length; api.win(`All ten are done. An honest report says: “We got 10 slips and could use ${kept}. We left out ${10 - kept}, and here is why.” Now write a better question, so that nobody has to clean the answers.`);
      };
      area.replaceChildren(table(['Slip', 'Minutes', ''], list.map((x, i) => [h('div', {}, h('b', {}, x[0].trim() ? `“${x[0]}”` : '(blank)'), ' ', cells[i].note), cells[i].inp, cells[i].b]), '.tight'), row(btn('Check', check, '.main'), btn('Ten new slips', fresh)));
    }
    fresh();
  },
});

// ================================================================ lesson 4
// A small spreadsheet: numbers, text, cells, + - * /, brackets, comparisons, and SUM, AVERAGE, MIN, MAX, COUNT, IF.
function value(cells, name, seen = []) {
  const raw = String(cells[name] ?? '').trim(); if (raw === '') return ''; if (raw[0] !== '=') return Number.isNaN(Number(raw)) ? raw : Number(raw);
  if (seen.includes(name)) throw new Error('This formula uses its own cell.');
  const t = raw.slice(1).match(/"[^"]*"|[A-Za-z]+\d+|[A-Za-z]+|\d+\.?\d*|<=|>=|<>|[-+*/(),:<>=]|\S/g) || []; let i = 0; const path = [...seen, name];
  const need = (x) => { if (t[i] !== x) throw new Error(x === ')' ? 'A bracket is not closed.' : `I expected ${x} here.`); i++; }, get = (c) => value(cells, c.toUpperCase(), path), n = (v) => { if (v === '') return 0; if (typeof v !== 'number') throw new Error(`“${v}” is not a number.`); return v; };
  function args() { const out = []; if (t[i] === ')') return out; do { if (/^[A-Za-z]+\d+$/.test(t[i] || '') && t[i + 1] === ':') { const [a, b] = [t[i], t[i + 2] || ''].map((c) => /^([A-Za-z])(\d+)$/.exec(c)); if (!a || !b) throw new Error('Write a range like B2:B6.'); i += 3; const l = []; for (let c = a[1].toUpperCase().charCodeAt(0); c <= b[1].toUpperCase().charCodeAt(0); c++) for (let r = +a[2]; r <= +b[2]; r++) l.push(get(String.fromCharCode(c) + r)); out.push(l); } else out.push(expr()); } while (t[i] === ',' && ++i); return out; }
  function atom() {
    const x = t[i++]; if (x === undefined) throw new Error('The formula stops too early.');
    if (x === '-') return -n(atom()); if (x === '(') { const v = expr(); need(')'); return v; } if (x[0] === '"') return x.slice(1, -1); if (/^\d/.test(x)) return Number(x); if (/^[A-Za-z]+\d+$/.test(x)) return get(x);
    const f = x.toUpperCase(); if (!['SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT', 'IF'].includes(f)) throw new Error(`I do not know “${x}”.`); need('('); const a = args(); need(')');
    if (f === 'IF') { if (a.length !== 3) throw new Error('IF needs three parts, with commas between them.'); return a[0] ? a[1] : a[2]; }
    const l = a.flat().filter((v) => typeof v === 'number'); if (f === 'COUNT') return l.length; if (f === 'SUM') return sum(l); if (!l.length) throw new Error('There are no numbers here.'); return f === 'AVERAGE' ? mean(l) : Math[f.toLowerCase()](...l);
  }
  function times() { let v = atom(); while (t[i] === '*' || t[i] === '/') { const o = t[i++], w = n(atom()); if (o === '/' && w === 0) throw new Error('You cannot divide by 0.'); v = o === '*' ? n(v) * w : n(v) / w; } return v; }
  function plus() { let v = times(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], w = n(times()); v = o === '+' ? n(v) + w : n(v) - w; } return v; }
  function expr() { const a = plus(), o = t[i]; if (!['<', '>', '=', '<=', '>=', '<>'].includes(o)) return a; i++; const b = plus(); return { '<': a < b, '>': a > b, '=': a === b, '<=': a <= b, '>=': a >= b, '<>': a !== b }[o]; }
  const v = expr(); if (i < t.length) throw new Error(`I do not understand “${t[i]}” here.`); return typeof v === 'number' ? round(v, 6) : v;
}
const shift = (f, by) => (f[0] === '=' ? f.replace(/"[^"]*"|([A-Za-z])(\d+)/g, (m, c, r) => (c ? c + (Number(r) + by) : m)) : f);
act('sheet', {
  t: 'The plant sale', dots: 2, book: '“Try it”, “Do it”, puzzle 3 and puzzle 4', ab: '“The bottle count” and “Three broken formulas”',
  p: 'A class sells plants to pay for a trip. Press a cell, type a formula, and press Enter. In a spreadsheet, * means “times”.',
  build(work, api) {
    const cells = { A1: 'Plant', B1: 'Price', C1: 'Sold', D1: 'Money', E1: 'Grow more?', A2: 'Mint', B2: 3, C2: 14, A3: 'Basil', B3: 4, C3: 9, A4: 'Chilli', B4: 5, C4: 16, A5: 'Aloe', B5: 6, C5: 5, A6: 'Pandan', B6: 2, C6: 21, A7: 'All' };
    let at = 'D2', step = 0, before = null; const grid = h('div'), bar = h('input', { type: 'text', style: 'flex:1;min-width:160px;letter-spacing:0', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': 'Formula' }), name = h('b', { style: 'min-width:2em' }), task = h('p');
    // each check runs with the numbers of the sale and with other numbers, so that a typed result does not count as a formula. The last set brings in 39, 40 and 41
    const sets = () => [cells, { ...cells, B2: 7, C2: 11, B3: 1, C3: 30, B4: 9, C4: 3, B5: 2, C5: 40, B6: 8, C6: 6 }, { ...cells, B2: 39, C2: 1, B3: 4, C3: 10, B4: 41, C4: 1, B5: 13, C5: 3, B6: 5, C6: 8 }];
    const same = (want) => { try { return sets().every((c) => want(c, (x) => value(c, x))); } catch { return false; } };
    const rows = [2, 3, 4, 5, 6], money = (c) => rows.map((r) => c[`B${r}`] * c[`C${r}`]);
    const T = [['In D2, work out the money for mint: price times sold.', (c, v) => v('D2') === c.B2 * c.C2, 'It must begin with =, and use the names of two cells. A typed number would stay the same when the price changes.'],
      ['Do the same for the other plants. Choose D2, and press “Copy down to row 6”.', (c, v) => rows.every((r) => v(`D${r}`) === c[`B${r}`] * c[`C${r}`]), 'D3 must use row 3, D4 row 4, and so on.'],
      ['In D7, add up all the money.', (c, v) => v('D7') === sum(money(c)), 'SUM can add a range of cells, such as D2:D6.'],
      ['In C7, find the average number of plants sold.', (c, v) => Math.abs(v('C7') - mean(rows.map((r) => Number(c[`C${r}`])))) < 0.001, 'AVERAGE works like SUM.'],
      ['In E2, show Yes if the money is 40 or more, and No if it is not. Copy it down.', (c, v) => rows.every((r) => v(`E${r}`) === (c[`B${r}`] * c[`C${r}`] >= 40 ? 'Yes' : 'No')), 'IF needs a question, then what to show for yes, then what to show for no. Put words in "double quotes".'],
      ['What if? Change the price of one plant, so that exactly four plants say Yes.', () => goal() === null, 'Choose a price in column B. Which plant is close to 40?']];
    const num = (c) => { try { const v = value(cells, c); return typeof v === 'number' ? v : NaN; } catch { return NaN; } };
    // the last task: one new price, all else as it was, and four plants that say Yes
    const goal = () => { const other = rows.filter((r) => num(`B${r}`) !== before[`B${r}`]); if (rows.some((r) => num(`C${r}`) !== before[`C${r}`])) return 'Put back the number of plants sold. Change only a price.'; if (other.some((r) => !(num(`B${r}`) >= 0))) return 'A price has to be a number.'; if (other.length > 1) return `You have changed ${other.length} prices. Put back all but one.`; const n = rows.filter((r) => num(`B${r}`) * num(`C${r}`) >= 40).length; return other.length && n === 4 ? null : n === 4 ? 'Change one price.' : `Now ${some(n, 'plant says', 'plants say')} Yes. Which plant is close to 40?`; };
    const edge = () => { for (const c of sets()) for (const r of rows) { const m = c[`B${r}`] * c[`C${r}`]; let v; try { v = value(c, `E${r}`); } catch { return null; } if (v === '') return 'Now copy it down to row 6, so that every plant gets an answer.'; if ((v === 'Yes') !== (m >= 40)) return `If ${String(cells[`A${r}`]).toLowerCase()} brings in $${m}, E${r} should show ${m >= 40 ? 'Yes' : 'No'}, and it does not. ${m === 40 ? '“40 or more” includes 40.' : T[4][2]}`; } return null; };
    const show = (c) => { try { const v = value(cells, c); return typeof v === 'number' ? String(round(v, 2)) : v === true ? 'TRUE' : v === false ? 'FALSE' : v; } catch { return '#ERROR'; } };
    function draw() {
      grid.replaceChildren(h('div.scroll', {}, h('table.t', { style: 'min-width:480px' }, h('thead', {}, h('tr', {}, h('th'), 'ABCDE'.split('').map((c) => h('th', { scope: 'col', style: 'text-align:center' }, c)))), h('tbody', {}, range(7, 1).map((r) => h('tr', {}, h('th', { scope: 'row', style: 'text-align:center' }, r), 'ABCDE'.split('').map((c) => { const k = c + r; return h('td', { style: 'padding:2px' }, h('button', { type: 'button', style: `width:100%;min-height:40px;padding:4px 8px;text-align:left;border:2px solid ${k === at ? '#1B2A4B' : 'transparent'};border-radius:5px;font-weight:${r === 1 ? 600 : 500};background:${k === at ? '#FFF3CC' : 'transparent'}`, 'aria-label': `${k}: ${show(k) || 'empty'}`, onclick: () => { at = k; draw(); bar.focus(); bar.select(); } }, show(k))); })))))));
      name.textContent = at; bar.value = cells[at] ?? ''; task.replaceChildren(h('b', {}, step < T.length ? `Task ${step + 1} of ${T.length}. ` : 'Done. '), step < T.length ? T[step][0] : 'Change any number, and watch what moves.');
    }
    const enter = () => {
      const old = cells[at], text = bar.value.trim(); if (text === '') delete cells[at]; else cells[at] = text; draw();
      if (text[0] === '=') { try { value(cells, at); } catch (e) { return api.no(`${at}: ${e.message}`); } }
      const broken = step < T.length ? T.slice(0, step).findIndex((x) => !same(x[1])) : -1; if (broken >= 0) return api.no(`Task ${broken + 1} was right before, and now it is not. ${T[broken][0]} It needs a formula in every row.`);
      if (step < T.length && (step === 5 ? goal() === null : same(T[step][1]))) { step++; if (step === 5) before = Object.fromEntries(rows.flatMap((r) => [`B${r}`, `C${r}`]).map((c) => [c, num(c)])); draw(); return step === T.length ? api.win('The whole sheet works. You changed one price, and three or more cells moved by themselves. You typed only four different formulas, and the sheet did the rest. We also tried it with $39, $40 and $41.') : api.say(`Task ${step} is done.${step === 1 ? ' If the price changes, D2 will change too.' : ''}`, 'good'); }
      if (step < T.length && String(old ?? '') !== text) api.no(step === 5 ? goal() : (step === 4 && edge()) || T[step][2]);
    };
    const copy = () => { const c = at[0], r = +at.slice(1), f = String(cells[at] ?? ''); if (f[0] !== '=' || r > 5) return api.no('Choose a cell with a formula first, above row 6.'); for (let k = r + 1; k <= 6; k++) cells[c + k] = shift(f, k - r); const was = step; enter(); if (step === was && step === 4) api.no(edge() || T[4][2]); if (step === was && step < 4) api.say(`Copied. Look at ${c}6: the formula is now ${cells[`${c}6`]}`); };
    work.append(task, grid, h('form', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px', onsubmit: (e) => { e.preventDefault(); enter(); } }, name, bar, h('button.main', {}, 'Enter'), btn('Copy down to row 6', copy)),
      row(...['=', '*', '+', '-', '(', ')', ':', ',', '>=', '"'].map((s) => h('button.mini', { type: 'button', style: 'min-width:42px;min-height:40px', 'aria-label': `Type ${s}`, onclick: () => { const a = bar.selectionStart ?? bar.value.length, b = bar.selectionEnd ?? a; bar.setRangeText(s, a, b, 'end'); bar.focus(); } }, s)))); draw();
  },
});

// ================================================================ lesson 5
act('tall', {
  t: 'How tall does it look?', dots: 2, book: '“Try it” a: an axis that does not start at 0', ab: '“Find the trick” and “The tall bar”',
  p: 'Every number on this chart is true. Read where the axis starts. Then measure the bars with the lines.',
  build(work, api) {
    const pairs = [['Sales of two juices', 'cups', 'Lime', 'Mango'], ['Points of two teams', 'points', 'Red', 'Blue'], ['Two weeks at the library', 'books', 'Week 1', 'Week 2'], ['Runs to the bus', 'seconds', 'Ali', 'Ben']];
    numbers(work, api, () => {
      const [title, u, a, b] = pick(pairs), [start, d, k] = until(() => [int(4, 60) * 5, pick([1, 2, 5]), int(2, 6)], ([s, x, y]) => s >= x * y * 2 && s !== 45 && !(s === 50 && x === 5)), v1 = start + d, v2 = start + d * k, n = k + 1, Y = (v) => 200 - (v - start) * 170 / (d * n);
      const fig = svg(420, 240, { class: 'fig', style: 'max-width:470px', 'aria-label': `A bar chart with an axis from ${start}. ${a} is ${v1}, and ${b} is ${v2}.` }, g('text', { x: 60, y: 16, 'font-size': 16, 'font-weight': 700 }, title), range(n + 1).map((i) => [g('path', { d: `M56 ${Y(start + i * d)}H400`, stroke: '#C9D3DC' }), g('text', { x: 50, y: Y(start + i * d) + 5, 'text-anchor': 'end', 'font-size': 14 }, start + i * d)]), [[v1, 100, a, '#0B7A75'], [v2, 260, b, '#E4572E']].map(([v, x, t, c]) => [g('rect', { x, y: Y(v), width: 86, height: 200 - Y(v), fill: c }), g('text', { x: x + 43, y: 222, 'text-anchor': 'middle', 'font-size': 14 }, t)]));
      return { q: fig, ask: [['The second bar looks', k, 'times as tall'], ['The real difference is', v2 - v1, u]], hint: ([x, y]) => (y === v2 - v1 ? `The difference is right. Now count the lines: ${a} is 1 line high. How many is ${b}?` : x === k ? `The height is right. Now read both numbers at the side, and take one away from the other.` : `The axis starts at ${start}, not at 0. Count the lines up to the top of each bar.`), why: `It looks ${k} times as tall. But ${v2} is only about ${(v2 / v1).toFixed(2)} times ${v1}. With an axis that starts at 0, the two bars would look nearly the same.` };
    });
  },
});

act('dots', {
  t: 'The same average, another group', dots: 2, book: '“What both charts hide” and puzzle 9: the same average',
  p: 'Six people slept. Move them, one hour at a time, until the sentence is true.',
  build(work, api) {
    const v = [6, 6, 7, 7, 8, 8], goals = [['The average is 7, but nobody slept for 7 hours.', (a) => mean(a) === 7 && !a.includes(7)], ['The average is 7, and one person slept for only 4 hours.', (a) => mean(a) === 7 && a.filter((x) => x === 4).length === 1], ['The average is 8, but most of the people slept for less than 8 hours.', (a) => mean(a) === 8 && a.filter((x) => x < 8).length > 3], ['The average is 6, and everybody slept for the same time.', (a) => mean(a) === 6 && new Set(a).size === 1]];
    let k = 0; const names = ['Amy', 'Bao', 'Cik', 'Dev', 'Eva', 'Fir'], fig = h('div'), task = h('p');
    const draw = () => {
      const m = mean(v), X = (x) => 60 + (x - 3) * 72, stack = {}; task.replaceChildren(h('b', {}, k < 4 ? `Goal ${k + 1} of 4: ` : 'All four are done. '), k < 4 ? goals[k][0] : 'Make a group of your own, and ask a friend to guess the average.');
      fig.replaceChildren(svg(660, 190, { class: 'fig', 'aria-label': `Hours: ${names.map((n, i) => `${n} ${v[i]}`).join(', ')}. The average is ${round(m, 2)}.` }, range(9, 3).map((x) => [g('text', { x: X(x), y: 182, 'text-anchor': 'middle', 'font-size': 14, fill: '#5B6472' }, `${x}${x === 11 ? ' h' : ''}`)]), g('path', { d: 'M40 162H650', stroke: '#1B2A4B', 'stroke-width': 2 }), g('path', { d: `M${X(m)} 6V162`, stroke: '#E4572E', 'stroke-width': 4 }), g('text', { x: X(m) + 8, y: 16, 'font-size': 14, 'font-weight': 700, fill: '#B53A18' }, `average ${round(m, 2)}`),
        v.map((x, i) => { const y = stack[x] = (stack[x] ?? 150) - 24; return [g('circle', { cx: X(x), cy: y + 12, r: 11, fill: '#0B7A75' }), g('text', { x: X(x), y: y + 16, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 600, fill: '#fff' }, names[i][0])]; })), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px 12px' }, v.map((x, i) => h('div', {}, h('button.mini', { type: 'button', disabled: x <= 3, 'aria-label': `${names[i]}: one hour less`, onclick: () => { v[i]--; after(); } }, '−'), h('button.mini', { type: 'button', disabled: x >= 11, 'aria-label': `${names[i]}: one hour more`, onclick: () => { v[i]++; after(); } }, '+'), ` ${names[i]} ${x} h`))));
    };
    const after = () => { if (k < 4 && goals[k][1](v)) { k++; k === 4 ? api.win('Four very different groups, and an average cannot tell you which one you have. That is why a good chart shows the people too.') : api.say(`Yes: ${v.join(', ')}. Here is the next one.`, 'good'); } else if (k < 4) api.say(''); draw(); };
    work.append(task, fig); draw();
  },
});

// ================================================================ lesson 6
act('hidden', {
  t: 'What else could it be?', dots: 3, book: 'Puzzle 6: umbrellas', ab: '“What else could it be?”',
  p: ['A school kept a record for 60 days: how many cold drinks were sold, and how many students went to the sick bay. A headline says, “Cold drinks make students ill!”', 'Look at all the days. Then look at the hot days and the cooler days alone.'],
  build(work, api) {
    let days, what = 'all'; const stats = (l) => { const s = [...l].sort((a, b) => a.d - b.d), m = Math.floor(s.length / 2); return [mean(s.slice(0, m).map((x) => x.v)), mean(s.slice(m).map((x) => x.v))]; };
    until(() => { days = range(60).map((i) => { const hot = i % 2 === 0; return { hot, d: Math.round((hot ? 135 : 70) + normal() * 16), v: Math.max(0, Math.round((hot ? 8 : 3) + normal() * 1.3)) }; }); const [a, b] = stats(days), [c, d] = stats(days.filter((x) => x.hot)), [e, f] = stats(days.filter((x) => !x.hot)); return b - a > 3.5 && Math.abs(c - d) < 0.3 && Math.abs(e - f) < 0.3; }, (x) => x, 20000);
    const seen = new Set(['all']), out = h('div');
    const draw = () => {
      const l = days.filter((x) => what === 'all' || x.hot === (what === 'hot')), [a, b] = stats(l), X = (v) => 50 + v * 3.2, Y = (v) => 190 - v * 14;
      out.replaceChildren(svg(660, 232, { class: 'fig', 'aria-label': `Each dot is one day. On the days with fewer drinks, ${a.toFixed(1)} visits. On the days with more drinks, ${b.toFixed(1)} visits.` }, range(5).map((i) => [g('path', { d: `M50 ${Y(i * 3)}H650`, stroke: '#E1E7EC' }), g('text', { x: 42, y: Y(i * 3) + 5, 'text-anchor': 'end', 'font-size': 13, fill: '#5B6472' }, i * 3)]), range(5).map((i) => g('text', { x: X(i * 45), y: 208, 'text-anchor': 'middle', 'font-size': 13, fill: '#5B6472' }, i * 45)), g('text', { x: 350, y: 228, 'text-anchor': 'middle', 'font-size': 13 }, 'cold drinks sold on the day'), g('text', { x: 54, y: 12, 'font-size': 13 }, 'visits to the sick bay'),
        l.map((x) => (what === 'all' ? g('circle', { cx: X(x.d), cy: Y(x.v), r: 6, fill: '#5B6472', 'fill-opacity': 0.7 }) : x.hot ? g('path', { d: `M${X(x.d)} ${Y(x.v) - 7}l7 13h-14z`, fill: '#E4572E', 'fill-opacity': 0.8 }) : g('circle', { cx: X(x.d), cy: Y(x.v), r: 6, fill: '#0B7A75', 'fill-opacity': 0.75 })))), table(['These days', 'Visits on average'], [['The half with fewer drinks', a.toFixed(1)], ['The half with more drinks', b.toFixed(1)]], '.tight'));
    };
    const says = [['Cold drinks make students ill', 'If they did, days with more drinks would also be worse among the hot days alone. Are they?'], ['Heat may cause both', null], ['Going to the sick bay makes people thirsty', 'Then more visits would go with more drinks on the cooler days too. Do they?']];
    work.append(choose('Show', [['all', 'all the days'], ['hot', 'only the hot days'], ['cool', 'only the cooler days']], 'all', (v) => { what = v; seen.add(v); draw(); }), out, h('p.lab', {}, 'What fits the record best?'), row(...says.map(([t, no]) => btn(t, () => { if (seen.size < 3) return api.no('Look at all three views before you decide.'); no ? api.no(no) : api.win('Yes. On hot days, students buy more drinks, and more of them feel unwell. If you compare hot days with hot days, the drinks make no difference. The record still does not prove that heat is the cause, but the headline has lost its evidence.'); })))); draw();
  },
});

act('headline', {
  t: 'Cross out what you cannot prove', dots: 2, book: '“A second set of eyes”', ab: '“Words that are too strong” and “Mend the headline”',
  p: 'Read the facts. Then press every part of the headline that they do not support.',
  build(work, api) {
    const all = [
      { f: 'We asked 24 students in one class. 15 of them said that they would like a longer recess.', h: [['Students', 1, 'It was one class.'], ['across Singapore', 1, 'Nobody asked them.'], ['would like'], ['a longer recess']], fair: '“15 of 24 students in our class would like a longer recess.”' },
      { f: 'For one week, a class kept a plant on every desk. The average mark in a spelling quiz was 7.2 before, and 7.5 after. The second quiz had other words.', h: [['Desk plants', 0], ['make', 1, 'This names a cause, and the quizzes were different too.'], ['our class'], ['much', 1, '0.3 of a mark is small.'], ['better at spelling', 1, 'One quiz with other words cannot show this.']], fair: '“Our average was 7.2 before the plants came, and 7.5 after. The words were different.”' },
      { f: 'Eight people ran 100 m in old shoes on Monday and in new shoes on Tuesday. Six were quicker on Tuesday, and two were slower.', h: [['New shoes', 0], ['always', 1, 'Two people were slower.'], ['help', 1, 'They had also practised on Monday. That could be the reason.'], ['everybody', 1, 'It was six of eight.'], ['to run 100 m', 0]], fair: '“Six of eight runners were quicker on the day with new shoes. It was also their second try.”' }];
    const area = h('div'); work.append(area); let k = 0;
    function fresh() {
      api.say(''); const x = all[k++ % all.length], on = new Set(), parts = x.h.map(([t], i) => { const b = btn(t, () => { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); b.style.textDecoration = on.has(i) ? 'line-through' : ''; }); b.style.fontSize = '20px'; b.setAttribute('aria-pressed', 'false'); return b; });
      const check = () => { const over = x.h.findIndex((p, i) => !p[1] && on.has(i)), miss = x.h.findIndex((p, i) => p[1] && !on.has(i)); if (over >= 0) return api.no(`“${x.h[over][0]}” is supported by the facts.`); if (miss >= 0) return api.no(`There ${x.h.filter((p, i) => p[1] && !on.has(i)).length > 1 ? 'are more parts' : 'is one more part'} without support. Ask of each part: which fact says this?`); api.win(`${x.h.filter((p) => p[1]).map((p) => `“${p[0]}”: ${p[2]}`).join(' ')} A fair one is: ${x.fair}`); };
      area.replaceChildren(h('div.msg', {}, h('b', {}, 'The facts'), x.f), h('p.lab', {}, 'The headline'), row(...parts), row(btn('Check', check, '.main'), btn('Next headline', fresh)));
    }
    fresh();
  },
});

const runOf = (s) => Math.max(...s.match(/(.)\1*/g).map((x) => x.length)), toss = (n) => range(n).map(() => pick(['H', 'T'])).join('');
act('real', {
  t: 'Real or invented?', dots: 2, ab: 'The game “Real or invented?”',
  p: ['The computer has made all four rows. In three of them, it tossed a coin 20 times, H for heads and T for tails. In the fourth, it copies a person who only pretends to toss. Which row is the pretended one?', 'Find it three times in a row. The computer follows a secret rule when it chooses the rows. Can you find it?'],
  build(work, api) {
    const area = h('div'), mine = h('div'); let streak = 0, own = ''; const show = (s) => h('span', { style: 'letter-spacing:.14em;font-weight:700;overflow-wrap:anywhere' }, s);
    const fake = () => until(() => { let s = pick(['H', 'T']); while (s.length < 20) { const e = s.at(-1), r = s.match(/(.)\1*$/)[0].length; s += Math.random() < (r > 1 ? 0.85 : 0.62) ? (e === 'H' ? 'T' : 'H') : e; } return s; }, (s) => runOf(s) <= 2);
    function fresh() {
      const rows = shuffle([...range(3).map(() => [until(() => toss(20), (s) => runOf(s) >= 4), 1]), [fake(), 0]]);
      area.replaceChildren(h('div', { style: 'display:grid;gap:8px' }, rows.map(([s, real], i) => h('button', { type: 'button', style: 'text-align:left', 'aria-label': `Row ${i + 1}: ${s}`, onclick: () => {
        if (real) { streak = 0; return api.no(`Row ${i + 1} is one of the tossed rows. It has ${runOf(s)} of the same letter together, and a coin does that easily. What does the pretended row never dare to do?`); }
        streak++; const text = `Yes, row ${i + 1} is the pretended one. It never has more than 2 of the same letter together.`; if (streak < 3) { api.say(`${text} ${3 - streak} more in a row.`, 'good'); return fresh(); }
        api.win(`${text} That is three in a row. Now the secret: the computer showed you only tossed rows with a group of 4 or more. That made it easy. In 20 real tosses, there is such a group about 3 times out of 4. The other times, a real row looks like a pretended one, and nobody can tell for sure. So a row without long groups is a reason to ask, and not a proof.`); streak = 0; fresh(); } }, `${i + 1}.  `, show(s)))));
    }
    const add = (c) => { if (own.length < 20) own += c; me(); };
    const me = () => { const k = own ? runOf(own) : 0; mine.replaceChildren(h('p.lab', {}, 'Now you: invent 20 tosses that look real'), row(btn('H', () => add('H')), btn('T', () => add('T')), btn('Clear', () => { own = ''; me(); })), h('p', {}, show(own), own.length < 20 ? ` ${own.length} of 20` : ''), own.length === 20 ? h('p', {}, `Your longest group has ${k}. ${(() => { const c = sum(range(4000).map(() => (runOf(toss(20)) <= k ? 1 : 0))) / 40; return `Of 100 real rows, about ${Math.round(c)} have a longest group of ${k} or fewer.`; })()} ${k < 4 ? 'A checker might ask about your row. That would not prove anything.' : 'Your row could pass.'}`) : ''); };
    fresh(); me(); work.append(area, mine);
  },
});

act('luck', {
  t: 'Could it be luck?', dots: 3, ab: '“Could it be luck?”',
  p: ['Twenty people try two kinds of bread. Suppose that both are equally good. Then each person is like a coin, and some groups will still like the new one “better”. How large can luck make the number?', 'Try many groups. Then find the smallest number that luck reaches in fewer than 1 of 100 groups.'],
  build(work, api) {
    let c = Array(21).fill(0), at = 12; const out = h('div'), total = () => sum(c);
    const go = (n) => { range(n).forEach(() => { c[sum(range(20).map(() => int(0, 1)))]++; }); draw(); };
    const draw = () => {
      const n = total(), top = Math.max(1, ...c), up = sum(c.slice(at)), X = (i) => 24 + i * 31;
      out.replaceChildren(svg(690, 176, { class: 'fig', 'aria-label': n ? `In ${n} groups, ${up} had ${at} or more people who liked the new bread` : 'No groups yet' }, c.map((v, i) => [g('rect', { x: X(i), y: 150 - v / top * 136, width: 27, height: v / top * 136, fill: i >= at ? '#E4572E' : '#8FCFC9' }), g('text', { x: X(i) + 13, y: 168, 'text-anchor': 'middle', 'font-size': 13, fill: '#5B6472' }, i)])),
        h('p', {}, n ? `${n.toLocaleString('en-SG')} groups. In ` : '', n ? h('b', {}, up.toLocaleString('en-SG')) : 'No groups yet.', n ? ` of them, ${at} or more people liked the new bread. That is ${(up / n * 100).toFixed(1)} of every 100 groups, by luck alone.` : ''));
    };
    const check = () => { if (total() < 2000) return api.no('Try at least 2,000 groups first. A few groups can surprise you.'); if (at === 16) return api.win('Yes, 16 of 20. If 12 or 13 people like the new bread, say so, and also say that luck can do that easily. If 16 do, luck is a poor explanation. It is still not impossible, so test again with new people.'); api.no(at < 16 ? 'Luck still reaches this number in more than 1 of 100 groups. Look at the orange bars.' : 'That is rare, but a smaller number is rare enough too.'); };
    work.append(row(btn('One group', () => go(1)), btn('100 groups', () => go(100)), btn('2,000 groups', () => go(2000), '.main'), btn('Start again', () => { c = Array(21).fill(0); api.say(''); draw(); })), out, slider('This many or more like the new one:', 10, 20, 12, (v) => { at = v; api.say(''); draw(); }), row(btn('This is the number', check))); draw();
  },
});

unit({ id: 'unit4', lessons: [
  { t: 'How would we know?', course: 'sleep-1', acts: ['fair'] },
  { t: 'Ask only what you need', course: 'sleep-2', acts: ['leak', 'crowd'] },
  { t: 'Clean, but do not cheat', course: 'sleep-3', acts: ['clean', 'real'] },
  { t: 'Let the sheet do the sums', course: 'sleep-4', acts: ['sheet'] },
  { t: 'One set of numbers, two stories', course: 'sleep-5', acts: ['tall', 'dots'] },
  { t: 'One page for parents', course: 'sleep-6', acts: ['headline', 'hidden', 'luck'] },
] });
