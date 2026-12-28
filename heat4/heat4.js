// Heat Watch 4. The rule, the model and all the numbers are samples for the lesson, and never real safety advice.
'use strict';

act('judges', {
  t: 'Be the judge of the judges', dots: 1, book: 'The table “Count both kinds of mistakes”', p: 'Two machines watch a beach, and ring when the waves are too high. A bell means that the machine rang. Count the mistakes.',
  build(work, api) {
    numbers(work, api, () => {
      const n = 14, x = until(() => { const t = range(n).map(() => Math.random() < 0.35), m = (a, b) => t.map((v) => (v ? Math.random() > a : Math.random() < b)); return { t, r: [m(0.35, 0.12), m(0.08, 0.4)] }; }, ({ t, r }) => sum(t.map(Number)) >= 4 && r[0].filter((v, i) => t[i] && !v).length >= 1 && r[1].filter((v, i) => !t[i] && v).length >= 2), miss = (r) => r.filter((v, i) => x.t[i] && !v).length, fals = (r) => r.filter((v, i) => !x.t[i] && v).length, c = x.r.map((r) => [miss(r), fals(r)]);
      const ring = (v) => (v ? h('span', { role: 'img', 'aria-label': 'rang' }, '🔔') : ''), q = table(['Day', 'High waves?', 'Machine A', 'Machine B'], range(n).map((d) => [d + 1, x.t[d] ? h('b', {}, 'HIGH') : '', ring(x.r[0][d]), ring(x.r[1][d])]), '.tight.low');
      return { q, ask: [['A, missed warnings:', c[0][0]], ['A, false alarms:', c[0][1]], ['B, missed warnings:', c[1][0]], ['B, false alarms:', c[1][1]]], hint: () => 'A missed warning is a HIGH with no bell beside it. A false alarm is a bell in a row without HIGH. Take one machine at a time.', why: `A makes ${c[0][0] + c[0][1]} mistakes, and B makes ${c[1][0] + c[1][1]}. But do not stop there. What happens to a swimmer after each kind?` };
    }, { next: 'Another two weeks' });
  },
});

