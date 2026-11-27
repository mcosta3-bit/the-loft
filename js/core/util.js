/* The Loft — shared utilities. Plain browser JS (also runs under JXA for tests). */
(function (root) {
  var LOFT = root.LOFT = root.LOFT || {};
  LOFT.skills = LOFT.skills || [];
  LOFT.skillById = LOFT.skillById || {};

  LOFT.registerSkill = function (s) {
    if (!s || !s.id || typeof s.gen !== 'function') throw new Error('registerSkill: id and gen required');
    if (LOFT.skillById[s.id]) throw new Error('registerSkill: duplicate id ' + s.id);
    s.tags = s.tags || [];
    s.prereqs = s.prereqs || [];
    LOFT.skills.push(s);
    LOFT.skillById[s.id] = s;
    return s;
  };

  var U = LOFT.util = {};

  /* ---------- random ---------- */
  U.makeRng = function (seed) {
    var a = (seed >>> 0) || 0x9e3779b9;
    var rng = {
      next: function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      }
    };
    return rng;
  };
  U.randInt = function (rng, lo, hi) { return lo + Math.floor(rng.next() * (hi - lo + 1)); };
  U.randIntNZ = function (rng, lo, hi) { var v = 0; var guard = 0; while (v === 0 && guard++ < 50) v = U.randInt(rng, lo, hi); return v || 1; };
  U.pick = function (rng, arr) { return arr[Math.floor(rng.next() * arr.length)]; };
  U.shuffle = function (rng, arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng.next() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  U.chance = function (rng, p) { return rng.next() < p; };
  U.gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; };
  U.lcm = function (a, b) { return Math.abs(a * b) / U.gcd(a, b); };
  U.round = function (n, places) { var p = Math.pow(10, places == null ? 2 : places); return Math.round(n * p) / p; };

  /* ---------- number formatting ---------- */
  U.fmt = function (n) {
    if (typeof n === 'string') return n;
    if (n === null || n === undefined || isNaN(n)) return 'NaN';
    var r = Math.round(n * 10000) / 10000;
    if (Object.is(r, -0)) r = 0;
    var s = String(r);
    if (s.indexOf('e') >= 0) s = r.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    return s;
  };
  U.money = function (n) {
    var neg = n < 0; n = Math.abs(n);
    var s = (Math.round(n * 100) / 100).toFixed(2);
    s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + '$' + s;
  };
  U.commas = function (n) { return U.fmt(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  // fraction as TeX, simplified; integer when d | n.  frac(-3, 6) -> "-\frac{1}{2}"
  U.frac = function (n, d) {
    if (d === 0) return 'undefined';
    if (d < 0) { n = -n; d = -d; }
    var g = U.gcd(n, d); n /= g; d /= g;
    if (d === 1) return U.fmt(n);
    return (n < 0 ? '-' : '') + '\\frac{' + Math.abs(n) + '}{' + d + '}';
  };
  // plain-text fraction for answer.value strings: fracPlain(-3,6) -> "-1/2"
  U.fracPlain = function (n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = U.gcd(n, d); n /= g; d /= g;
    if (d === 1) return U.fmt(n);
    return n + '/' + d;
  };
  U.mixed = function (n, d) {
    var sign = n < 0 ? '-' : ''; n = Math.abs(n);
    var w = Math.floor(n / d), r = n % d;
    if (r === 0) return sign + w;
    if (w === 0) return sign + U.frac(r, d);
    return sign + w + U.frac(r, d);
  };
  // "3x", "-x", "x", "0" ; c may be a TeX string (used verbatim)
  U.coef = function (c, v) {
    v = v || '';
    if (typeof c === 'string') return c + v;
    if (c === 0) return '0';
    if (!v) return U.fmt(c);
    if (c === 1) return v;
    if (c === -1) return '-' + v;
    return U.fmt(c) + v;
  };
  // sum of terms: [{c, v}] ; c number or TeX string; v TeX like 'x', 'x^2', ''
  U.poly = function (terms) {
    var out = '';
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i]; var c = t.c, v = t.v || '';
      if (c === 0 || c === '0') continue;
      var neg, body;
      if (typeof c === 'string') { neg = c.charAt(0) === '-'; body = (neg ? c.slice(1) : c) + v; }
      else { neg = c < 0; body = U.coef(Math.abs(c), v); }
      if (out === '') out = (neg ? '-' : '') + body;
      else out += (neg ? ' - ' : ' + ') + body;
    }
    return out === '' ? '0' : out;
  };
  // linear(a,b,'x') -> "3x + 5"
  U.linear = function (a, b, v) { return U.poly([{ c: a, v: v || 'x' }, { c: b, v: '' }]); };
  // "(-3)" for negatives (substitution display), "3" otherwise
  U.paren = function (n) { return n < 0 ? '(' + U.fmt(n) + ')' : U.fmt(n); };
  U.tex = function (s) { return '\\(' + s + '\\)'; };
  U.dtex = function (s) { return '\\[' + s + '\\]'; };
  // plain calculator syntax -> TeX (for displaying canonical expression answers)
  U.plainToTex = function (s) {
    var out = String(s)
      .replace(/\*/g, ' \\cdot ')
      .replace(/\^(-?\d+)/g, '^{$1}')
      .replace(/sqrt\(([^()]+)\)/g, '\\sqrt{$1}')
      .replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ')
      .replace(/\bpi\b/g, '\\pi ');
    // a/b -> \frac{a}{b} where each side is a number, a variable (with optional power/coefficient) or a parenthesised group
    // numerator may carry a coefficient (3x/4); the denominator is a bare number, a single variable or a group,
    // because a/b binds left to right: 1/2x means (1/2)·x
    var num = '(?:\\([^()]*\\)|-?\\d*\\.?\\d*[a-zA-Z](?:\\^\\{-?\\d+\\})?|-?\\d*\\.?\\d+)';
    var den = '(?:\\([^()]*\\)|[a-zA-Z](?:\\^\\{-?\\d+\\})?|\\d*\\.?\\d+)';
    var re = new RegExp('(^|[^\\w)}])(' + num + ')\\s*\\/\\s*(' + den + ')', 'g');
    var strip = function (t) { return /^\(.*\)$/.test(t) ? t.slice(1, -1) : t; };
    for (var i = 0; i < 3; i++) out = out.replace(re, function (m, pre, a, b) { var neg = a.charAt(0) === '-' && !/^\(/.test(a); return pre + (neg ? '-' : '') + '\\frac{' + strip(neg ? a.slice(1) : a) + '}{' + strip(b) + '}'; });
    return out;
  };
  // 0.6667 -> \frac{2}{3} when the number is (very nearly) a fraction with a small denominator; else fmt
  U.niceNumber = function (n) {
    if (typeof n !== 'number' || !isFinite(n)) return U.fmt(n);
    if (Number.isInteger(n) || Math.abs(n * 100 - Math.round(n * 100)) < 1e-9) return U.fmt(n);
    for (var d = 2; d <= 400; d++) { var num = Math.round(n * d); if (Math.abs(num / d - n) < 1e-9) return U.frac(num, d); }
    return U.fmt(n);
  };
  U.ordinal = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  U.pluralize = function (n, word, plural) { return n === 1 ? word : (plural || word + 's'); };
  U.names = ['Maya', 'Jordan', 'Priya', 'Leo', 'Zoe', 'Aiden', 'Sofia', 'Noah', 'Kai', 'Ava', 'Mateo', 'Nina', 'Eli', 'Harper', 'Sam', 'Riley', 'Diego', 'Lucy', 'Omar', 'Mia'];
  U.name = function (rng) { return U.pick(rng, U.names); };

  /* ---------- expression parsing & evaluation ---------- */
  function tokenize(src) {
    var s = String(src)
      .replace(/−|–|—/g, '-').replace(/×|·|⋅/g, '*').replace(/÷/g, '/')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt')
      .replace(/\\cdot/g, '*').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '(($1)/($2))')
      .replace(/\\left|\\right/g, '').replace(/\\sqrt\{([^}]*)\}/g, 'sqrt($1)')
      .replace(/\\pi/g, 'pi').replace(/[{]/g, '(').replace(/[}]/g, ')')
      .replace(/\s+/g, '');
    var toks = [], i = 0;
    while (i < s.length) {
      var ch = s[i];
      if (/[0-9.]/.test(ch)) {
        var j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        var numStr = s.slice(i, j);
        if ((numStr.match(/\./g) || []).length > 1) return null;
        toks.push({ t: 'num', v: parseFloat(numStr) }); i = j; continue;
      }
      if (/[a-zA-Z]/.test(ch)) {
        if (s.substr(i, 4) === 'sqrt') { toks.push({ t: 'fn', v: 'sqrt' }); i += 4; continue; }
        if (s.substr(i, 2) === 'pi') { toks.push({ t: 'num', v: Math.PI, sym: 'pi' }); i += 2; continue; }
        if (s.substr(i, 3) === 'abs') { toks.push({ t: 'fn', v: 'abs' }); i += 3; continue; }
        toks.push({ t: 'var', v: ch }); i++; continue;
      }
      if ('+-*/^()'.indexOf(ch) >= 0) { toks.push({ t: 'op', v: ch }); i++; continue; }
      if (ch === '|') { toks.push({ t: 'op', v: '|' }); i++; continue; }
      return null; // unknown character
    }
    return toks;
  }
  // recursive descent -> evaluator closure
  function parse(toks) {
    var pos = 0, absDepth = 0;
    function peek() { return toks[pos]; }
    function eat(t, v) { var k = toks[pos]; if (k && k.t === t && (v === undefined || k.v === v)) { pos++; return k; } return null; }
    function expr() {
      var left = term();
      while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        var op = eat('op').v; var right = term();
        left = (function (l, r, o) { return function (env) { return o === '+' ? l(env) + r(env) : l(env) - r(env); }; })(left, right, op);
      }
      return left;
    }
    function startsAtom(k) { return k && (k.t === 'num' || k.t === 'var' || k.t === 'fn' || (k.t === 'op' && (k.v === '(' || k.v === '|'))); }
    function term() {
      var left = unary();
      for (;;) {
        var k = peek();
        if (k && k.t === 'op' && (k.v === '*' || k.v === '/')) {
          var op = eat('op').v; var right = unary();
          left = (function (l, r, o) { return function (env) { return o === '*' ? l(env) * r(env) : l(env) / r(env); }; })(left, right, op);
        } else if (startsAtom(k) && !(k.t === 'op' && k.v === '|' && absDepth > 0)) {
          // implicit multiplication: 3x, 2(x+1), (x+1)(x-2), x y
          var r2 = unary();
          left = (function (l, r) { return function (env) { return l(env) * r(env); }; })(left, r2);
        } else break;
      }
      return left;
    }
    function unary() {
      if (eat('op', '-')) { var u = unary(); return function (env) { return -u(env); }; }
      if (eat('op', '+')) return unary();
      return power();
    }
    function power() {
      var base = atom();
      if (eat('op', '^')) { var ex = unary(); return function (env) { return Math.pow(base(env), ex(env)); }; }
      return base;
    }
    function atom() {
      var k = peek();
      if (!k) throw new Error('unexpected end');
      if (k.t === 'num') { pos++; return function () { return k.v; }; }
      if (k.t === 'var') { pos++; return function (env) { if (!(k.v in env)) throw new Error('unknown var ' + k.v); return env[k.v]; }; }
      if (k.t === 'fn') {
        pos++;
        var arg;
        if (eat('op', '(')) { arg = expr(); if (!eat('op', ')')) throw new Error('missing )'); }
        else arg = unary();
        if (k.v === 'sqrt') return function (env) { return Math.sqrt(arg(env)); };
        if (k.v === 'abs') return function (env) { return Math.abs(arg(env)); };
      }
      if (k.t === 'op' && k.v === '(') { pos++; var e = expr(); if (!eat('op', ')')) throw new Error('missing )'); return e; }
      if (k.t === 'op' && k.v === '|') { pos++; absDepth++; var e2 = expr(); absDepth--; if (!eat('op', '|')) throw new Error('missing |'); return function (env) { return Math.abs(e2(env)); }; }
      throw new Error('unexpected token ' + k.v);
    }
    var fn = expr();
    if (pos !== toks.length) throw new Error('trailing tokens');
    return fn;
  }
  U.compileExpr = function (src) {
    var toks = tokenize(src);
    if (!toks || !toks.length) return null;
    try { return parse(toks); } catch (e) { return null; }
  };
  U.exprVars = function (src) {
    var toks = tokenize(src) || []; var vs = {};
    toks.forEach(function (k) { if (k.t === 'var') vs[k.v] = true; });
    return Object.keys(vs).sort();
  };
  U.evalExpr = function (src, env) {
    var f = U.compileExpr(src); if (!f) return NaN;
    try { return f(env || {}); } catch (e) { return NaN; }
  };
  // numeric equivalence at sample points
  U.exprEquivalent = function (a, b, vars) {
    var fa = U.compileExpr(a), fb = U.compileExpr(b);
    if (!fa || !fb) return false;
    vars = vars || U.exprVars(a);
    var extra = U.exprVars(b).filter(function (v) { return vars.indexOf(v) < 0; });
    if (extra.length) return false;
    var rng = U.makeRng(12345), ok = 0;
    for (var i = 0; i < 12; i++) {
      var env = {}; vars.forEach(function (v) { env[v] = (rng.next() * 8 - 4) + 0.137 * (i + 1); });
      var va, vb;
      try { va = fa(env); vb = fb(env); } catch (e) { continue; }
      if (!isFinite(va) || !isFinite(vb)) continue;
      if (Math.abs(va - vb) > 1e-6 * (1 + Math.abs(va))) return false;
      ok++;
    }
    return ok >= 5;
  };

  /* ---------- parsing user answers ---------- */
  U.parseNumber = function (str) {
    if (typeof str === 'number') return str;
    if (str == null) return NaN;
    var s = String(str).trim().replace(/−|–/g, '-').replace(/[$,]/g, '').replace(/\s*%$/, '');
    s = s.replace(/^[a-zA-Z]\s*=\s*/, '');            // "x = 5"
    s = s.replace(/\s*(cm|mm|m|km|in|ft|yd|mi|units?|sq|square|cubic|degrees?|°)[\s\d²³\^]*$/i, '').trim();
    if (s === '') return NaN;
    var m;
    if ((m = s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/))) {           // mixed number
      var sign = m[1] === '-' ? -1 : 1; var d = parseInt(m[4], 10); if (!d) return NaN;
      return sign * (parseInt(m[2], 10) + parseInt(m[3], 10) / d);
    }
    if ((m = s.match(/^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)$/))) {         // fraction
      var den = parseFloat(m[2]); if (!den) return NaN; return parseFloat(m[1]) / den;
    }
    if (/^-?\d*\.?\d+(e-?\d+)?$/i.test(s)) return parseFloat(s);
    if (/^-?\d*\.?\d+\s*[x×*]\s*10\s*\^\s*\(?-?\d+\)?$/i.test(s)) {    // scientific notation
      var parts = s.split(/[x×*]/i); var exm = parts[1].match(/10\s*\^\s*\(?(-?\d+)/);
      return parseFloat(parts[0]) * Math.pow(10, parseInt(exm[1], 10));
    }
    // last resort: evaluate as a constant expression (sqrt(16), 3^2, (2+3)/5)
    if (!/[a-zA-Z]/.test(s.replace(/sqrt|pi/g, ''))) { var v = U.evalExpr(s, {}); return isFinite(v) ? v : NaN; }
    return NaN;
  };
  U.parsePoint = function (str) {
    var s = String(str).replace(/[()\[\]]/g, '').trim();
    var parts = s.split(/[,;]/); if (parts.length !== 2) return null;
    var x = U.parseNumber(parts[0]), y = U.parseNumber(parts[1]);
    if (isNaN(x) || isNaN(y)) return null;
    return [x, y];
  };
  // -> {v:'x', op:'>', value:5}  (variable on the left)
  U.parseInequality = function (str) {
    var s = String(str).replace(/\s+/g, '').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/−/g, '-');
    var m = s.match(/^(.+?)(<=|>=|<|>)(.+)$/); if (!m) return null;
    var flip = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
    var left = m[1], op = m[2], right = m[3], v, val;
    if (/^[a-zA-Z]$/.test(left)) { v = left; val = U.parseNumber(right); }
    else if (/^[a-zA-Z]$/.test(right)) { v = right; val = U.parseNumber(left); op = flip[op]; }
    else return null;
    if (isNaN(val)) return null;
    return { v: v, op: op, value: val };
  };
  U.fmtInequality = function (ineq) { return ineq.v + ' ' + ineq.op.replace('<=', '≤').replace('>=', '≥') + ' ' + U.fmt(ineq.value); };

  function numTol(answer) {
    if (answer.tolerance != null) return answer.tolerance;
    return Number.isInteger(answer.value) ? 1e-9 : 0.011;
  }
  function roughlyShorter(user, canon) {
    var u = String(user).replace(/\s+/g, ''), c = String(canon).replace(/\s+/g, '');
    if (/\(/.test(u) && !/\(/.test(c)) return false;
    var ops = function (s) { return (s.replace(/^-/, '').match(/[+\-]/g) || []).length; };
    return ops(u) <= ops(c) && u.length <= c.length + 3;
  }
  // -> { correct: bool, nudge?: 'simplify'|'format'|'empty', value?: parsed }
  U.checkAnswer = function (answer, input) {
    if (input == null) return { correct: false };
    var raw = String(input).trim();
    if (raw === '') return { correct: false, nudge: 'empty' };
    switch (answer.type) {
      case 'numeric': {
        var v = U.parseNumber(raw);
        if (isNaN(v)) return { correct: false, nudge: 'format' };
        var ok = Math.abs(v - answer.value) <= numTol(answer);
        var fm = raw.replace(/\s+/g, '').match(/^(-?\d+)\/(\d+)$/);
        if (ok && fm && U.gcd(parseInt(fm[1], 10), parseInt(fm[2], 10)) > 1) return { correct: false, nudge: 'simplify', value: v };
        return { correct: ok, value: v };
      }
      case 'expression': {
        var vars = answer.vars || U.exprVars(answer.value);
        if (!U.compileExpr(raw)) return { correct: false, nudge: 'format' };
        var eq = U.exprEquivalent(answer.value, raw, vars);
        if (eq && answer.mustSimplify !== false && !roughlyShorter(raw, answer.value)) return { correct: false, nudge: 'simplify', value: raw };
        return { correct: eq, value: raw };
      }
      case 'choice': {
        var idx = parseInt(raw, 10);
        return { correct: idx === answer.correct, value: idx };
      }
      case 'point': {
        var p = U.parsePoint(raw); if (!p) return { correct: false, nudge: 'format' };
        return { correct: Math.abs(p[0] - answer.value[0]) < 1e-6 && Math.abs(p[1] - answer.value[1]) < 1e-6, value: p };
      }
      case 'inequality': {
        var a = U.parseInequality(answer.value), u = U.parseInequality(raw);
        if (!u) return { correct: false, nudge: 'format' };
        return { correct: !!a && u.v === a.v && u.op === a.op && Math.abs(u.value - a.value) < 0.011, value: u };
      }
      case 'text': {
        var norm = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); };
        var ok = answer.accept.some(function (t) { return norm(t) === norm(raw); });
        return { correct: ok, value: raw };
      }
    }
    return { correct: false };
  };
  // does user input match a trap? trap.match is same kind as answer.value
  U.matchesTrap = function (answer, trap, input) {
    var raw = String(input).trim();
    switch (answer.type) {
      case 'numeric': { var v = U.parseNumber(raw); return !isNaN(v) && Math.abs(v - trap.match) <= Math.max(numTol(answer), 1e-9); }
      case 'expression': return U.exprEquivalent(String(trap.match), raw, answer.vars || U.exprVars(answer.value));
      case 'choice': return parseInt(raw, 10) === trap.match;
      case 'point': { var p = U.parsePoint(raw); return !!p && Math.abs(p[0] - trap.match[0]) < 1e-6 && Math.abs(p[1] - trap.match[1]) < 1e-6; }
      case 'inequality': { var a = U.parseInequality(trap.match), u = U.parseInequality(raw); return !!a && !!u && a.v === u.v && a.op === u.op && Math.abs(a.value - u.value) < 0.011; }
      case 'text': return String(trap.match).toLowerCase().replace(/[^a-z0-9]/g, '') === raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    }
    return false;
  };
  // canonical text form of an answer (for self-tests and for showing "the answer was …")
  U.answerText = function (answer) {
    switch (answer.type) {
      case 'numeric': return U.fmt(answer.value);
      case 'expression': return String(answer.value);
      case 'choice': return String(answer.correct);
      case 'point': return '(' + U.fmt(answer.value[0]) + ', ' + U.fmt(answer.value[1]) + ')';
      case 'inequality': return String(answer.value);
      case 'text': return answer.accept[0];
    }
    return '';
  };
  U.answerDisplay = function (answer) {
    switch (answer.type) {
      case 'numeric': return U.tex((answer.label ? answer.label + ' ' : '') + U.niceNumber(answer.value)) + (answer.unit ? ' ' + answer.unit : '');
      case 'expression': return U.tex((answer.label ? answer.label + ' ' : '') + U.plainToTex(answer.value));
      case 'choice': return answer.options[answer.correct];
      case 'point': return U.tex('(' + U.fmt(answer.value[0]) + ',\\ ' + U.fmt(answer.value[1]) + ')');
      case 'inequality': return U.tex(U.plainToTex(answer.value));
      case 'text': return answer.accept[0];
    }
    return '';
  };

  /* ---------- SVG helpers ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // Coordinate grid. opts: {min,max,size, points:[{x,y,label,color,open}], lines:[{m,b,color}|{x:a}|{y:c}],
  //   segments:[[x1,y1,x2,y2,color]], polygons:[{pts:[[x,y],...],color,labels:['A','B'...]}], labelEvery}
  U.svgGrid = function (o) {
    o = o || {}; var min = o.min == null ? -10 : o.min, max = o.max == null ? 10 : o.max;
    var size = o.size || 260, pad = 14, w = size, h = size;
    var n = max - min, cell = (size - 2 * pad) / n;
    var X = function (x) { return pad + (x - min) * cell; }, Y = function (y) { return pad + (max - y) * cell; };
    var s = '<svg class="fig grid" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="coordinate grid">';
    s += '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="var(--fig-bg,#fff)" rx="10"/>';
    for (var i = min; i <= max; i++) {
      s += '<line x1="' + X(i) + '" y1="' + Y(min) + '" x2="' + X(i) + '" y2="' + Y(max) + '" stroke="var(--fig-grid,#e3e6ee)" stroke-width="1"/>';
      s += '<line x1="' + X(min) + '" y1="' + Y(i) + '" x2="' + X(max) + '" y2="' + Y(i) + '" stroke="var(--fig-grid,#e3e6ee)" stroke-width="1"/>';
    }
    if (min <= 0 && max >= 0) {
      s += '<line x1="' + X(min) + '" y1="' + Y(0) + '" x2="' + X(max) + '" y2="' + Y(0) + '" stroke="var(--fig-axis,#555)" stroke-width="1.5"/>';
      s += '<line x1="' + X(0) + '" y1="' + Y(min) + '" x2="' + X(0) + '" y2="' + Y(max) + '" stroke="var(--fig-axis,#555)" stroke-width="1.5"/>';
    }
    var every = o.labelEvery || (n > 12 ? 5 : (n > 8 ? 2 : 1));
    var ax = Math.min(Math.max(0, min), max), ay = ax;
    for (var k = min; k <= max; k++) {
      if (k === 0 || k % every !== 0) continue;
      s += '<text x="' + X(k) + '" y="' + (Y(ay) + 11) + '" font-size="8" text-anchor="middle" fill="var(--fig-text,#666)">' + k + '</text>';
      s += '<text x="' + (X(ax) - 4) + '" y="' + (Y(k) + 3) + '" font-size="8" text-anchor="end" fill="var(--fig-text,#666)">' + k + '</text>';
    }
    (o.lines || []).forEach(function (L) {
      var c = L.color || 'var(--fig-accent,#4f6df5)';
      if (L.x != null) s += '<line x1="' + X(L.x) + '" y1="' + Y(min) + '" x2="' + X(L.x) + '" y2="' + Y(max) + '" stroke="' + c + '" stroke-width="2.2"/>';
      else if (L.y != null && L.m == null) s += '<line x1="' + X(min) + '" y1="' + Y(L.y) + '" x2="' + X(max) + '" y2="' + Y(L.y) + '" stroke="' + c + '" stroke-width="2.2"/>';
      else {
        var pts = [];
        var y1 = L.m * min + L.b, y2 = L.m * max + L.b;
        if (y1 >= min && y1 <= max) pts.push([min, y1]);
        if (y2 >= min && y2 <= max) pts.push([max, y2]);
        if (L.m !== 0) { var xa = (min - L.b) / L.m, xb = (max - L.b) / L.m; if (xa > min && xa < max) pts.push([xa, min]); if (xb > min && xb < max) pts.push([xb, max]); }
        if (pts.length >= 2) s += '<line x1="' + X(pts[0][0]) + '" y1="' + Y(pts[0][1]) + '" x2="' + X(pts[1][0]) + '" y2="' + Y(pts[1][1]) + '" stroke="' + c + '" stroke-width="2.2"/>';
      }
    });
    (o.segments || []).forEach(function (g) {
      s += '<line x1="' + X(g[0]) + '" y1="' + Y(g[1]) + '" x2="' + X(g[2]) + '" y2="' + Y(g[3]) + '" stroke="' + (g[4] || 'var(--fig-accent,#4f6df5)') + '" stroke-width="2.2"/>';
    });
    (o.polygons || []).forEach(function (P) {
      var c = P.color || 'var(--fig-accent,#4f6df5)';
      s += '<polygon points="' + P.pts.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') + '" fill="' + c + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="2"/>';
      (P.labels || []).forEach(function (lab, i) { var p = P.pts[i]; if (!p) return; s += '<text x="' + (X(p[0]) + 5) + '" y="' + (Y(p[1]) - 5) + '" font-size="10" font-weight="700" fill="' + c + '">' + esc(lab) + '</text>'; });
    });
    (o.points || []).forEach(function (p) {
      var c = p.color || 'var(--fig-point,#e0457b)';
      s += '<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="4.5" fill="' + (p.open ? 'var(--fig-bg,#fff)' : c) + '" stroke="' + c + '" stroke-width="2"/>';
      if (p.label) s += '<text x="' + (X(p.x) + 7) + '" y="' + (Y(p.y) - 6) + '" font-size="10" font-weight="700" fill="' + c + '">' + esc(p.label) + '</text>';
    });
    s += '</svg>';
    return s;
  };
  // Number line. opts: {min,max,step, points:[{x,open,color,label}], rays:[{from,dir:'left'|'right',open,color}], width}
  U.svgNumberLine = function (o) {
    o = o || {}; var min = o.min == null ? -10 : o.min, max = o.max == null ? 10 : o.max, step = o.step || 1;
    var w = o.width || 320, h = 54, pad = 18;
    var X = function (x) { return pad + (x - min) / (max - min) * (w - 2 * pad); }, y = 28;
    var s = '<svg class="fig numline" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="number line">';
    s += '<line x1="4" y1="' + y + '" x2="' + (w - 4) + '" y2="' + y + '" stroke="var(--fig-axis,#555)" stroke-width="2"/>';
    s += '<polygon points="' + (w - 4) + ',' + y + ' ' + (w - 11) + ',' + (y - 4) + ' ' + (w - 11) + ',' + (y + 4) + '" fill="var(--fig-axis,#555)"/>';
    s += '<polygon points="4,' + y + ' 11,' + (y - 4) + ' 11,' + (y + 4) + '" fill="var(--fig-axis,#555)"/>';
    for (var v = min; v <= max + 1e-9; v += step) {
      s += '<line x1="' + X(v) + '" y1="' + (y - 5) + '" x2="' + X(v) + '" y2="' + (y + 5) + '" stroke="var(--fig-axis,#555)" stroke-width="1.5"/>';
      s += '<text x="' + X(v) + '" y="' + (y + 18) + '" font-size="10" text-anchor="middle" fill="var(--fig-text,#666)">' + U.fmt(v) + '</text>';
    }
    (o.rays || []).forEach(function (r) {
      var c = r.color || 'var(--fig-accent,#4f6df5)';
      var x2 = r.dir === 'left' ? 6 : w - 6;
      s += '<line x1="' + X(r.from) + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + c + '" stroke-width="5" stroke-linecap="round" opacity="0.85"/>';
      s += '<circle cx="' + X(r.from) + '" cy="' + y + '" r="6" fill="' + (r.open ? 'var(--fig-bg,#fff)' : c) + '" stroke="' + c + '" stroke-width="2.5"/>';
    });
    (o.points || []).forEach(function (p) {
      var c = p.color || 'var(--fig-point,#e0457b)';
      s += '<circle cx="' + X(p.x) + '" cy="' + y + '" r="5.5" fill="' + (p.open ? 'var(--fig-bg,#fff)' : c) + '" stroke="' + c + '" stroke-width="2.5"/>';
      if (p.label) s += '<text x="' + X(p.x) + '" y="' + (y - 10) + '" font-size="10" font-weight="700" text-anchor="middle" fill="' + c + '">' + esc(p.label) + '</text>';
    });
    s += '</svg>';
    return s;
  };
  U.esc = esc;
})(typeof window !== 'undefined' ? window : this);
