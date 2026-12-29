// A small Python for the unit pages. It knows the part of Python that the book uses, and gives the same results and the same kinds of messages.
// It never uses the network, and it cannot reach anything outside the page.
'use strict';
class Fl { constructor(v) { this.v = v; } }
class PyError extends Error { constructor(kind, text, line) { super(text); this.kind = kind; this.line = line; } }
const Py = (() => {
  const KEYS = new Set(['if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'and', 'or', 'not', 'True', 'False', 'None', 'break', 'continue', 'pass', 'import', 'from', 'class', 'is', 'lambda', 'try', 'except', 'with', 'global', 'del', 'raise', 'yield']);
  const syn = (t, line) => { throw new PyError('SyntaxError', t, line); };
  // ------------------------------------------------ reading
  function lexLine(s, line) {
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i]; if (c === ' ' || c === '\t') { i++; continue; } if (c === '#') break;
      let m;
      if ((m = /^[A-Za-z_]\w*/.exec(s.slice(i)))) { if (/^[fF]$/.test(m[0]) && /["']/.test(s[i + 1] || '')) syn('this small Python does not know f"..." strings. Use commas in print', line); out.push({ k: KEYS.has(m[0]) ? 'key' : 'name', v: m[0] }); i += m[0].length; continue; }
      if ((m = /^(\d+\.\d*|\.\d+|\d+)/.exec(s.slice(i)))) { if (/^[A-Za-z_]/.test(s.slice(i + m[0].length))) syn('invalid decimal literal', line); if (/^0\d/.test(m[0]) && !m[0].includes('.') && Number(m[0])) syn('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers', line); out.push({ k: 'num', v: m[0].includes('.') ? new Fl(Number(m[0])) : Number(m[0]) }); i += m[0].length; continue; }
      if (c === '"' || c === "'") { let j = i + 1, t = ''; while (j < s.length && s[j] !== c) { if (s[j] === '\\' && j + 1 < s.length) { const e = s[++j]; t += { n: '\n', t: '\t' }[e] ?? (/[\\'"]/.test(e) ? e : `\\${e}`); } else t += s[j]; j++; } if (j >= s.length) syn(`unterminated string literal (detected at line ${line})`, line); out.push({ k: 'str', v: t }); i = j + 1; continue; }
      if ((m = /^(\*\*|\/\/|<=|>=|==|!=|\+=|-=|\*=|\/=|%=|[-+*/%<>=()[\],:.])/.exec(s.slice(i)))) { out.push({ k: 'op', v: m[0] }); i += m[0].length; continue; }
      if (c === ';') syn('this small Python wants one instruction on each line', line);
      if (/[“”‘’„]/.test(c)) syn(`invalid character '${c}' (U+${c.charCodeAt(0).toString(16).toUpperCase()})`, line);
      syn('invalid syntax', line);
    }
    return out;
  }
  function parse(src) {
    const lines = []; src.replace(/\t/g, '    ').split('\n').forEach((s, i) => { const t = lexLine(s, i + 1); if (t.length) lines.push({ t, n: i + 1, ind: s.length - s.trimStart().length }); });
    let p = 0;
    function block(ind) { const out = []; while (p < lines.length && lines[p].ind === ind) out.push(statement(ind)); if (p < lines.length && lines[p].ind > ind) throw new PyError('IndentationError', 'unexpected indent', lines[p].n); return out; }
    function body(ind, what, n) { const l = lines[p]; if (!l || l.ind <= ind) throw new PyError('IndentationError', `expected an indented block after ${what} on line ${n}`, l ? l.n : n); const b = block(l.ind); if (p < lines.length && lines[p].ind > ind) throw new PyError('IndentationError', 'unindent does not match any outer indentation level', lines[p].n); return b; }
    function statement(ind) {
      const { t, n } = lines[p]; let i = 0;
      const peek = (v) => t[i] && t[i].k !== 'str' && t[i].k !== 'num' && t[i].v === v, eat = (v) => peek(v) && ++i > 0, end = () => { if (i < t.length) syn('invalid syntax', n); };
      const colon = () => { if (!eat(':')) syn(peek('=') ? "invalid syntax. Maybe you meant '==' or ':=' instead of '='?" : "expected ':'", n); };
      const list = (close, f) => { const a = []; while (!peek(close)) { if (i >= t.length) syn(`'${close === ')' ? '(' : '['}' was never closed`, n); a.push(f()); if (!eat(',') && !peek(close)) { if (i >= t.length) syn(`'${close === ')' ? '(' : '['}' was never closed`, n); syn(t[i].v === '=' ? 'invalid syntax' : 'invalid syntax. Perhaps you forgot a comma?', n); } } i++; return a; };
      function atom() {
        const x = t[i++]; if (!x) syn('invalid syntax', n);
        if (x.k === 'num') return { e: 'lit', v: x.v }; if (x.k === 'str') { let v = x.v; while (t[i]?.k === 'str') v += t[i++].v; return { e: 'lit', v }; }
        if (x.k === 'name') return { e: 'name', v: x.v };
        if (x.v === 'True' || x.v === 'False') return { e: 'lit', v: x.v === 'True' }; if (x.v === 'None') return { e: 'lit', v: null };
        if (x.v === '(') { const v = expr(); if (!eat(')')) syn(i >= t.length ? "'(' was never closed" : 'invalid syntax', n); return v; }
        if (x.v === '[') return { e: 'list', a: list(']', expr) };
        return syn('invalid syntax', n);
      }
      function post() {
        let v = atom();
        for (;;) {
          if (eat('(')) v = { e: 'call', f: v, a: list(')', () => { if (t[i]?.k === 'name' && t[i + 1]?.v === '=' && t[i + 1].k === 'op') { const k = t[i].v; i += 2; return { kw: k, x: expr() }; } return expr(); }) };
          else if (eat('[')) { let a = null, b = null, sl = false; if (!peek(':')) a = expr(); if (eat(':')) { sl = true; if (!peek(']')) b = expr(); } if (!eat(']')) syn("'[' was never closed", n); v = sl ? { e: 'slice', o: v, a, b } : { e: 'index', o: v, a }; }
          else if (eat('.')) { const x = t[i++]; if (x?.k !== 'name') syn('invalid syntax', n); v = { e: 'attr', o: v, v: x.v }; } else return v;
        }
      }
      const pow = () => { const a = post(); return eat('**') ? { e: 'bin', o: '**', a, b: unary() } : a; };
      const unary = () => (eat('-') ? { e: 'neg', a: unary() } : eat('+') ? unary() : pow());
      const left = (next, ops) => () => { let a = next(); while (t[i]?.k === 'op' && ops.includes(t[i].v)) { const o = t[i++].v; a = { e: 'bin', o, a, b: next() }; } return a; };
      const mul = left(unary, ['*', '/', '//', '%']), add = left(mul, ['+', '-']);
      const cmp = () => { const a = add(), l = []; for (;;) { let o = null; if (t[i]?.k === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(t[i].v)) o = t[i++].v; else if (peek('in')) { i++; o = 'in'; } else if (peek('not') && t[i + 1]?.v === 'in') { i += 2; o = 'not in'; } if (!o) break; l.push([o, add()]); } return l.length ? { e: 'cmp', a, l } : a; };
      const not = () => (eat('not') ? { e: 'not', a: not() } : cmp());
      const and = () => { let a = not(); while (eat('and')) a = { e: 'and', a, b: not() }; return a; };
      function expr() { let a = and(); while (eat('or')) a = { e: 'or', a, b: and() }; return a; }
      const f = t[0];
      if (f.k === 'key') {
        if (f.v === 'if') {
          const parts = []; let other = null; i = 1; let c = expr(); colon(); let one = i < t.length; if (one) syn('put the next lines below, with four spaces', n); p++; parts.push([c, body(ind, "'if' statement", n), n]);
          while (p < lines.length && lines[p].ind === ind && lines[p].t[0].k === 'key' && ['elif', 'else'].includes(lines[p].t[0].v)) {
            const r = sub(lines[p]); p++; if (r.c) parts.push([r.c, body(ind, "'elif' statement", r.n), r.n]); else { other = body(ind, "'else' statement", r.n); break; }
          }
          return { s: 'if', parts, other, n };
        }
        if (f.v === 'while') { i = 1; const c = expr(); colon(); end(); p++; return { s: 'while', c, b: body(ind, "'while' statement", n), n }; }
        if (f.v === 'for') { i = 1; const v = t[i++]; if (v?.k !== 'name') syn('invalid syntax', n); if (!eat('in')) syn('invalid syntax', n); const c = expr(); colon(); end(); p++; return { s: 'for', v: v.v, c, b: body(ind, "'for' statement", n), n }; }
        if (f.v === 'def') { i = 1; const v = t[i++]; if (v?.k !== 'name') syn('invalid syntax', n); if (!eat('(')) syn("expected '('", n); const a = list(')', () => { const x = t[i++]; if (x?.k !== 'name') syn('invalid syntax', n); return x.v; }); colon(); end(); p++; return { s: 'def', v: v.v, a, b: body(ind, 'function definition', n), n }; }
        if (f.v === 'return') { i = 1; const x = i < t.length ? expr() : null; end(); p++; return { s: 'return', x, n }; }
        if (['break', 'continue', 'pass'].includes(f.v)) { i = 1; end(); p++; return { s: f.v, n }; }
        if (f.v === 'elif' || f.v === 'else') syn('invalid syntax', n);
        if (!['not', 'True', 'False', 'None'].includes(f.v)) syn(`this small Python does not know "${f.v}"`, n);
      }
      const a = expr();
      if (t[i]?.k === 'op' && /^([-+*/%])?=$/.test(t[i].v)) { const o = t[i++].v; if (!['name', 'index'].includes(a.e)) syn(a.e === 'lit' ? "cannot assign to literal here. Maybe you meant '==' instead of '='?" : "cannot assign to expression here. Maybe you meant '==' instead of '='?", n); const x = expr(); end(); p++; return { s: 'set', to: a, x: o === '=' ? x : { e: 'bin', o: o[0], a, b: x }, n }; }
      if (i < t.length) { const q = t[i]; syn(f.v === 'print' && t.length > 1 && t[1].v !== '(' ? "Missing parentheses in call to 'print'. Did you mean print(...)?" : q.v === ')' || q.v === ']' ? `unmatched '${q.v}'` : 'invalid syntax', n); }
      p++; return { s: 'expr', x: a, n };
      function sub(l) { const keep = [t, i]; void keep; return cond(l); }
    }
    // the condition of an elif line, or an else line
    function cond(l) {
      if (l.t[0].v === 'else') { if (l.t[1]?.v !== ':') syn("expected ':'", l.n); if (l.t.length > 2) syn('invalid syntax', l.n); return { c: null, n: l.n }; }
      const saved = [lines.slice(), p]; lines.length = 0; lines.push({ t: [{ k: 'key', v: 'while' }, ...l.t.slice(1)], n: l.n, ind: 0 }, { t: [{ k: 'key', v: 'pass' }], n: l.n, ind: 4 }); p = 0;
      try { return { c: statement(0).c, n: l.n }; } finally { lines.length = 0; lines.push(...saved[0]); [, p] = saved; }
    }
    if (lines.length && lines[0].ind) throw new PyError('IndentationError', 'unexpected indent', lines[0].n);
    const out = block(0); if (p < lines.length) throw new PyError('IndentationError', 'unindent does not match any outer indentation level', lines[p].n); return out;
  }
  // ------------------------------------------------ values
  const isF = (v) => v instanceof Fl, isN = (v) => typeof v === 'number' || typeof v === 'boolean' || isF(v), num = (v) => (isF(v) ? v.v : Number(v));
  const type = (v) => (v === null ? 'NoneType' : typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? 'int' : isF(v) ? 'float' : typeof v === 'string' ? 'str' : Array.isArray(v) ? 'list' : 'function');
  const str = (v) => { if (typeof v === 'string') return v; if (v === null) return 'None'; if (typeof v === 'boolean') return v ? 'True' : 'False'; if (typeof v === 'number') return String(v === 0 ? 0 : v); if (isF(v)) { const x = v.v; if (Number.isInteger(x) && Math.abs(x) < 1e16) return `${Object.is(x, -0) ? '-0' : x}.0`; return String(x).replace(/e([+-])(\d)$/, 'e$10$2'); } if (Array.isArray(v)) return `[${v.map(repr).join(', ')}]`; if (v.range) return `range(${v.range.join(', ')})`; return `<function ${v.name || ''}>`; };
  const repr = (v) => (typeof v === 'string' ? (v.includes("'") && !v.includes('"') ? `"${v}"` : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`) : str(v));
  const truth = (v) => !(v === null || v === false || v === '' || (isN(v) && num(v) === 0) || (Array.isArray(v) && !v.length));
  const same = (a, b) => (isN(a) && isN(b) ? num(a) === num(b) : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a === b);
  const modn = (a, b) => { const r = a % b; return r !== 0 && (r < 0) !== (b < 0) ? r + b : r; };
  // ------------------------------------------------ running. Every step is given to the page, which may show it, stop, or answer a question.
  function* run(src, { shown = () => {} } = {}) {
    const ast = parse(src), globals = new Map(); let line = 0; const err = (k, t) => { throw new PyError(k, t, line); }; let depth = 0;
    const arr = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? [...v] : v?.range ? v.list : err('TypeError', `'${type(v)}' object is not iterable`));
    const less = (o, a, b) => { if (isN(a) && isN(b)) { a = num(a); b = num(b); } else if (!(typeof a === 'string' && typeof b === 'string')) err('TypeError', `'${o}' not supported between instances of '${type(a)}' and '${type(b)}'`); return { '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[o]; };
    function bin(o, a, b) {
      if (isN(a) && isN(b)) {
        const f = isF(a) || isF(b), x = num(a), y = num(b), w = (v) => (f ? new Fl(v) : v);
        if (['/', '//', '%'].includes(o) && y === 0) err('ZeroDivisionError', o === '/' ? 'division by zero' : f ? (o === '%' ? 'float modulo' : 'float floor division by zero') : 'integer modulo by zero'.replace('integer modulo', o === '%' ? 'integer modulo' : 'integer division or modulo'));
        const v = { '+': x + y, '-': x - y, '*': x * y, '/': x / y, '//': Math.floor(x / y), '%': modn(x, y), '**': x ** y }[o]; if (!f && o !== '/' && Math.abs(v) > Number.MAX_SAFE_INTEGER) err('OverflowError', 'this number is too large for this small Python'); return o === '/' || (o === '**' && y < 0) ? new Fl(v) : w(v);
      }
      if (o === '+') { if (typeof a === 'string' && typeof b === 'string') return a + b; if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b]; if (typeof a === 'string') err('TypeError', `can only concatenate str (not "${type(b)}") to str`); if (Array.isArray(a)) err('TypeError', `can only concatenate list (not "${type(b)}") to list`); }
      if (o === '*') { const [s, n] = typeof a === 'number' ? [b, a] : [a, b]; if (typeof n === 'number' && (typeof s === 'string' || Array.isArray(s))) { if (s.length * n > 100000) err('MemoryError', ''); const k = Math.max(0, n); return typeof s === 'string' ? s.repeat(k) : Array(k).fill(s).flat(); } if (typeof a === 'string' || typeof b === 'string') err('TypeError', `can't multiply sequence by non-int of type '${type(typeof a === 'string' ? b : a)}'`); }
      if (o === '%' && typeof a === 'string') err('TypeError', 'not all arguments converted during string formatting');
      return err('TypeError', `unsupported operand type(s) for ${o === '**' ? '** or pow()' : o}: '${type(a)}' and '${type(b)}'`);
    }
    const toInt = (v) => { if (typeof v === 'string') { const s = v.trim(); if (/^[-+]?\d+(_\d+)*$/.test(s)) return Number(s.replace(/_/g, '')); err('ValueError', `invalid literal for int() with base 10: ${repr(v)}`); } if (isN(v)) return Math.trunc(num(v)); return err('TypeError', `int() argument must be a string, a bytes-like object or a real number, not '${type(v)}'`); };
    const toFloat = (v) => { if (typeof v === 'string') { const s = v.trim(); if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return new Fl(Number(s)); err('ValueError', `could not convert string to float: ${repr(v)}`); } if (isN(v)) return new Fl(num(v)); return err('TypeError', `float() argument must be a string or a real number, not '${type(v)}'`); };
    const whole = (v) => (typeof v === 'number' || typeof v === 'boolean' ? Number(v) : err('TypeError', `'${type(v)}' object cannot be interpreted as an integer`));
    const one = (n, a) => { if (a.length !== 1) err('TypeError', `${n}() takes exactly one argument (${a.length} given)`); return a[0]; };
    const B = {
      * print(a, kw) { shown(a.map(str).join(kw.sep ?? ' ') + (kw.end ?? '\n')); return null; }, * input(a) { return yield { ask: a.length ? str(a[0]) : '', line }; },
      * int(a) { return a.length ? toInt(a[0]) : 0; }, * float(a) { return toFloat(one('float', a)); }, * str(a) { return a.length ? str(a[0]) : ''; },
      * len(a) { const v = one('len', a); return typeof v === 'string' ? [...v].length : Array.isArray(v) || v?.range ? arr(v).length : err('TypeError', `object of type '${type(v)}' has no len()`); },
      * range(a) { const [x, y, z = 1] = a.length === 1 ? [0, whole(a[0])] : a.map(whole); if (z === 0) err('ValueError', 'range() arg 3 must not be zero'); const l = []; for (let i = x; z > 0 ? i < y : i > y; i += z) { l.push(i); if (l.length > 100000) break; } return { range: a.length > 2 ? [x, y, z] : [x, y], list: l }; },
      * sum(a) { return arr(one('sum', a)).reduce((s, x) => bin('+', s, x), 0); }, * abs(a) { const v = one('abs', a); return isF(v) ? new Fl(Math.abs(v.v)) : Math.abs(v); },
      * max(a) { const l = a.length === 1 ? arr(a[0]) : a; if (!l.length) err('ValueError', 'max() iterable argument is empty'); return l.reduce((m, x) => (less('>', x, m) ? x : m)); }, * min(a) { const l = a.length === 1 ? arr(a[0]) : a; if (!l.length) err('ValueError', 'min() iterable argument is empty'); return l.reduce((m, x) => (less('<', x, m) ? x : m)); },
      * round(a) { const x = num(a[0]), d = a[1]; if (d === undefined) { const r = Math.round(x); return Math.abs(x % 1) === 0.5 ? 2 * Math.round(x / 2) : r; } return isF(a[0]) ? new Fl(Number(x.toFixed(d))) : a[0]; }, * sorted(a) { return [...arr(a[0])].sort((x, y) => (less('<', x, y) ? -1 : less('<', y, x) ? 1 : 0)); }, * list(a) { return a.length ? [...arr(a[0])] : []; }, * type(a) { return `<class '${type(a[0])}'>`; },
    };
    const M = {
      str: { lower: (s) => s.toLowerCase(), upper: (s) => s.toUpperCase(), strip: (s) => s.trim(), isdigit: (s) => /^\d+$/.test(s), index: (s, x) => { const i = s.indexOf(x); return i < 0 ? err('ValueError', 'substring not found') : i; }, find: (s, x) => s.indexOf(x), count: (s, x) => s.split(x).length - 1, replace: (s, a, b) => s.split(a).join(b), split: (s, x) => (x === undefined ? s.trim().split(/\s+/).filter(Boolean) : s.split(x)), startswith: (s, x) => s.startsWith(x), endswith: (s, x) => s.endsWith(x), title: (s) => s.toLowerCase().replace(/[a-z]+/g, (w) => w[0].toUpperCase() + w.slice(1)), join: (s, l) => arr(l).join(s) },
      list: { append: (l, x) => { l.push(x); return null; }, index: (l, x) => { const i = l.findIndex((y) => same(x, y)); return i < 0 ? err('ValueError', `${repr(x)} is not in list`) : i; }, count: (l, x) => l.filter((y) => same(x, y)).length, pop: (l) => (l.length ? l.pop() : err('IndexError', 'pop from empty list')), remove: (l, x) => { const i = l.findIndex((y) => same(x, y)); if (i < 0) err('ValueError', 'list.remove(x): x not in list'); l.splice(i, 1); return null; }, sort: (l) => { l.sort((x, y) => (less('<', x, y) ? -1 : less('<', y, x) ? 1 : 0)); return null; }, reverse: (l) => { l.reverse(); return null; } },
    };
    function at(o, i) { if (typeof o !== 'string' && !Array.isArray(o)) err('TypeError', `'${type(o)}' object is not subscriptable`); if (typeof i !== 'number') err('TypeError', typeof o === 'string' ? `string indices must be integers, not '${type(i)}'` : `list indices must be integers or slices, not ${type(i)}`); const n = i < 0 ? i + o.length : i; if (n < 0 || n >= o.length) err('IndexError', `${typeof o === 'string' ? 'string' : 'list'} index out of range`); return n; }
    function* ev(x, env) {
      switch (x.e) {
        case 'lit': return x.v; case 'list': { const l = []; for (const y of x.a) l.push(yield* ev(y, env)); return l; }
        case 'name': if (env.has(x.v)) return env.get(x.v); if (env.names?.has(x.v)) err('UnboundLocalError', `cannot access local variable '${x.v}' where it is not associated with a value`); if (globals.has(x.v)) return globals.get(x.v); if (Object.hasOwn(B, x.v)) return { name: x.v, own: B[x.v] }; return err('NameError', `name '${x.v}' is not defined`);
        case 'neg': { const v = yield* ev(x.a, env); return isF(v) ? new Fl(-v.v) : isN(v) ? 0 - Number(v) : err('TypeError', `bad operand type for unary -: '${type(v)}'`); }
        case 'not': return !truth(yield* ev(x.a, env)); case 'and': { const a = yield* ev(x.a, env); return truth(a) ? yield* ev(x.b, env) : a; } case 'or': { const a = yield* ev(x.a, env); return truth(a) ? a : yield* ev(x.b, env); }
        case 'bin': { const a = yield* ev(x.a, env); return bin(x.o, a, yield* ev(x.b, env)); }
        case 'cmp': { let a = yield* ev(x.a, env); for (const [o, y] of x.l) { const b = yield* ev(y, env); const has = () => (typeof b === 'string' ? (typeof a === 'string' ? b.includes(a) : err('TypeError', `'in <string>' requires string as left operand, not ${type(a)}`)) : isN(b) || b === null ? err('TypeError', `argument of type '${type(b)}' is not iterable`) : arr(b).some((z) => same(a, z))); if (!(o === '==' ? same(a, b) : o === '!=' ? !same(a, b) : o === 'in' ? has() : o === 'not in' ? !has() : less(o, a, b))) return false; a = b; } return true; }
        case 'index': { const o = yield* ev(x.o, env), i = yield* ev(x.a, env); return o[at(o, i)]; }
        case 'slice': { const o = yield* ev(x.o, env), a = x.a ? yield* ev(x.a, env) : 0, b = x.b ? yield* ev(x.b, env) : o.length; return o.slice(a, b); }
        case 'attr': return err('AttributeError', `use ${x.v}() with brackets`);
        case 'call': {
          if (x.f.e === 'attr') { const o = yield* ev(x.f.o, env), a = []; for (const y of x.a) a.push(yield* ev(y, env)); const m = M[type(o)]; if (!m || !Object.hasOwn(m, x.f.v)) err('AttributeError', `'${type(o)}' object has no attribute '${x.f.v}'`); return m[x.f.v](o, ...a); }
          const f = yield* ev(x.f, env), a = [], kw = {}; for (const y of x.a) if (y.kw) kw[y.kw] = yield* ev(y.x, env); else a.push(yield* ev(y, env));
          if (f?.own) return yield* f.own(a, kw); if (!f?.def) err('TypeError', `'${type(f)}' object is not callable`);
          const d = f.def, miss = d.a.slice(a.length); if (miss.length) err('TypeError', `${d.v}() missing ${miss.length} required positional argument${miss.length > 1 ? 's' : ''}: ${miss.map((m) => `'${m}'`).join(' and ')}`); if (a.length > d.a.length) err('TypeError', `${d.v}() takes ${d.a.length} positional argument${d.a.length === 1 ? '' : 's'} but ${a.length} ${a.length === 1 ? 'was' : 'were'} given`);
          if (++depth > 200) err('RecursionError', 'maximum recursion depth exceeded'); const back = line, inner = new Map(d.a.map((k, i) => [k, a[i]])); inner.names = f.names; const r = yield* go(d.b, inner); depth--; line = back; return r?.ret ?? null;
        }
      }
      return err('SyntaxError', 'invalid syntax');
    }
    const assigned = (b, s = new Set()) => { b.forEach((x) => { if (x.s === 'set' && x.to.e === 'name') s.add(x.to.v); if (x.s === 'for') s.add(x.v); if (x.b && x.s !== 'def') assigned(x.b, s); x.parts?.forEach((q) => assigned(q[1], s)); if (x.other) assigned(x.other, s); }); return s; };
    function* go(b, env) {
      for (const s of b) {
        line = s.n; yield { line, env };
        if (s.s === 'expr') yield* ev(s.x, env);
        else if (s.s === 'set') { const v = yield* ev(s.x, env); if (s.to.e === 'name') env.set(s.to.v, v); else { const o = yield* ev(s.to.o, env), i = yield* ev(s.to.a, env); if (typeof o === 'string') err('TypeError', "'str' object does not support item assignment"); o[at(o, i)] = v; } }
        else if (s.s === 'if') { let done = false; for (const [c, body, n] of s.parts) { if (n !== s.n) { line = n; yield { line, env }; } if (truth(yield* ev(c, env))) { done = true; const r = yield* go(body, env); if (r) return r; break; } } if (!done && s.other) { const r = yield* go(s.other, env); if (r) return r; } }
        else if (s.s === 'while') { while (truth(yield* ev(s.c, env))) { const r = yield* go(s.b, env); if (r?.brk) break; if (r?.ret !== undefined) return r; line = s.n; yield { line, env }; } }
        else if (s.s === 'for') { const l = arr(yield* ev(s.c, env)); for (let i = 0; i < l.length; i++) { env.set(s.v, l[i]); const r = yield* go(s.b, env); if (r?.brk) break; if (r?.ret !== undefined) return r; line = s.n; yield { line, env }; } }
        else if (s.s === 'def') env.set(s.v, { name: s.v, def: s, names: new Set([...assigned(s.b)].filter((k) => !s.a.includes(k))) });
        else if (s.s === 'return') return { ret: s.x ? yield* ev(s.x, env) : null }; else if (s.s === 'break') return { brk: true }; else if (s.s === 'continue') return { cont: true };
      }
      return null;
    }
    const r = yield* go(ast, globals); void r;
  }
  // Runs to the end with the answers in typed. shown: only what print shows. all: also the questions and the answers.
  function all(src, typed = [], limit = 20000) {
    let shown = '', full = '', steps = 0, i = 0; const seen = new Set(), out = (extra) => ({ shown, all: full, seen, steps, ...extra });
    const g2 = run(src, { shown: (t) => { shown += t; full += t; } });
    try { for (let r = g2.next(); !r.done;) { if (++steps > limit) return out({ never: true }); if (r.value.ask !== undefined) { full += r.value.ask; if (i >= typed.length) return out({ waits: true }); full += `${typed[i]}\n`; r = g2.next(typed[i++]); } else { seen.add(r.value.line); r = g2.next(); } } return out({ left: typed.length - i }); } catch (e) { if (e instanceof PyError) return out({ error: e }); if (e instanceof RangeError) return out({ error: new PyError('RecursionError', 'maximum recursion depth exceeded', 0) }); throw e; }
  }
  return { parse, run, all, str, repr, type };
})();

// ---------------------------------------------------------------- on the page
const KEYWORD = /^(if|elif|else|while|for|in|def|return|and|or|not|True|False|None|break|continue)$/;
function pyLine(s) { // one line of a program with its colours
  const out = []; let m;
  while (s) { if ((m = /^("[^"]*"?|'[^']*'?)/.exec(s))) out.push(h('span.ps', {}, m[0])); else if ((m = /^#.*/.exec(s))) out.push(h('span.pc', {}, m[0])); else if ((m = /^[A-Za-z_]\w*/.exec(s))) out.push(KEYWORD.test(m[0]) ? h('span.pk', {}, m[0]) : m[0]); else m = [s[0]], out.push(s[0]); s = s.slice(m[0].length); }
  return out;
}
const pyCode = (code) => h('ol.py', { 'aria-label': 'Python program' }, code.split('\n').map((l) => h('li', {}, h('code', {}, l ? pyLine(l) : ' '))));
const NOTES = { NameError: 'Python does not know this name. Look at capital letters and quote marks.', IndentationError: 'Look at the spaces at the beginning of the lines. Lines that belong to the line above need four.', TypeError: 'Two things do not fit together, such as a number and a string.', ValueError: 'The value has the right kind, but Python cannot use it here.', IndexError: 'There is nothing in this place.', ZeroDivisionError: 'Nobody can divide by 0.', AttributeError: 'Look at the word after the dot.' };
const pyNote = (e) => NOTES[e.kind] || (/closed|unterminated/.test(e.message) ? 'Something was opened and not closed: a quote mark or a bracket.' : /expected ':'/.test(e.message) ? 'A colon is missing at the end of the line.' : /==/.test(e.message) ? 'One = stores something. Two, ==, ask if two things are equal.' : 'Python cannot read this line. Look at every sign.');
const pyFault = (e) => h('div.fault', {}, h('b', {}, `Line ${e.line}`), h('br'), `${e.kind}: ${e.message}`, h('p', {}, pyNote(e)));
const showValue = (v) => (Py.type(v) === 'function' ? 'steps with a name' : Py.repr(v));
// A program with Run and Step. edit: the student may change it. onend(result, code) runs when the program is over.
function pyBox({ code, first, edit = true, step = true, onend, label = 'Your program', typed }) {
  const nums = h('div.gut', { 'aria-hidden': 'true' }), area = edit ? h('textarea', { spellcheck: false, autocapitalize: 'off', autocomplete: 'off', wrap: 'off', 'aria-label': label }) : null, shut = h('div'), screen = h('div.screen', { role: 'log', 'aria-live': 'polite', 'aria-label': 'Screen' }), vars = h('div.vars'), bar = h('div.btns');
  let gen = null, timer = 0; const e = h('div.pybox');
  const text = () => (edit ? area.value : code), clean = () => text().replace(/\s+$/, '');
  const lines = (at, cls) => { if (edit) nums.replaceChildren(...text().split('\n').map((_, i) => h(`span${i + 1 === at ? cls : ''}`, {}, i + 1))); else shut.querySelectorAll('li').forEach((l, i) => { l.className = i + 1 === at ? cls.slice(1) : ''; }); };
  const size = () => { if (edit) area.rows = Math.max(3, text().split('\n').length); };
  if (edit) {
    area.value = first ?? code; area.addEventListener('input', () => { size(); halt(); });
    area.addEventListener('keydown', (k) => { // Enter keeps the spaces of the line above, and adds four after a colon
      const a = area.selectionStart, before = area.value.slice(0, a), line = before.slice(before.lastIndexOf('\n') + 1);
      if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); put(`\n${/^ */.exec(line)[0]}${/:\s*$/.test(line) ? '    ' : ''}`); }
      if (k.key === 'Backspace' && a === area.selectionEnd && /^( {4})+$/.test(line)) { k.preventDefault(); area.setRangeText('', a - 4, a, 'end'); size(); halt(); }
    });
  } else shut.append(pyCode(code));
  function put(t) { area.setRangeText(t, area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); }
  const out = (t, cls) => { const last = screen.lastChild; if (!cls && last?.className === 'o') last.textContent += t; else screen.append(h(`span.${cls || 'o'}`, {}, t)); screen.scrollTop = screen.scrollHeight; };
  function halt() { clearTimeout(timer); stops.delete(halt); gen = null; lines(0, ''); vars.replaceChildren(); draw(false); }
  function draw(stepping) { bar.replaceChildren(...[btn('Run', () => start(false), '.main'), step ? btn(stepping ? 'Next line' : 'Step by step', () => (stepping ? advance() : start(true))) : null, edit ? btn('Start again', () => { area.value = code; size(); halt(); screen.replaceChildren(); }) : null].filter(Boolean)); }
  let result, slow, answers;
  function finish(extra) { Object.assign(result, extra); const r = result; gen = null; stops.delete(halt); draw(false); if (r.error) { screen.append(pyFault(r.error)); lines(r.error.line, '.bad'); } else { lines(0, ''); if (r.never) screen.append(h('div.fault', {}, h('b', {}, 'Stopped after 20,000 steps'), h('p', {}, 'This program may never stop by itself. What has to change inside the loop?'))); else if (slow) screen.append(h('div.over', {}, 'The program is over.')); } onend?.(r, clean()); }
  function start(s) { clearTimeout(timer); slow = s; answers = [...(typed || [])]; screen.replaceChildren(); vars.replaceChildren(); result = { shown: '', typed: [], steps: 0, seen: new Set() }; stops.add(halt); gen = Py.run(clean(), { shown: (t) => { result.shown += t; out(t); } }); next(); if (s && gen) draw(true); }
  function next(value) {
    try {
      for (let r = gen.next(value); ; r = gen.next()) {
        if (r.done) return finish({});
        if (r.value.ask !== undefined) return ask(r.value.ask);
        result.seen.add(r.value.line); if (++result.steps > 20000) return finish({ never: true });
        if (slow) { lines(r.value.line, '.now'); const v = [...r.value.env].filter(([, x]) => Py.type(x) !== 'function'); vars.replaceChildren(...(v.length ? [h('span.lab', {}, 'In the variables now: '), ...v.map(([k, x]) => h('span.box', {}, k, ' ', h('b', {}, showValue(x))))] : [h('span.lab', {}, 'No variables yet.')])); return; }
      }
    } catch (x) { if (x instanceof PyError) return finish({ error: x }); if (x instanceof RangeError) return finish({ error: new PyError('RecursionError', 'maximum recursion depth exceeded', 1) }); throw x; }
  }
  const advance = () => { if (screen.querySelector('form')) screen.querySelector('input').focus(); else if (gen) next(); };
  function ask(q) {
    out(q); const give = (v) => { out(`${v}\n`, 'typed'); result.typed.push(v); next(v); };
    if (answers.length) return give(answers.shift());
    const i = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, 'aria-label': q || 'Type your answer' }), f = h('form', { onsubmit: (ev) => { ev.preventDefault(); if (!gen) return; const v = i.value; f.remove(); give(v); } }, i, h('button', {}, 'Enter')); screen.append(f); i.focus({ preventScroll: true });
  }
  Object.defineProperty(e, 'code', { get: clean, set: (v) => { code = v; if (edit) { area.value = v; size(); } else shut.replaceChildren(pyCode(v)); halt(); screen.replaceChildren(); } });
  e.append(edit ? h('div.edit2', {}, nums, area) : shut, bar, vars, h('div.labelled', {}, h('span.lab', {}, 'Screen'), screen)); size(); lines(0, ''); draw(false); return e;
}
// Small programs to write or to mend, one after another. Each has { t, code, tests: [{ typed, want }], need, why }. want is the text on the screen, or a function that says if a result is right.
// also: [{ swap: [[old, new], ...], want }] runs the same program again with other values, so that only a program that works them out is right.
// old is a piece of the starting program. Spaces and the kind of quote marks do not matter. If it is gone, the student hears x.leave.
const pieceOf = (s, flags = 'g') => new RegExp((/^\w/.test(s) ? '\\b' : '') + (s.match(/"[^"]*"|\w+|\S/g) || []).map((t) => (t[0] === '"' ? `["']${t.slice(1, -1).replace(/[^\w\s]/g, '\\$&')}["']` : t.replace(/\W/g, '\\$&'))).join('[ \\t]*') + (/\w$/.test(s) ? '(?![\\w.])' : ''), flags);
function otherValues(x, code) {
  for (const a of x.also || []) {
    let c = code; for (const [from, to] of a.swap) { if (!pieceOf(from).test(c)) return x.leave || `Leave ${from} in the program as it was. Something else is wrong.`; c = c.replace(pieceOf(from), () => to); }
    const r = Py.all(c), clean = (s) => s.split('\n').map((l) => l.trimEnd()).join('\n').trim(), saw = r.error ? `stops in line ${r.error.line}` : r.never ? 'does not stop' : `shows ${clean(r.shown).replace(/\n/g, ' / ') || 'nothing'}`;
    if (r.error || r.never || r.waits || clean(r.shown) !== a.want) return `It is right with these values. Now we tried ${a.swap.map((s) => s[1]).join(' and ')}. It should show ${a.want.replace(/\n/g, ' / ')}, but your program ${saw}. Let Python work it out from what is in the program.`;
  }
  return null;
}
function challenges(work, api, list) {
  const solved = new Set(), drafts = new Map(); let now = null;
  const area = h('div'), nav = list.length > 1 ? h('div.seg', { role: 'group', 'aria-label': 'Tasks' }) : null; if (nav) work.append(nav); work.append(area);
  const tidy = (s) => s.split('\n').map((l) => l.trimEnd()).join('\n').trim();
  function open(k) {
    if (now) drafts.set(now.k, now.box.code);
    const x = list[k], out = h('div'), box = pyBox({ code: x.code, first: drafts.get(k) }); now = { k, box }; api.say('');
    nav?.replaceChildren(...list.map((_, i) => h('button', { type: 'button', 'aria-pressed': i === k, onclick: () => open(i) }, `Task ${i + 1}${solved.has(i) ? ' ✓' : ''}`)));
    const check = () => {
      const code = box.code, rows = [], plain = x.tests.every((t) => !t.typed?.length); let bad = 0, fault = null;
      for (const t of x.tests) { const r = Py.all(code, t.typed || []); fault ||= r.error; const ok = !r.error && !r.never && !r.waits && (typeof t.want === 'function' ? t.want(r) : tidy(r.shown) === tidy(t.want)); if (!ok) bad++; const saw = r.error ? `Error in line ${r.error.line}: ${r.error.kind}` : r.never ? 'It does not stop' : r.waits ? 'It asks once more' : tidy(r.shown) || 'nothing'; const tr = h('tr', {}, plain ? null : h('td', {}, t.typed.map((v) => (v === '' ? 'only Enter' : v.trim() === v ? v : `“${v}”`)).join(', then ')), h('td.scr', {}, t.goal || (typeof t.want === 'string' ? tidy(t.want) : '')), h('td.scr', {}, saw), h('td', {}, ok ? '✓' : '✗')); if (!ok) tr.className = 'miss'; rows.push(tr); }
      out.replaceChildren(table([...(plain ? [] : ['Typed']), 'It should show', 'It shows', ''], rows));
      if (bad) return api.no(fault ? `Python stops in line ${fault.line}. ${pyNote(fault)}` : x.hint || 'Look at the first red row. Run the program step by step with it.');
      const more = otherValues(x, code) || x.need?.(code); if (more) return api.no(more);
      solved.add(k); nav?.children[k].replaceChildren(`Task ${k + 1} ✓`); const left = list.length - solved.size;
      if (left) { api.say(`${x.why} ${left === 1 ? 'One more task.' : `${left} more tasks.`}`, 'good'); if (k + 1 < list.length) out.append(row(btn('Next task', () => open(k + 1), '.main'))); } else api.win(x.why);
    };
    area.replaceChildren(...[x.t].flat().map((p) => (typeof p === 'string' ? h('p', {}, p) : p)), box, row(btn('Check', check, '.main')), out);
  }
  open(0);
}
// Be the computer: type what a program shows. make() gives { code, hint, why, typed, q }.
function showsWhat(work, api, make, { goal = 3 } = {}) {
  const area = h('div'); let streak = 0; work.append(area);
  function fresh() {
    const x = make(), want = Py.all(x.code, x.typed).shown.trim(), ans = h('textarea.ans', { rows: 3, cols: 24, spellcheck: false, autocapitalize: 'off', 'aria-label': 'What the screen shows' }), look = h('div'); let missed = false;
    const tidy = (s) => s.split('\n').map((l) => l.trim().replace(/\s+/g, ' ')).filter(Boolean).join('\n');
    area.replaceChildren(pyCode(x.code), x.q ? h('p', {}, x.q) : '', labelled('What appears on the screen? Use one line for each line on the screen.', ans), row(btn('Check', () => {
      if (!ans.value.trim()) return api.no('Type what you think. You can try again.');
      if (tidy(ans.value) === tidy(want)) { if (!missed) streak++; const w = `Yes. ${x.why || ''}`; streak >= goal ? api.win(`${w} That is ${streak} in a row.`) : api.say(missed ? `${w} Now another one.` : `${w} ${goal - streak} more in a row.`, 'good'); return fresh(); }
      missed = true; streak = 0; api.no(tidy(ans.value).toLowerCase() === tidy(want).toLowerCase() ? 'Very close. For Python, small letters and capital letters are different.' : x.hint || 'Put your finger on line 1, and write down every value. Or let the program run step by step.');
      if (!look.firstChild) look.append(btn('Run it step by step', () => look.replaceChildren(pyBox({ code: x.code, edit: false, typed: x.typed }))));
    }, '.main'), btn('Another program', () => { api.say(''); fresh(); })), look);
  }
  fresh();
}
