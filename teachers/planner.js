// The curriculum planner. It needs lessons.js, which holds LESSONS and UNITS.
const $ = (s) => document.querySelector(s);
const BY = Object.fromEntries(LESSONS.map((l, i) => [l.id, { ...l, at: i }]));
const SITE = 'https://computing.sg/bettercomputing/g0/#';

// What a lesson cannot do without: something that students made, or a skill that they learned, in an earlier lesson.
const NEEDS = {
  'beat-4': ['beat-3'], 'beat-6': ['beat-2'], 'heat1-2': ['heat1-1'],
  'cards-4': ['beat-4'], 'cards-6': ['cards-1'], 'heat2-1': ['beat-3'], 'heat2-2': ['heat1-1'],
  'badang-2': ['beat-3'], 'badang-3': ['badang-1', 'badang-2'], 'badang-4': ['badang-3'], 'badang-6': ['badang-4'],
  'shot-3': ['shot-2', 'badang-3'], 'heat3-1': ['badang-3'], 'heat3-2': ['heat3-1', 'heat1-1'],
  'name-3': ['name-2'], 'name-4': ['name-3', 'badang-3'], 'name-5': ['name-3'], 'name-6': ['name-1'],
  'made-2': ['made-1'], 'made-3': ['made-2', 'heat3-1'], 'made-4': ['made-3'], 'made-5': ['made-3'], 'made-6': ['made-3'],
  'heat4-1': ['heat1-1'], 'heat4-2': ['heat4-1', 'heat1-2'],
};
// The Core lessons skip some of these. Each gap has a short way across.
const BRIDGE = {
  'cards-6': 'First, let students make one picture with the grid in Unit 3, lesson 1.',
  'heat3-1': 'First, spend 20 minutes on if, elif and else, with Unit 5, lesson 3.',
  'name-4': 'First, read the part called "The idea" in Unit 7, lesson 3, together.',
  'made-6': 'Students need something to hand over. Use a thing that they made in another subject, such as Design and Technology.',
};
// Each focus lists its lessons with the most important first.
const FOCUS = {
  mix: ['A bit of everything', ['beat-1', 'beat-3', 'bus-6', 'cards-5', 'heat1-1', 'heat1-2', 'badang-2', 'badang-3', 'shot-2', 'name-2', 'beat-2', 'sleep-2', 'cards-1', 'heat2-1', 'heat2-2', 'badang-5', 'shot-1', 'heat3-1', 'heat3-2', 'name-3', 'name-4', 'heat4-1', 'heat4-2', 'cards-6']],
  core: ['The 20 Core lessons', LESSONS.filter((l) => l.core).map((l) => l.id)],
  code: ['Programming', ['beat-3', 'beat-4', 'cards-4', 'badang-2', 'badang-3', 'heat2-1', 'badang-4', 'shot-2', 'shot-3', 'heat3-1', 'badang-6', 'heat3-2', 'heat1-1', 'beat-1', 'made-3', 'made-4', 'made-5', 'made-6']],
  ai: ['How AI learns', ['cards-5', 'bus-5', 'badang-5', 'name-2', 'name-3', 'name-5', 'name-1', 'name-6', 'bus-4', 'heat4-1', 'name-4', 'made-4']],
  safe: ['Safe and kind online', ['bus-6', 'shot-1', 'shot-6', 'shot-2', 'shot-5', 'sleep-2', 'bus-4', 'badang-5', 'shot-4', 'name-6']],
  data: ['Data and honest claims', ['sleep-1', 'sleep-2', 'sleep-3', 'sleep-5', 'sleep-4', 'sleep-6', 'bus-4', 'heat1-1', 'heat2-2', 'name-1', 'heat4-1', 'heat1-2']],
  make: ['Making things for people', ['beat-1', 'cards-1', 'cards-6', 'bus-1', 'beat-6', 'shot-6', 'sleep-6', 'made-1', 'made-2', 'made-3', 'made-5', 'made-6']],
};
const LEVELS = {
  s1: ['Secondary 1', (l) => l.year === 1 || EASY.has(l.id)],
  s2: ['Secondary 2, new to G0', () => true],
  s2b: ['Secondary 2, after a year of G0', (l) => l.year === 2],
  two: ['Both years, over two years', () => true],
};
// Lessons from Secondary 2 that need no Python. A Secondary 1 plan may use them if the focus asks for them.
const EASY = new Set(['badang-5', 'shot-1', 'shot-2', 'shot-4', 'shot-5', 'shot-6', 'name-1', 'name-2', 'name-3', 'name-5', 'name-6']);
const LENGTHS = {
  35: ['30 to 40 minutes', 0.5, 'Each lesson takes two sessions. First: Remember, Predict and Investigate. Next time: Explain, Make and Say it.'],
  60: ['60 minutes', 1, 'Each session is one lesson.'],
  90: ['90 minutes', 1, 'Each session is one lesson, with 30 minutes left for a break and for students’ own making.'],
  120: ['2 hours', 2, 'Each session is two lessons, a little shorter than an hour each, with a break between them.'],
};