act('limit', {
  t: 'Move the limit', dots: 2, book: '“Turn the knob”, “Try it” a, and puzzle 4',
  p: 'A model gives each case a chance from 0 to 100. From the limit on, it says yes. You choose the limit, and each kind of mistake has its price. Find the cheapest limit for all three machines.',
  build(work, api) {
    const S = [
      { n: 'A flood warning for a village', yes: 'The river really rose', no: 'It did not', m: ['missed flood', 'missed floods', 20], f: ['false alarm', 'false alarms', 1], end: 'A missed flood is terrible, and a false alarm costs a walk up the hill. So the careful limit is a low one.' },
      { n: 'A door that opens when it knows your face', yes: 'It was the owner', no: 'It was a stranger', m: ['owner who had to wait', 'owners who had to wait', 1], f: ['stranger who got in', 'strangers who got in', 20], end: 'Here it is the other way round. A stranger inside is worse than a person who looks into the camera twice. So the careful limit is a high one.' },
      { n: 'A program that finds junk mail', yes: 'It was junk', no: 'It was a real message', m: ['junk mail that you see', 'junk mails that you see', 1], f: ['real message that you never see', 'real messages that you never see', 10], end: 'One lost message from a friend is worse than some junk. So this limit should be rather high, too.' },
    ]; let k = 0, lim = 50, D; const done = new Set(), area = h('div'), out = h('div'), seg = h('div.seg'); work.append(seg, area, out);
    const count = (l) => [D.filter((d) => d.t && d.p < l).length, D.filter((d) => !d.t && d.p >= l).length], cost = (l) => { const [m, f] = count(l); return m * S[k].m[2] + f * S[k].f[2]; };
    const deal = () => { D = until(() => range(40).map((i) => { const t = i % 2 === 0; return { t, p: Math.max(1, Math.min(99, Math.round((t ? 64 : 36) + (Math.random() + Math.random() + Math.random() - 1.5) * 46))) }; }), (d) => d.filter((x) => x.t && x.p < 50).length > 1 && d.filter((x) => !x.t && x.p >= 50).length > 1); lim = 50; };
    const draw = () => {
      const s = S[k], [m, f] = count(lim), X = (v) => 20 + v * 5.6, col = {}; seg.replaceChildren(...S.map((x, i) => h('button', { type: 'button', 'aria-pressed': i === k, onclick: () => { k = i; deal(); api.say(''); build(); } }, `Machine ${i + 1}${done.has(i) ? ' ✓' : ''}`)));
      out.replaceChildren(h('div.scroll', {}, svg(600, 190, { class: 'fig', style: 'min-width:500px;max-width:700px', 'aria-label': `40 cases on a line from 0 to 100. The limit is ${lim}.` }, g('rect', { x: X(lim), y: 8, width: X(100) - X(lim), height: 142, fill: '#FFF3D0' }), D.map((d) => { const b = `${Math.round(d.p / 3)}-${d.t}`, i = col[b] = (col[b] || 0) + 1, y = d.t ? 70 - (i - 1) * 15 : 90 + (i - 1) * 15, bad = d.t ? d.p < lim : d.p >= lim; return [d.t ? g('circle', { cx: X(d.p), cy: y, r: 6.5, fill: '#E4572E' }) : g('rect', { x: X(d.p) - 6, y: y - 6, width: 12, height: 12, fill: '#0B7A75' }), bad ? g('circle', { cx: X(d.p), cy: y, r: 9.5, fill: 'none', stroke: '#1B2A4B', 'stroke-width': 2 }) : '']; }), g('path', { d: `M${X(lim)} 4V154`, stroke: '#1B2A4B', 'stroke-width': 3 }), g('path', { d: `M${X(0)} 154H${X(100)}`, stroke: '#1B2A4B', 'stroke-width': 1.5 }), [0, 25, 50, 75, 100].map((v) => g('text', { x: X(v), y: 172, 'text-anchor': 'middle', 'font-size': 13 }, v)), g('text', { x: X(50), y: 188, 'text-anchor': 'middle', 'font-size': 12.5 }, 'chance that the model gives'))), h('p', {}, h('span', { style: 'color:#C23F1B' }, '● '), `${s.yes}. `, h('span', { style: 'color:#0B7A75' }, '■ '), `${s.no}. A ring marks a mistake.`), table(['Mistake', 'How many', 'Price for each', 'Together'], [[s.m[1], m, s.m[2], m * s.m[2]], [s.f[1], f, s.f[2], f * s.f[2]], [h('b', {}, 'all'), h('b', {}, m + f), '', h('b', {}, m * s.m[2] + f * s.f[2])]], '.tight'));
    };
    const build = () => { area.replaceChildren(h('p', {}, h('b', {}, S[k].n)), slider('The machine says yes from', 1, 100, lim, (v) => { lim = v; api.say(''); draw(); }), row(btn('This is the cheapest', () => { const best = Math.min(...range(100, 1).map(cost)); if (cost(lim) > best) return api.no(`It costs ${cost(lim)}. It can be cheaper. Which kind of mistake is expensive here? Move the limit until this kind disappears, or almost.`); done.add(k); draw(); done.size === 3 ? api.win(`${S[k].end} Three machines, and a person had to decide each time what a mistake is worth. No model can do that for you.`) : api.say(`${S[k].end} Now choose another machine.`, 'good'); }, '.main'))); draw(); };
    deal(); build();
  },
});

act('voices', {
  t: 'And, or, stop!', dots: 2, book: 'Puzzle 2: two voices', p: 'With or, one yes is enough. With and, both must be true. What does each program show?',
  build(work, api) {
    showsWhat(work, api, () => { const n = int(20, 40), lim = n + int(-3, 3), v = pick(['stop', 'go']), op = pick(['or', 'and']), s = pick(['>', '>=']); return { code: `chance = ${n}\ncoach = "${v}"\nif chance ${s} ${lim} ${op} coach == "stop":\n    print("Stop the game")\nelse:\n    print("Play on")`, hint: `Answer the two questions one by one. Is ${n} ${s} ${lim}? Is the coach saying stop? Then join the answers with ${op}.`, why: `The first question says ${(s === '>' ? n > lim : n >= lim) ? 'yes' : 'no'}, and the second one says ${v === 'stop' ? 'yes' : 'no'}. ${op === 'or' ? 'With or, one yes is enough. So a person can always stop the game.' : 'With and, both are needed. So the machine could overrule a careful person. Is that a good rule?'}` }; }, { goal: 4 });
  },
});

