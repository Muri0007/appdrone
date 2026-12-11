// Motor mínimo de fórmulas do Excel (as funções usadas pela calculadora)
const Engine = (function () {
  const ERR = (c) => ({ err: c });
  const isErr = (v) => v && typeof v === 'object' && !Array.isArray(v) && 'err' in v;
  const colNum = (s) => { let n = 0; for (const ch of s) n = n * 26 + ch.charCodeAt(0) - 64; return n; };
  const colName = (n) => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26 | 0; } return s; };

  // ---------- tokenizer ----------
  function tokenize(src) {
    const t = []; let i = 0; const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === ' ') { i++; continue; }
      if (c === '"') {
        let j = i + 1, s = '';
        while (j < n) { if (src[j] === '"') { if (src[j + 1] === '"') { s += '"'; j += 2; continue; } break; } s += src[j++]; }
        t.push({ k: 'str', v: s }); i = j + 1; continue;
      }
      if (/[0-9.]/.test(c)) {
        const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(src.slice(i));
        t.push({ k: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
      }
      if (c === "'" || /[A-Za-z_$À-ÿ]/.test(c)) {
        let sheet = null, j = i;
        if (c === "'") {
          let k = i + 1, s = '';
          while (k < n) { if (src[k] === "'") { if (src[k + 1] === "'") { s += "'"; k += 2; continue; } break; } s += src[k++]; }
          if (src[k + 1] === '!') { sheet = s; j = k + 2; } else { throw new Error('ref ' + src); }
        }
        const m = /^(\$?[A-Za-z]{1,3}\$?\d+)(:\$?[A-Za-z]{1,3}\$?\d+)?/.exec(src.slice(j));
        if (m && !/^[A-Za-z]+\(/.test(src.slice(j))) {
          t.push({ k: 'ref', sheet, a: m[1].replace(/\$/g, ''), b: m[2] ? m[2].slice(1).replace(/\$/g, '') : null });
          i = j + m[0].length; continue;
        }
        const f = /^[A-Za-z][A-Za-z0-9_.]*/.exec(src.slice(j));
        if (f) {
          const nm = f[0].toUpperCase(); const after = src[j + f[0].length];
          if (after === '(') { t.push({ k: 'fn', v: nm }); i = j + f[0].length + 1; t.push({ k: 'lp' }); continue; }
          if (nm === 'TRUE' || nm === 'FALSE') { t.push({ k: 'bool', v: nm === 'TRUE' }); i = j + f[0].length; continue; }
        }
        throw new Error('token ' + src.slice(i, i + 20));
      }
      const two = src.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '<>') { t.push({ k: 'op', v: two }); i += 2; continue; }
      if ('+-*/^&=<>%'.includes(c)) { t.push({ k: 'op', v: c }); i++; continue; }
      if (c === '(') { t.push({ k: 'lp' }); i++; continue; }
      if (c === ')') { t.push({ k: 'rp' }); i++; continue; }
      if (c === ',' || c === ';') { t.push({ k: 'cm' }); i++; continue; }
      throw new Error('char ' + c + ' in ' + src);
    }
    return t;
  }

  // ---------- parser (precedência do Excel) ----------
  function parse(src) {
    const t = tokenize(src); let p = 0;
    const peek = () => t[p], next = () => t[p++];
    const isOp = (v) => t[p] && t[p].k === 'op' && (Array.isArray(v) ? v.includes(t[p].v) : t[p].v === v);
    function cmp() { let l = cat(); while (isOp(['=', '<>', '<', '>', '<=', '>='])) { const o = next().v; l = { t: 'bin', o, l, r: cat() }; } return l; }
    function cat() { let l = add(); while (isOp('&')) { next(); l = { t: 'bin', o: '&', l, r: add() }; } return l; }
    function add() { let l = mul(); while (isOp(['+', '-'])) { const o = next().v; l = { t: 'bin', o, l, r: mul() }; } return l; }
    function mul() { let l = pow(); while (isOp(['*', '/'])) { const o = next().v; l = { t: 'bin', o, l, r: pow() }; } return l; }
    function pow() { let l = unary(); while (isOp('^')) { next(); l = { t: 'bin', o: '^', l, r: unary() }; } return l; }
    function unary() {
      if (isOp(['-', '+'])) { const o = next().v; const e = unary(); return o === '-' ? { t: 'neg', e } : e; }
      let e = prim(); while (isOp('%')) { next(); e = { t: 'bin', o: '/', l: e, r: { t: 'num', v: 100 } }; } return e;
    }
    function prim() {
      const k = next();
      if (!k) throw new Error('fim inesperado');
      if (k.k === 'num') return { t: 'num', v: k.v };
      if (k.k === 'str') return { t: 'str', v: k.v };
      if (k.k === 'bool') return { t: 'bool', v: k.v };
      if (k.k === 'ref') return { t: 'ref', sheet: k.sheet, a: k.a, b: k.b };
      if (k.k === 'lp') { const e = cmp(); if (next().k !== 'rp') throw new Error('paren'); return e; }
      if (k.k === 'fn') {
        next(); // lp
        const args = [];
        if (t[p].k === 'rp') { next(); return { t: 'fn', n: k.v, args }; }
        for (;;) { args.push(t[p].k === 'cm' ? { t: 'empty' } : cmp()); const x = next(); if (x.k === 'rp') break; if (x.k !== 'cm') throw new Error('arg'); }
        return { t: 'fn', n: k.v, args };
      }
      throw new Error('prim ' + JSON.stringify(k));
    }
    const ast = cmp();
    if (p < t.length) throw new Error('sobra ' + JSON.stringify(t[p]));
    return ast;
  }

  // ---------- modelo ----------
  function create(model) {
    const cells = new Map(); // "Sheet!A1" -> {v,f,ast}
    const overrides = new Map();
    for (const sh of model.sheets) for (const c of sh.cells) {
      const key = sh.name + '!' + c.a;
      const o = { sheet: sh.name, a: c.a };
      if ('f' in c) { o.f = c.f; o.ast = null; } else if ('v' in c) o.v = c.v;
      cells.set(key, o);
    }
    let cache = new Map(), busy = new Set();

    function raw(sheet, a) {
      const key = sheet + '!' + a; const c = cells.get(key);
      if (!c) return null;
      if (c.f === undefined) return c.v === undefined ? null : c.v;
      if (cache.has(key)) return cache.get(key);
      if (busy.has(key)) return ERR('#CIRC!');
      busy.add(key);
      let v;
      try { if (!c.ast) c.ast = parse(c.f); v = evalNode(c.ast, sheet); if (Array.isArray(v)) v = v[0][0]; if (v === undefined) v = null; }
      catch (e) { v = ERR('#NOME?'); if (typeof console !== 'undefined') console.warn(key, e.message); }
      busy.delete(key); cache.set(key, v); return v;
    }
    function range(sheet, a, b) {
      const m1 = /^([A-Z]+)(\d+)$/.exec(a), m2 = /^([A-Z]+)(\d+)$/.exec(b);
      const c1 = colNum(m1[1]), c2 = colNum(m2[1]), r1 = +m1[2], r2 = +m2[2];
      const out = [];
      for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
        const row = [];
        for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) row.push(raw(sheet, colName(c) + r));
        out.push(row);
      }
      return out;
    }
    const num = (v) => {
      if (isErr(v)) return v;
      if (v === null || v === undefined || v === '') return v === '' ? ERR('#VALOR!') : 0;
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (typeof v === 'number') return v;
      const x = Number(String(v).replace(',', '.')); return isNaN(x) ? ERR('#VALOR!') : x;
    };
    const txt = (v) => v === null || v === undefined ? '' : typeof v === 'boolean' ? (v ? 'VERDADEIRO' : 'FALSO') : typeof v === 'number' ? String(+v.toPrecision(15)) : String(v);
    const truthy = (v) => { if (isErr(v)) return v; if (typeof v === 'string') return ERR('#VALOR!'); return !!v; };
    const mapArr = (a, b, f) => {
      const A = Array.isArray(a), B = Array.isArray(b);
      if (!A && !B) return f(a, b);
      const ra = A ? a.length : b.length, ca = A ? a[0].length : b[0].length;
      const out = [];
      for (let i = 0; i < ra; i++) { const row = []; for (let j = 0; j < ca; j++) row.push(f(A ? a[i][j] : a, B ? b[i][j] : b)); out.push(row); }
      return out;
    };
    function compare(o, x, y) {
      if (isErr(x)) return x; if (isErr(y)) return y;
      const norm = (v, other) => v === null ? (typeof other === 'string' ? '' : typeof other === 'boolean' ? false : 0) : v;
      x = norm(x, y); y = norm(y, x);
      const ty = (v) => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
      let c;
      if (ty(x) !== ty(y)) c = ty(x) - ty(y);
      else if (typeof x === 'string') { const a = x.toLowerCase(), b = y.toLowerCase(); c = a < b ? -1 : a > b ? 1 : 0; }
      else c = x < y ? -1 : x > y ? 1 : 0;
      switch (o) { case '=': return c === 0; case '<>': return c !== 0; case '<': return c < 0; case '>': return c > 0; case '<=': return c <= 0; case '>=': return c >= 0; }
    }
    function binop(o, x, y) {
      if (['=', '<>', '<', '>', '<=', '>='].includes(o)) return compare(o, x, y);
      if (o === '&') { if (isErr(x)) return x; if (isErr(y)) return y; return txt(x) + txt(y); }
      const a = num(x), b = num(y);
      if (isErr(a)) return a; if (isErr(b)) return b;
      switch (o) {
        case '+': return a + b; case '-': return a - b; case '*': return a * b;
        case '/': return b === 0 ? ERR('#DIV/0!') : a / b;
        case '^': return Math.pow(a, b);
      }
    }
    const flat = (args, onlyNum = true) => {
      const out = [];
      for (const a of args) {
        if (Array.isArray(a)) { for (const r of a) for (const v of r) { if (isErr(v)) return v; if (typeof v === 'number') out.push(v); else if (!onlyNum) out.push(v); } }
        else { if (isErr(a)) return a; if (a === null) continue; const n = num(a); if (isErr(n)) return n; out.push(n); }
      }
      return out;
    };
    function matcher(crit) {
      if (typeof crit === 'string') {
        const m = /^(<=|>=|<>|<|>|=)(.*)$/.exec(crit);
        if (m) {
          const rhs = m[2] === '' ? '' : (isNaN(Number(m[2])) ? m[2] : Number(m[2]));
          return (v) => v !== null && v !== undefined && typeof v === typeof rhs ? compare(m[1], v, rhs) === true : (m[1] === '<>' ? true : false);
        }
        const lc = crit.toLowerCase();
        if (crit !== '' && !isNaN(Number(crit))) { const nn = Number(crit); return (v) => v === nn; }
        return (v) => (v === null ? '' : typeof v === 'string' ? v.toLowerCase() : null) === lc;
      }
      if (crit === null) return (v) => v === null;
      return (v) => v === crit;
    }
    const cellsOf = (a) => Array.isArray(a) ? a.flat() : [a];
    const round = (x, d, up) => {
      const f = Math.pow(10, d); const s = Math.sign(x), ax = Math.abs(x) * f;
      return s * (up ? Math.ceil(ax - 1e-9) : Math.round(ax + 1e-9)) / f;
    };
    const lazy = new Set(['IF', 'IFERROR']);
    const FN = {
      SUM: (a) => { const v = flat(a); return isErr(v) ? v : v.reduce((x, y) => x + y, 0); },
      MAX: (a) => { const v = flat(a); return isErr(v) ? v : v.length ? Math.max(...v) : 0; },
      MIN: (a) => { const v = flat(a); return isErr(v) ? v : v.length ? Math.min(...v) : 0; },
      OR: (a) => { for (const x of a) for (const v of cellsOf(x)) { if (isErr(v)) return v; if (v === null || typeof v === 'string') continue; if (v) return true; } return false; },
      AVERAGE: (a) => { const v = flat(a); return isErr(v) ? v : v.length ? v.reduce((x, y) => x + y, 0) / v.length : ERR('#DIV/0!'); },
      COUNT: (a) => { let n = 0; for (const x of a) for (const v of cellsOf(x)) if (typeof v === 'number') n++; return n; },
      ABS: (a) => { const x = num(a[0]); return isErr(x) ? x : Math.abs(x); },
      AND: (a) => { for (const x of a) for (const v of cellsOf(x)) { if (isErr(v)) return v; if (v === null || typeof v === 'string') continue; if (!v) return false; } return true; },
      FIXED: (a) => { const x = num(a[0]); const d = a[1] === undefined ? 2 : num(a[1]); return isErr(x) ? x : x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); },
      N: (a) => { const v = a[0]; return typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 1 : 0) : isErr(v) ? v : 0; },
      ISNUMBER: (a) => typeof a[0] === 'number',
      LEFT: (a) => { const n = a[1] === undefined ? 1 : num(a[1]); return txt(a[0]).slice(0, n); },
      SEARCH: (a) => { const i = txt(a[1]).toLowerCase().indexOf(txt(a[0]).toLowerCase()); return i < 0 ? ERR('#VALOR!') : i + 1; },
      ROUND: (a) => { const x = num(a[0]), d = num(a[1]); return isErr(x) ? x : isErr(d) ? d : round(x, d, false); },
      ROUNDUP: (a) => { const x = num(a[0]), d = num(a[1]); return isErr(x) ? x : isErr(d) ? d : round(x, d, true); },
      COUNTIF: (a) => { const m = matcher(a[1]); return cellsOf(a[0]).filter(m).length; },
      SUMIF: (a) => {
        const m = matcher(a[1]); const r = cellsOf(a[0]); const s = a[2] ? cellsOf(a[2]) : r; let t = 0;
        r.forEach((v, i) => { if (m(v) && typeof s[i] === 'number') t += s[i]; }); return t;
      },
      SUMIFS: (a) => {
        const s = cellsOf(a[0]); const ms = []; for (let i = 1; i < a.length; i += 2) ms.push([cellsOf(a[i]), matcher(a[i + 1])]);
        let t = 0; s.forEach((v, i) => { if (typeof v === 'number' && ms.every(([r, m]) => m(r[i]))) t += v; }); return t;
      },
      SUMPRODUCT: (a) => {
        const arrs = a.map((x) => Array.isArray(x) ? x.flat() : [x]); let t = 0;
        for (let i = 0; i < arrs[0].length; i++) { let p = 1; for (const r of arrs) { const v = r[i]; if (isErr(v)) return v; p *= typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 1 : 0) : 0; } t += p; }
        return t;
      },
    };
    function evalNode(n, sheet) {
      switch (n.t) {
        case 'num': case 'str': case 'bool': return n.v;
        case 'empty': return null;
        case 'ref': { const sh = n.sheet || sheet; return n.b ? range(sh, n.a, n.b) : raw(sh, n.a); }
        case 'neg': { const v = evalNode(n.e, sheet); if (Array.isArray(v)) return v.map(r => r.map(x => { const y = num(x); return isErr(y) ? y : -y; })); const x = num(v); return isErr(x) ? x : -x; }
        case 'bin': { const l = evalNode(n.l, sheet), r = evalNode(n.r, sheet); return mapArr(l, r, (x, y) => binop(n.o, x, y)); }
        case 'fn': {
          if (n.n === 'IF') {
            const c = truthy(evalNode(n.args[0], sheet)); if (isErr(c)) return c;
            const br = c ? n.args[1] : n.args[2];
            if (!br) return c ? true : false; const v = evalNode(br, sheet); return v === null ? 0 : v;
          }
          if (n.n === 'IFERROR') { const v = evalNode(n.args[0], sheet); return isErr(v) ? evalNode(n.args[1], sheet) : v; }
          const f = FN[n.n]; if (!f) return ERR('#NOME?');
          return f(n.args.map((x) => evalNode(x, sheet)));
        }
      }
    }
    return {
      get: raw,
      evalF(sheet, f) { try { let v = evalNode(parse(f), sheet); if (Array.isArray(v)) v = v[0][0]; return v; } catch (e) { return null; } },
      set(sheet, a, v) { const k = sheet + '!' + a; const c = cells.get(k) || { sheet, a }; c.v = v; cells.set(k, c); cache = new Map(); },
      recalc() { cache = new Map(); },
      isErr, formulaKeys: () => [...cells.entries()].filter(([, c]) => c.f !== undefined).map(([k]) => k),
      colName, colNum,
    };
  }
  return { create, isErr, colName, colNum };
})();
if (typeof module !== 'undefined') module.exports = Engine;