function choose({ level, focus, room }) {
  const ok = LEVELS[level][1], known = (id) => level === 's2b' && BY[id].year === 1;
  if (focus === 'core') return LESSONS.filter((l) => l.core && ok(l) && !(level === 's1' && l.year === 2)).slice(0, room);
  const got = new Set();
  const chain = (id) => [...(NEEDS[id] || []).flatMap(chain), id].filter((x) => !known(x) && !got.has(x));
  const add = (id) => { if (!ok(BY[id])) return; const more = [...new Set(chain(id))]; if (more.every((x) => ok(BY[x])) && got.size + more.length <= room) more.forEach((x) => got.add(x)); };
  FOCUS[focus][1].filter((id) => focus !== 'mix' || level !== 's1' || BY[id].year === 1).forEach(add);
  FOCUS.mix[1].filter((id) => level !== 's1' || BY[id].year === 1).forEach(add);
  LESSONS.filter((l) => level !== 's1' || l.year === 1).forEach((l) => add(l.id));
  return LESSONS.filter((l) => got.has(l.id));
}
function plan(o) {
  const each = LENGTHS[o.len][1], show = o.show && o.n > 1 ? 1 : 0;
  const lessons = choose({ ...o, room: Math.floor((o.n - show) * each) });
  const rows = [];
  if (each === 0.5) lessons.forEach((l) => rows.push([[l, 'first half']], [[l, 'second half']]));
  else for (let i = 0; i < lessons.length; i += each) rows.push(lessons.slice(i, i + each).map((l) => [l, '']));
  if (show) rows.push('show');
  return { lessons, rows, spare: o.n - rows.length };
}