act('strong', {
  t: 'Weak or strong?', dots: 1, book: '“Weak or strong?” and the question about the first sentence', p: 'A class advises the town council about a bench. Which sentences help the council to decide?',
  build(work, api) {
    sorter(work, api, { bins: ['Strong', 'Weak'], n: 6, items: [
      ['Please put one bench beside the bus stop at Block 12 before June.', 0, 'What, where and when: they can say yes or no.'], ['Benches are very important for society.', 1, 'Nobody can do anything with this sentence.'], ['On three mornings, we counted 26 people over 60 who stood for more than ten minutes.', 0, 'A number, and how you found it.'], ['Lots of people are always standing there.', 1, 'How many? When? Who counted?'], ['We did not count in the evening, so we do not know if it is the same then.', 0, 'You say what you do not know. That makes people trust the rest.'], ['Our plan has no disadvantages.', 1, 'Every plan has some. Did you look?'], ['If the bench blocks a wheelchair, it should stand on the grass side instead.', 0, 'You have thought about what can go wrong.'], ['Everybody agrees with us.', 1, 'Whom did you ask?'], ['After three months, we will count again, and tell you the result.', 0, 'They will find out if it was a good idea.'], ['Technology can solve this problem.', 1, 'Which technology, and how?'],
    ] });
  },
});

act('page', {
  t: 'Fifteen minutes with the principal', dots: 3, book: '“One page for the principal”, and the project “The page”', p: ['Build the page. Choose one sentence for each part. Then hand it over, and see what she asks.', 'Here, a machine should decide each morning if the pool is safe for the swimming lesson. The class has tested it for 25 days.'],
  build(work, api) {
    const P = [
      ['The advice', ['Swimming is an important part of school life.', 'Keep the teacher’s check, and let the machine run beside it until March.', 'Buy the machine, because it is the future.'], 1, ['“True. But what do you want me to do?”', '', '“The future is not a reason. What happens to the students?”']],
      ['The evidence', ['It was right on 22 of 25 days.', 'It works really well.', 'In 25 days, it missed 1 bad day, and it gave 2 false alarms.'], 2, ['“Right on 22 days. And the other three? Did it miss something, or ring for nothing?”', '“How well is really well?”', '']],
      ['The doubt', ['There was no storm in these 25 days, so we do not know what it does then.', 'We are sure about everything.', 'Science is never completely sure.'], 0, ['', '“Then I am worried. What have you not tested?”', '“That is true for everything. What do you not know about this machine?”']],
      ['The bad day', ['It will not fail.', 'If the screen is empty, nobody swims until a teacher has looked.', 'If it fails, we will call the company.'], 1, ['“Everything fails one day. What then?”', '', '“And what does the class do in the meantime?”']],
      ['The person', ['The system decides.', 'All of us decide together.', 'The swimming teacher decides, and every student may stop.'], 2, ['“If somebody is hurt, can the system explain it to the parents?”', '“If everybody decides, who answers for it on a busy morning?”', '']],
    ], v = P.map(() => null), out = h('div'); let tries = 0;
    const O = P.map(([, o]) => shuffle(range(o.length)));
    work.append(...P.map(([t, o], i) => { const box = h('div.choose', { role: 'group', 'aria-label': t }, h('span.lab', {}, t)), b = O[i].map((j) => h('button', { type: 'button', 'aria-pressed': false, onclick: (e) => { v[i] = j; b.forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget)); out.replaceChildren(); api.say(''); } }, o[j])); box.append(h('div.seg', {}, b)); return box; }), row(btn('Hand it over', () => { if (v.includes(null)) return api.no('Choose a sentence for each part.'); tries++; const q = P.map((p, i) => [p[0], p[3][v[i]]]).filter((x) => x[1]); out.replaceChildren(...q.map(([t, s]) => h('div.msg', {}, h('b', {}, `The principal, about “${t}”`), s))); if (q.length) return api.no(`She has ${some(q.length, 'question')}. Change these parts, and come back.`); out.replaceChildren(h('div.msg', {}, h('b', {}, 'The principal'), '“Thank you. I know what you want, why, and what can go wrong. Yes, until March. Come back with your numbers.”')); api.win(`She can decide, after ${some(tries, 'visit')}. You gave her one clear step, both kinds of mistakes, an honest doubt, a plan for the bad day, and a person who answers for it.`); }, '.main')), out);
  },
});

unit({ id: 'heat4', lessons: [
  { t: 'Twenty days, two judges', course: 'heat4-1', acts: ['judges', 'limit', 'voices'] },
  { t: 'One page for the principal', course: 'heat4-2', acts: ['strong', 'page'] },
] });