const el = (t, a = {}, ...k) => { const e = Object.assign(document.createElement(t), a); e.append(...k.filter((x) => x != null)); return e; };
const name = (l) => `${UNITS[l.unit].no}, lesson ${l.no}: ${l.t}`;
const short = (l) => `${UNITS[l.unit].no.replace('Unit ', '')}.${l.no}`;
const read = () => ({ level: $('#level').value, focus: $('#focus').value, n: Math.min(80, Math.max(1, Math.round(+$('#n').value) || 1)), len: $('#len').value, show: $('#show').checked });
function draw() {
  const o = read(), p = plan(o), have = new Set(p.lessons.map((l) => l.id));
  const pair = p.lessons.filter((l) => l.pair).length, L = p.lessons.length;
  $('#sum').textContent = `${o.n} ${o.n === 1 ? 'session' : 'sessions'} of ${LENGTHS[o.len][0]}: ${L} ${L === 1 ? 'lesson' : 'lessons'}`;
  const facts = [LENGTHS[o.len][2]];
  if (L) facts.push(pair ? `${pair === L ? (L === 1 ? 'The lesson needs' : 'All the lessons need') : `${pair} of the ${L} lessons ${pair === 1 ? 'needs' : 'need'}`} a laptop or tablet for each pair. ${pair === L ? '' : 'You can lead the others from one screen.'}`.trim() : 'You can lead every lesson from one screen for the class.');
  if (!L) facts.push('This is too short for a whole lesson. Choose more sessions, or longer ones.');
  if (p.spare > 0 && L) facts.push(`${p.spare} ${p.spare === 1 ? 'session is' : 'sessions are'} left over. Keep ${p.spare === 1 ? 'it' : 'them'} for exam weeks and school events, or for a lesson that needs more time.`);
  if (o.level === 's1' && p.lessons.some((l) => l.year === 2)) facts.push('Some lessons come from Secondary 2. They need no Python, but some students will need more help with the reading.');
  $('#facts').replaceChildren(...facts.map((t) => el('li', {}, t)));
  $('#plan tbody').replaceChildren(...p.rows.map((r, i) => {
    const td = el('td');
    if (r === 'show') td.append(el('b', {}, 'Show what you made'), el('p', {}, 'Students show one thing that they made, and say what they changed after somebody tried it. Invite friends, parents or another class.'));
    else r.forEach(([l, half]) => {
      td.append(el('a', { href: SITE + l.id }, name(l)), half ? ` (${half})` : '', el('p', {}, half === 'second half' ? 'Explain, Make and Say it.' : l.aim));
      const gap = o.focus === 'core' && half !== 'second half' && BRIDGE[l.id] && (NEEDS[l.id] || []).some((x) => !have.has(x) && !(o.level === 's2b' && BY[x].year === 1));
      if (gap) td.append(el('p', { className: 'gap' }, BRIDGE[l.id]));
    });
    return el('tr', {}, el('th', { scope: 'row' }, String(i + 1)), td, el('td', {}, r === 'show' ? 'A table for each group' : [...new Set(r.map(([l]) => l.need))].join('. ')));
  }));
  const text = [`Our plan: ${$('#sum').textContent}`, `Students: ${LEVELS[o.level][0]}`, `Focus: ${FOCUS[o.focus][0]}`, `Lessons: ${p.lessons.map(short).join(', ')}`, `The plan online: ${location.href.split('#')[0]}#${key(o)}`].join('\n');
  $('#mail').href = `mailto:hello@computing.sg?subject=${encodeURIComponent('G0 Computing in our school')}&body=${encodeURIComponent(`Hello ComputingSG,\n\nWe would like some help with G0 Computing.\n\n${text}\n\nOur school:\nNumber of students:\nWhen we hope to start:\nWhat we need help with:\n`)}`;
  history.replaceState(null, '', '#' + key(o));
}
const key = (o) => `plan=${o.level}.${o.focus}.${o.n}x${o.len}${o.show ? '.show' : ''}`;
function load() {
  const m = /^#plan=(\w+)\.(\w+)\.(\d{1,2})x(\d+)(\.show)?$/.exec(location.hash);
  if (!m || !LEVELS[m[1]] || !FOCUS[m[2]] || !LENGTHS[m[4]]) return false;
  $('#level').value = m[1]; $('#focus').value = m[2]; $('#n').value = m[3]; $('#len').value = m[4]; $('#show').checked = !!m[5];
  return true;
}
for (const [id, o] of [['#level', LEVELS], ['#focus', FOCUS], ['#len', LENGTHS]]) for (const k in o) $(id).add(new Option(o[k][0], k));
$('#len').value = '90';
const linked = load();
$('#form').addEventListener('input', () => { if ($('#n').value) draw(); });
$('#form').addEventListener('submit', (e) => e.preventDefault());
$('#n').addEventListener('change', () => { $('#n').value = read().n; draw(); });
$('#print').onclick = () => print();
addEventListener('hashchange', () => { if (load()) { draw(); $('#planner').scrollIntoView(); } });
$('#planner').hidden = false;
const before = location.hash;
draw();
if (!linked) history.replaceState(null, '', location.pathname + before);
else $('#planner').scrollIntoView();
