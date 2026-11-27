/* The Loft — Unit 5 (expressions & equations) and Unit 6 (inequalities). Plain browser JS. */
(function () {
  var U = LOFT.util, T = U.tex, fmt = U.fmt;
  var VARS = ['x', 'n', 't', 'm', 'k'];
  function V(rng) { return U.pick(rng, VARS); }
  function ri(rng, lo, hi) { return U.randInt(rng, lo, hi); }
  function rnz(rng, lo, hi) { return U.randIntNZ(rng, lo, hi); }
  function pick(rng, a) { return U.pick(rng, a); }
  function chance(rng, p) { return U.chance(rng, p); }

  /* ---- rationals {n,d} ---- */
  function Q(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = U.gcd(n, d); return { n: n / g, d: d / g }; }
  function qAdd(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qSub(a, b) { return qAdd(a, qNeg(b)); }
  function qMul(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qNeg(a) { return Q(-a.n, a.d); }
  function qVal(a) { return a.n / a.d; }
  function qIsInt(a) { return a.d === 1; }
  function shortDec(a) { return 100 % a.d === 0; }
  function qTex(a, dec) { return qIsInt(a) ? fmt(a.n) : (dec && shortDec(a) ? fmt(qVal(a)) : U.frac(a.n, a.d)); }
  function qPlain(a, dec) { return qIsInt(a) ? fmt(a.n) : (dec && shortDec(a) ? fmt(qVal(a)) : U.fracPlain(a.n, a.d)); }
  function qParen(a, dec) { var s = qTex(a, dec); return a.n < 0 ? '(' + s + ')' : s; }
  // terms: [{q, v}] -> TeX / plain polynomial
  function texPoly(terms, dec) {
    return U.poly(terms.map(function (t) { var q = t.q; return { c: qIsInt(q) ? q.n : (dec ? qVal(q) : U.frac(q.n, q.d)), v: t.v || '' }; }));
  }
  function plainPoly(terms, dec) {
    var out = '';
    terms.forEach(function (t) {
      var q = t.q, v = t.v || ''; if (q.n === 0) return;
      var neg = q.n < 0, a = Q(Math.abs(q.n), q.d);
      var body = (v && a.n === 1 && a.d === 1) ? v : qPlain(a, dec) + v;
      if (out === '') out = (neg ? '-' : '') + body; else out += (neg ? ' - ' : ' + ') + body;
    });
    return out === '' ? '0' : out;
  }
  function I(n) { return Q(n, 1); }
  var OPTEX = { '<': '\\lt', '>': '\\gt', '<=': '\\le', '>=': '\\ge' }, FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
  var OPWORD = { '<': 'less than', '>': 'greater than', '<=': 'less than or equal to', '>=': 'greater than or equal to' };
  function cv(n, v) { var s = U.coef(n, v); return n < 0 ? '(' + s + ')' : s; }
  function nice(x) { return U.round(x, 4); }

  /* ---- trap hygiene: drop traps equal to the answer, duplicates, unparsable; cap at 4 ---- */
  function cleanTraps(answer, traps) {
    var out = [], seen = [];
    traps.forEach(function (t) {
      if (!t || t.match == null || !t.note) return;
      var m = String(t.match);
      if (answer.type === 'numeric') { if (typeof t.match !== 'number' || !isFinite(t.match)) return; t.match = nice(t.match); m = String(t.match); }
      if (answer.type === 'expression' && (!U.compileExpr(m) || U.exprEquivalent(answer.value, m))) return;
      if (answer.type === 'inequality' && !U.parseInequality(m)) return;
      if (U.checkAnswer(answer, m).correct) return;
      for (var i = 0; i < seen.length; i++) if (U.matchesTrap(answer, { match: seen[i] }, m)) return;
      seen.push(t.match); out.push(t);
    });
    return out.slice(0, 4);
  }
  function trap(match, tag, note) { return { match: match, tag: tag, note: note }; }
  function stepsOl(lines) { return '<ol class="work">' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol>'; }
  function stepOptions(n) { var o = []; for (var i = 1; i <= n; i++) o.push('Step ' + i); return o; }
  function fineNote(extra) { return 'That step is fine — ' + extra; }

  /* =====================================================================
     1. expr.simplify
     ===================================================================== */
  function simplifyPack(v, terms, origTex, origPlain, dec, trapList, hints, steps) {
    var ansPlain = plainPoly(terms, dec), ansTex = texPoly(terms, dec);
    var answer = { type: 'expression', value: ansPlain, vars: [v], mustSimplify: true };
    var tv = 2; var orig = U.evalExpr(origPlain, (function () { var e = {}; e[v] = tv; return e; })());
    return {
      prompt: 'Simplify: ' + T(origTex) + '<br><small>Write your answer with like terms combined, e.g. ' + T('4' + v + ' - 7') + '.</small>',
      answer: answer,
      traps: cleanTraps(answer, trapList),
      hints: hints,
      steps: steps.concat(['Simplified: ' + T(ansTex)]),
      check: 'Test with ' + T(v + ' = ' + tv) + ': the original ' + T(origTex) + ' equals ' + T(fmt(orig)) + '. Your simplified expression should give ' + T(fmt(orig)) + ' too.'
    };
  }

  function genSimplify(d, rng) {
    var v = V(rng), kind;
    if (d === 1) kind = pick(rng, ['dist', 'combine', 'distcombine', 'dist']);
    else if (d === 2) kind = pick(rng, ['distneg', 'combine', 'distcombine', 'distneg2']);
    else kind = pick(rng, ['fracdist', 'decimals', 'fracdistcombine', 'distcombine']);
    var a, b, c, e, f, ab, ac, terms, origTex, origPlain, traps, hints, steps;

    if (kind === 'dist' || kind === 'distneg') {
      a = kind === 'dist' ? ri(rng, 2, 7) : -ri(rng, 2, 6);
      b = kind === 'dist' ? ri(rng, 1, 6) : rnz(rng, -5, 6);
      c = kind === 'dist' ? ri(rng, 1, 9) : rnz(rng, -9, 9);
      if (kind === 'distneg' && chance(rng, 0.6)) c = -Math.abs(c);
      ab = a * b; ac = a * c;
      var inner = U.linear(b, c, v);
      origTex = fmt(a) + '(' + inner + ')'; origPlain = origTex;
      terms = [{ q: I(ab), v: v }, { q: I(ac) }];
      traps = [
        trap(plainPoly([{ q: I(ab), v: v }, { q: I(c) }]), 'distribute', 'Looks like the ' + fmt(a) + ' only reached the first term. It multiplies every term inside the parentheses: ' + T(fmt(a) + ' \\cdot ' + U.paren(c) + ' = ' + fmt(ac)) + '.'),
        trap(plainPoly([{ q: I(ab), v: v }, { q: I(-ac) }]), 'sign', 'The second term’s sign slipped: ' + T(U.paren(a) + ' \\cdot ' + U.paren(c) + ' = ' + fmt(ac)) + '. A negative times a ' + (c < 0 ? 'negative is positive' : 'positive is negative') + '.'),
        trap(plainPoly([{ q: I(ab + ac), v: v }]), 'like-terms', T(fmt(ab) + v) + ' and ' + T(fmt(ac)) + ' are not like terms (one has ' + T(v) + ', one does not), so they stay separate.'),
        trap(plainPoly([{ q: I(-ab), v: v }, { q: I(ac) }]), 'sign', 'Check the first term: ' + T(U.paren(a) + ' \\cdot ' + U.paren(b) + v + ' = ' + fmt(ab) + v) + '.')
      ];
      hints = ['Distribute: the number outside multiplies every term inside the parentheses. Count the terms inside first.',
        T(U.paren(a) + ' \\cdot ' + U.paren(b) + v + ' = ' + fmt(ab) + v) + '. Now do the same with the ' + T(fmt(a)) + ' and the ' + T(U.paren(c)) + ', watching the signs.',
        T(U.paren(a) + ' \\cdot ' + U.paren(c) + ' = ' + fmt(ac)) + '. Put the two products together; they are unlike terms, so that is the final form.'];
      steps = ['Multiply the outside number by each term: ' + T(U.paren(a) + ' \\cdot ' + U.paren(b) + v + ' = ' + fmt(ab) + v) + ' and ' + T(U.paren(a) + ' \\cdot ' + U.paren(c) + ' = ' + fmt(ac)),
        'Write both products: ' + T(texPoly(terms)) + ' (unlike terms, nothing to combine)'];
      return simplifyPack(v, terms, origTex, origPlain, false, traps, hints, steps);
    }

    if (kind === 'combine') {
      var neg = d >= 2;
      a = neg ? rnz(rng, -8, 8) : ri(rng, 2, 8); c = neg ? rnz(rng, -8, 8) : ri(rng, 1, 7);
      if (a + c === 0) c += 1;
      b = neg ? rnz(rng, -9, 9) : ri(rng, 1, 9); e = neg ? rnz(rng, -9, 9) : ri(rng, 1, 9);
      if (b + e === 0) e += 1;
      var order = pick(rng, [0, 1, 2]);
      var list = order === 0 ? [{ q: I(a), v: v }, { q: I(b) }, { q: I(c), v: v }, { q: I(e) }]
        : order === 1 ? [{ q: I(b) }, { q: I(a), v: v }, { q: I(e) }, { q: I(c), v: v }]
          : [{ q: I(a), v: v }, { q: I(c), v: v }, { q: I(b) }, { q: I(e) }];
      origTex = texPoly(list); origPlain = origTex;
      terms = [{ q: I(a + c), v: v }, { q: I(b + e) }];
      traps = [
        trap(plainPoly([{ q: I(a + c + b + e), v: v }]), 'like-terms', 'Only terms with the same variable part combine. ' + T(fmt(b)) + ' and ' + T(fmt(e)) + ' are plain numbers, so they combine with each other, not with the ' + T(v) + ' terms.'),
        trap(plainPoly([{ q: I(a - c), v: v }, { q: I(b + e) }]), 'sign', 'Adding the ' + T(v) + ' coefficients: ' + T(U.paren(a) + ' + ' + U.paren(c) + ' = ' + fmt(a + c)) + '. Keep each term’s sign attached when you add.'),
        trap(plainPoly([{ q: I(a + c), v: v }, { q: I(b - e) }]), 'sign', 'For the constants: ' + T(U.paren(b) + ' + ' + U.paren(e) + ' = ' + fmt(b + e)) + '. The sign in front of a number belongs to that number.'),
        trap(plainPoly([{ q: I(a * c), v: v }, { q: I(b + e) }]), 'like-terms', 'Like terms are added, not multiplied: ' + T(fmt(a) + v + ' + ' + U.paren(c) + v + ' = ' + fmt(a + c) + v) + '.')
      ];
      hints = ['Sort the terms into two groups: the ones with ' + T(v) + ' and the plain numbers. Keep each term’s sign with it.',
        'The ' + T(v) + ' terms: ' + T(U.paren(a) + ' + ' + U.paren(c) + ' = ' + fmt(a + c)) + ', so ' + T(U.coef(a + c, v)) + '. Now the constants.',
        'Constants: ' + T(U.paren(b) + ' + ' + U.paren(e) + ' = ' + fmt(b + e)) + '. Put the two results side by side.'];
      steps = ['Group like terms: ' + T('(' + U.poly([{ c: a, v: v }, { c: c, v: v }]) + ') + (' + U.poly([{ c: b }, { c: e }]) + ')'),
        'Add the coefficients of ' + T(v) + ': ' + T(U.paren(a) + ' + ' + U.paren(c) + ' = ' + fmt(a + c)) + '; add the constants: ' + T(U.paren(b) + ' + ' + U.paren(e) + ' = ' + fmt(b + e))];
      return simplifyPack(v, terms, origTex, origPlain, false, traps, hints, steps);
    }

    if (kind === 'distcombine' || kind === 'distneg2' || kind === 'fracdistcombine') {
      var dec = false, qa;
      if (kind === 'fracdistcombine') {
        qa = pick(rng, [Q(1, 2), Q(1, 3), Q(2, 3), Q(1, 4), Q(3, 4), Q(3, 2)]);
        if (chance(rng, 0.35)) qa = qNeg(qa);
        b = qa.d * rnz(rng, -3, 3); c = qa.d * rnz(rng, -3, 3);
        e = rnz(rng, -6, 6); f = rnz(rng, -9, 9);
      } else {
        var negs = d >= 2;
        a = kind === 'distneg2' ? -ri(rng, 2, 6) : (negs ? pick(rng, [2, 3, 4, 5, 6, -2, -3, -4, -5, -6]) : ri(rng, 2, 6));
        qa = I(a);
        b = negs ? rnz(rng, -5, 5) : ri(rng, 1, 5); c = negs ? rnz(rng, -8, 8) : ri(rng, 1, 8);
        e = negs ? rnz(rng, -8, 8) : ri(rng, 1, 8); f = negs ? rnz(rng, -9, 9) : ri(rng, 1, 9);
        if (kind === 'distneg2' && chance(rng, 0.5)) f = 0;
      }
      var qab = qMul(qa, I(b)), qac = qMul(qa, I(c));
      var qA = qAdd(qab, I(e)), qB = qAdd(qac, I(f));
      if (qA.n === 0) { e += 1; qA = qAdd(qab, I(e)); }
      if (qB.n === 0) { f += 1; qB = qAdd(qac, I(f)); }
      var tail = U.poly([{ c: e, v: v }, { c: f }]);
      var aTex = qTex(qa), aPlain = qPlain(qa);
      var innerT = U.linear(b, c, v);
      var front = chance(rng, 0.5);
      origTex = front ? aTex + '(' + innerT + ') + ' + tail : tail + ' + ' + aTex + '(' + innerT + ')';
      origTex = origTex.replace('+ -', '- ');
      origPlain = (front ? aPlain + '(' + innerT + ') + ' + tail : tail + ' + ' + aPlain + '(' + innerT + ')').replace('+ -', '- ');
      terms = [{ q: qA, v: v }, { q: qB }];
      var aNeg = qa.n < 0 || c < 0;
      traps = [
        trap(plainPoly([{ q: qA, v: v }, { q: qAdd(I(c), I(f)) }]), 'distribute', 'The ' + T(aTex) + ' needs to multiply both terms inside the parentheses, including the ' + T(U.paren(c)) + ': ' + T(aTex + ' \\cdot ' + U.paren(c) + ' = ' + qTex(qac)) + '.'),
        trap(plainPoly([{ q: qA, v: v }, { q: qAdd(qNeg(qac), I(f)) }]), 'sign', 'Watch the sign when distributing: ' + T(qParen(qa) + ' \\cdot ' + U.paren(c) + ' = ' + qTex(qac)) + (aNeg ? ' — the negative has to come along for the ride.' : '.')),
        trap(plainPoly([{ q: qAdd(qab, I(-e)), v: v }, { q: qB }]), 'sign', 'Combining the ' + T(v) + ' terms: ' + T(qParen(qab) + v + ' + ' + U.paren(e) + v + ' = ' + qTex(qA) + v) + '. Each coefficient keeps its own sign.'),
        trap(plainPoly([{ q: qAdd(qA, qB), v: v }]), 'like-terms', 'After distributing you have ' + T(v) + ' terms and plain numbers. Those two kinds never merge into one term.')
      ];
      hints = ['First distribute (the outside number multiplies every term in the parentheses), then collect like terms.',
        'Distributing gives ' + T(texPoly([{ q: qab, v: v }, { q: qac }])) + '. Now rewrite the whole expression with no parentheses and circle the ' + T(v) + ' terms.',
        T(v) + ' terms: ' + T(qTex(qab) + ' + ' + U.paren(e) + ' = ' + qTex(qA)) + '. Constants: ' + T(qTex(qac) + ' + ' + U.paren(f) + ' = ' + qTex(qB)) + '.'];
      steps = ['Distribute: ' + T(aTex + '(' + innerT + ') = ' + texPoly([{ q: qab, v: v }, { q: qac }])),
        'Rewrite without parentheses: ' + T(texPoly([{ q: qab, v: v }, { q: qac }, { q: I(e), v: v }, { q: I(f) }])),
        'Combine like terms: ' + T(qTex(qab) + v + ' + ' + U.paren(e) + v + ' = ' + qTex(qA) + v) + ' and ' + T(qTex(qac) + ' + ' + U.paren(f) + ' = ' + qTex(qB))];
      return simplifyPack(v, terms, origTex, origPlain, dec, traps, hints, steps);
    }

    if (kind === 'fracdist') {
      var qf = pick(rng, [Q(1, 2), Q(1, 3), Q(2, 3), Q(1, 4), Q(3, 4), Q(1, 5)]);
      if (chance(rng, 0.3)) qf = qNeg(qf);
      b = qf.d * rnz(rng, -3, 4); c = qf.d * rnz(rng, -4, 4);
      if (chance(rng, 0.3)) c = rnz(rng, -5, 5); // sometimes a fraction constant survives
      var qb = qMul(qf, I(b)), qc = qMul(qf, I(c));
      terms = [{ q: qb, v: v }, { q: qc }];
      var fT = qTex(qf), fP = qPlain(qf);
      var innerF = U.linear(b, c, v);
      origTex = fT + '(' + innerF + ')'; origPlain = fP + '(' + innerF + ')';
      var flipped = I(qf.d * (qf.n < 0 ? -1 : 1));
      traps = [
        trap(plainPoly([{ q: qb, v: v }, { q: I(c) }]), 'distribute', 'The fraction multiplies both terms inside: ' + T(fT + ' \\cdot ' + U.paren(c) + ' = ' + qTex(qc)) + '.'),
        trap(plainPoly([{ q: qMul(flipped, I(b)), v: v }, { q: qMul(flipped, I(c)) }]), 'fraction', T(fT) + ' of ' + T(fmt(Math.abs(b)) + v) + ' means ' + T(fmt(Math.abs(b)) + v + ' \\div ' + fmt(qf.d)) + (Math.abs(qf.n) !== 1 ? ' then ' + T('\\times ' + fmt(Math.abs(qf.n))) : '') + ', not multiplying by the denominator.'),
        trap(plainPoly([{ q: qb, v: v }, { q: qNeg(qc) }]), 'sign', 'Sign check on the constant: ' + T(qParen(qf) + ' \\cdot ' + U.paren(c) + ' = ' + qTex(qc)) + '.'),
        trap(plainPoly([{ q: qAdd(qb, qc), v: v }]), 'like-terms', T(qTex(qb) + v) + ' and ' + T(qTex(qc)) + ' are unlike terms; leave them as two terms.')
      ];
      hints = ['Distribute the fraction to each term. Multiplying by ' + T(fT) + ' is the same as dividing by ' + T(fmt(qf.d)) + (Math.abs(qf.n) !== 1 ? ' and multiplying by ' + T(fmt(Math.abs(qf.n))) : '') + '.',
        T(fT + ' \\cdot ' + U.paren(b) + v + ' = ' + qTex(qb) + v) + '. Now the constant term.',
        T(fT + ' \\cdot ' + U.paren(c) + ' = ' + qTex(qc)) + '. Write both products together.'];
      steps = ['Distribute the fraction: ' + T(fT + ' \\cdot ' + U.paren(b) + v + ' = ' + qTex(qb) + v),
        'and ' + T(fT + ' \\cdot ' + U.paren(c) + ' = ' + qTex(qc)) + ', so the expression is ' + T(texPoly(terms))];
      return simplifyPack(v, terms, origTex, origPlain, false, traps, hints, steps);
    }

    // decimals: p x + q x + r (+ s)
    var p = pick(rng, [0.5, 1.5, 2.5, 0.25, 0.75, 1.2, 0.4]), q = pick(rng, [0.5, 1.5, 2.5, 0.75, 0.6, 1.8, 3.5]);
    if (chance(rng, 0.4)) q = -q;
    if (Math.abs(p + q) < 1e-9) q = q + 1;
    var r = pick(rng, [1, 2, 3, 4, 2.5, 1.5, -2, -3, -1.5]), s = chance(rng, 0.5) ? pick(rng, [1, 2, 0.5, -1, -2, -0.5]) : 0;
    if (Math.abs(r + s) < 1e-9) s = 0;
    var dt = [{ q: Q(Math.round(p * 100), 100), v: v }, { q: Q(Math.round(r * 100), 100) }, { q: Q(Math.round(q * 100), 100), v: v }];
    if (s) dt.push({ q: Q(Math.round(s * 100), 100) });
    if (chance(rng, 0.5)) dt = [dt[0], dt[2]].concat(dt.slice(1, 2), dt.slice(3));
    origTex = texPoly(dt, true); origPlain = origTex;
    var qP = Q(Math.round((p + q) * 100), 100), qR = Q(Math.round((r + s) * 100), 100);
    terms = [{ q: qP, v: v }, { q: qR }];
    traps = [
      trap(plainPoly([{ q: Q(Math.round((p + q + r + s) * 100), 100), v: v }], true), 'like-terms', 'The decimals without a ' + T(v) + ' are constants — they only combine with other constants.'),
      trap(plainPoly([{ q: Q(Math.round((p - q) * 100), 100), v: v }, { q: qR }], true), 'sign', 'Coefficients of ' + T(v) + ': ' + T(fmt(p) + ' + ' + U.paren(q) + ' = ' + fmt(p + q)) + '. Keep the sign that sits in front of each term.'),
      trap(plainPoly([{ q: Q(Math.round(p * q * 100), 100), v: v }, { q: qR }], true), 'like-terms', 'Like terms add: ' + T(fmt(p) + v + ' + ' + U.paren(q) + v + ' = ' + fmt(p + q) + v) + '. Multiplying is for distributing, not combining.'),
      trap(plainPoly([{ q: qP, v: v }, { q: Q(Math.round((r - s) * 100), 100) }], true), 'sign', 'Constants: ' + T(fmt(r) + ' + ' + U.paren(s) + ' = ' + fmt(r + s)) + '.')
    ];
    hints = ['Decimals combine just like whole numbers: line up the ' + T(v) + ' terms, then the plain numbers.',
      T(v) + ' terms: ' + T(fmt(p) + ' + ' + U.paren(q) + ' = ' + fmt(p + q)) + '. Now the constants' + (s ? '.' : ' (there is only one).'),
      'So you have ' + T(fmt(p + q) + v) + ' and ' + T(fmt(r + s)) + '. Write them as one expression.'];
    steps = ['Add the ' + T(v) + ' coefficients: ' + T(fmt(p) + ' + ' + U.paren(q) + ' = ' + fmt(p + q)),
      (s ? 'Add the constants: ' + T(fmt(r) + ' + ' + U.paren(s) + ' = ' + fmt(r + s)) : 'The only constant is ' + T(fmt(r)))];
    return simplifyPack(v, terms, origTex, origPlain, true, traps, hints, steps);
  }

  // Detective: a(bx + c) + ex + f with one planted slip
  function detSimplify(d, rng) {
    var v = V(rng);
    var a = d === 1 ? ri(rng, 2, 6) : -ri(rng, 2, 6);
    if (d === 3 && chance(rng, 0.5)) a = pick(rng, [2, 3, 4, 5, -2, -3]) ;
    var b = d === 1 ? ri(rng, 1, 5) : rnz(rng, -5, 5), c = d === 1 ? ri(rng, 1, 8) : rnz(rng, -8, 8);
    var e = d === 1 ? ri(rng, 1, 8) : rnz(rng, -8, 8), f = d === 1 ? ri(rng, 1, 9) : rnz(rng, -9, 9);
    var ab = a * b, ac = a * c;
    if (ab + e === 0) e += 1;
    if (ac + f === 0) f += 1;
    var origTex = fmt(a) + '(' + U.linear(b, c, v) + ') + ' + U.poly([{ c: e, v: v }, { c: f }]);
    origTex = origTex.replace('+ -', '- ');
    var kinds = ['dist-partial', 'dist-sign', 'combine-sign', 'combine-unlike'];
    if (d === 1) kinds = ['dist-partial', 'combine-unlike', 'combine-arith'];
    var kind = pick(rng, kinds);
    var s1ab = ab, s1ac = ac, errStep, tag, why, fix;
    if (kind === 'dist-partial') { s1ac = c; errStep = 1; tag = 'distribute'; why = 'In Step 1 the ' + T(fmt(a)) + ' was multiplied by ' + T(U.coef(b, v)) + ' but not by ' + T(U.paren(c)) + '. Distribution reaches every term inside the parentheses.'; fix = T(fmt(a) + '(' + U.linear(b, c, v) + ') = ' + U.poly([{ c: ab, v: v }, { c: ac }])); }
    else if (kind === 'dist-sign') { s1ac = -ac; errStep = 1; tag = 'sign'; why = 'In Step 1, ' + T(U.paren(a) + ' \\cdot ' + U.paren(c)) + ' should be ' + T(fmt(ac)) + ', not ' + T(fmt(-ac)) + '. The sign of the outside number has to multiply too.'; fix = T(fmt(a) + '(' + U.linear(b, c, v) + ') = ' + U.poly([{ c: ab, v: v }, { c: ac }])); }
    var l1 = U.poly([{ c: s1ab, v: v }, { c: s1ac }, { c: e, v: v }, { c: f }]);
    var l2 = '(' + U.poly([{ c: s1ab, v: v }, { c: e, v: v }]) + ') + (' + U.poly([{ c: s1ac }, { c: f }]) + ')';
    var A = s1ab + e, B = s1ac + f, l3;
    if (kind === 'combine-sign') { var wrongA = e - s1ab; if (wrongA === A) wrongA = -A; errStep = 3; tag = 'sign'; why = 'In Step 3 the ' + T(v) + ' coefficients were combined as ' + T(fmt(wrongA)) + ', but ' + T(U.paren(s1ab) + ' + ' + U.paren(e) + ' = ' + fmt(A)) + '. The sign in front of each term travels with it.'; fix = T(U.poly([{ c: A, v: v }, { c: B }])); l3 = U.poly([{ c: wrongA, v: v }, { c: B }]); }
    else if (kind === 'combine-unlike') { errStep = 3; tag = 'like-terms'; why = 'In Step 3 the constant ' + T(fmt(B)) + ' was folded into the ' + T(v) + ' term. A number with ' + T(v) + ' and a plain number are unlike terms and stay separate.'; fix = T(U.poly([{ c: A, v: v }, { c: B }])); l3 = U.coef(A + B, v); }
    else if (kind === 'combine-arith') { var wA = s1ab * e; if (wA === A) wA = A + 1; errStep = 3; tag = 'like-terms'; why = 'In Step 3 the coefficients were multiplied instead of added: ' + T(U.paren(s1ab) + ' + ' + U.paren(e) + ' = ' + fmt(A)) + '.'; fix = T(U.poly([{ c: A, v: v }, { c: B }])); l3 = U.poly([{ c: wA, v: v }, { c: B }]); }
    else l3 = U.poly([{ c: A, v: v }, { c: B }]);
    var lines = [T(l1), T(l2), T(l3)];
    var labels = ['Distribute: ', 'Group like terms: ', 'Combine: '];
    var answer = { type: 'choice', options: stepOptions(3), correct: errStep - 1, shuffle: false };
    var traps = [];
    for (var i = 0; i < 3; i++) if (i !== errStep - 1) traps.push(trap(i, 'misread', fineNote(i === 0 ? 'compare each product with the original parentheses, sign included.' : i === 1 ? 'grouping only moves terms around; nothing changes value.' : 'add the coefficients of the like terms yourself and compare.')));
    var correctFull = U.poly([{ c: ab + e, v: v }, { c: ac + f }]);
    return {
      prompt: 'A classmate simplified ' + T(origTex) + ' like this. Which step has the mistake?' + stepsOl(lines.map(function (l, i) { return labels[i] + l; })),
      answer: answer,
      traps: traps,
      hints: ['Check Step 1 first: did the outside number multiply every term inside, with the right sign?',
        'Step 2 only regroups. Compare it with Step 1 term by term: same terms, same signs?',
        'For Step 3, add the ' + T(v) + ' coefficients yourself, then the constants, and compare with the line shown.'],
      steps: ['The mistake is in Step ' + errStep + '. ' + why,
        'Step ' + errStep + ' should read ' + fix,
        'Correctly simplified: ' + T(correctFull)],
      check: 'Re-read each line asking: did every term get multiplied, and did every sign survive the move?',
      tags: [tag]
    };
  }

  LOFT.registerSkill({
    id: 'expr.simplify', unit: 5, name: 'Simplify expressions', sol: '8.PFA.4',
    blurb: 'Simplify −3(2x − 5) + 4x',
    tags: ['distribute', 'sign', 'like-terms', 'fraction'],
    gen: genSimplify, detective: detSimplify
  });

  /* =====================================================================
     2. eq.twostep
     ===================================================================== */
  function eqCheck(v, X, lhsTex, rhsTex, lhsVal, rhsVal) {
    return 'Substitute ' + T(v + ' = ' + fmt(X)) + ' back in: ' + T(lhsTex) + ' gives ' + T(fmt(lhsVal)) + ' and the other side is ' + T(fmt(rhsVal)) + (Math.abs(lhsVal - rhsVal) < 1e-9 ? ' — they match.' : '.');
  }
  function undoWord(B) { return B > 0 ? 'subtract ' + T(fmt(B)) + ' from both sides' : 'add ' + T(fmt(-B)) + ' to both sides'; }

  function genTwoStep(d, rng) {
    var v = V(rng), form = pick(rng, ['ax+b', 'ax+b', 'x/a+b']);
    var qa, qb, X, dec = false, hintFrac = false;
    if (form === 'x/a+b') {
      var a0 = d === 1 ? ri(rng, 2, 6) : pick(rng, [2, 3, 4, 5, 6, -2, -3, -4]);
      X = a0 * (d === 1 ? ri(rng, 1, 9) : rnz(rng, -9, 9));
      qb = I(d === 1 ? ri(rng, 1, 12) : rnz(rng, -12, 12));
      if (d === 3) { dec = chance(rng, 0.5); qb = dec ? Q(rnz(rng, -19, 19), 2) : Q(rnz(rng, -12, 12), 1); if (dec && qb.d === 1) qb = Q(qb.n * 2 + 1, 2); }
      qa = Q(1, a0);
    } else {
      if (d === 1) { qa = I(ri(rng, 2, 9)); X = ri(rng, 1, 12); qb = I(ri(rng, 1, 15)); }
      else if (d === 2) { qa = I(pick(rng, [2, 3, 4, 5, 6, 7, 8, -2, -3, -4, -5, -6])); X = rnz(rng, -12, 12); qb = I(rnz(rng, -15, 15)); }
      else {
        var mode = pick(rng, ['frac', 'dec', 'fracans']);
        if (mode === 'frac') { qa = pick(rng, [Q(2, 3), Q(3, 4), Q(1, 2), Q(3, 5), Q(-1, 2), Q(-2, 3), Q(5, 2)]); X = qa.d * rnz(rng, -5, 5); qb = I(rnz(rng, -12, 12)); }
        else if (mode === 'dec') { dec = true; qa = pick(rng, [Q(1, 2), Q(3, 2), Q(5, 2), Q(1, 4), Q(-1, 2), Q(-3, 2)]); X = rnz(rng, -12, 12); qb = Q(rnz(rng, -19, 19), 2); if (qb.d === 1) qb = Q(qb.n * 2 + 1, 2); }
        else { qa = I(pick(rng, [2, 3, 4, 5, 6, 8, -2, -3, -4])); qb = I(rnz(rng, -12, 12)); var num = rnz(rng, -11, 11); while (num % qa.n === 0) num = rnz(rng, -11, 11); X = num / qa.n; hintFrac = true; }
      }
    }
    var qx = hintFrac ? Q(X * qa.n, qa.n) : (dec && !qIsInt(I(X)) ? Q(Math.round(X * 4), 4) : Q(Math.round(X * 60), 60));
    var qc = qAdd(qMul(qa, qx), qb);
    var A = qVal(qa), B = qVal(qb), C = qVal(qc);
    var isDiv = form === 'x/a+b', a0v = isDiv ? Math.round(1 / A) : 0;
    var vTerm = isDiv ? (a0v < 0 ? '-' : '') + '\\frac{' + v + '}{' + fmt(Math.abs(a0v)) + '}' : null;
    var lhsTex = isDiv ? U.poly([{ c: vTerm, v: '' }, { c: qIsInt(qb) ? qb.n : (dec ? B : U.frac(qb.n, qb.d)), v: '' }]) : texPoly([{ q: qa, v: v }, { q: qb }], dec);
    var rhsTex = qTex(qc, dec);
    var layout = pick(rng, ['lr', 'lr', 'rl', 'bl']);
    var eqTex;
    if (layout === 'rl') eqTex = rhsTex + ' = ' + lhsTex;
    else if (layout === 'bl' && !isDiv) eqTex = texPoly([{ q: qb }, { q: qa, v: v }], dec) + ' = ' + rhsTex;
    else eqTex = lhsTex + ' = ' + rhsTex;
    var answer = { type: 'numeric', value: nice(X), label: v + ' =' };
    var afterB = qSub(qc, qb); // a·x
    var aTexStr = isDiv ? '\\frac{1}{' + fmt(a0v) + '}' : qTex(qa, dec);
    var traps, hints, steps;
    var moveLine = undoWord(B) + ': ' + T((isDiv ? vTerm : texPoly([{ q: qa, v: v }], dec)) + ' = ' + qTex(afterB, dec));
    if (isDiv) {
      traps = [
        trap(qVal(afterB) / a0v, 'inverse', T(v) + ' is being divided by ' + T(fmt(a0v)) + ', so the last step is to multiply both sides by ' + T(fmt(a0v)) + ', not divide again.'),
        trap(qVal(qAdd(qc, qb)) * a0v, 'inverse', 'The first move undoes the ' + T((B > 0 ? '+' : '-') + fmt(Math.abs(B))) + ': ' + undoWord(B) + '. Then multiply by ' + T(fmt(a0v)) + '.'),
        trap(qVal(afterB), 'misread', 'That is the value of ' + T(vTerm) + ', not ' + T(v) + '. One more step: multiply by ' + T(fmt(a0v)) + '.'),
        trap(-X, 'sign', 'Check the sign at the end: ' + T(qTex(afterB, dec) + ' \\cdot ' + U.paren(a0v) + ' = ' + fmt(X)) + '.')
      ];
      hints = ['Two things are happening to ' + T(v) + ': a division and an addition or subtraction. Undo them in reverse order, starting with the addition/subtraction.',
        'First ' + moveLine + '.',
        'Now undo the division by ' + T(fmt(a0v)) + ': multiply both sides by ' + T(fmt(a0v)) + '.'];
      steps = ['Undo the constant: ' + moveLine,
        'Undo the division: multiply both sides by ' + T(fmt(a0v)) + ': ' + T(v + ' = ' + qTex(afterB, dec) + ' \\cdot ' + U.paren(a0v) + ' = ' + fmt(X)),
        'Solution: ' + T(v + ' = ' + fmt(X))];
    } else {
      var divWord = qIsInt(qa) ? 'divide both sides by ' + T(fmt(A)) : (dec ? 'divide both sides by ' + T(fmt(A)) : 'multiply both sides by the reciprocal ' + T(U.frac(qa.d, qa.n)));
      traps = [
        trap(qVal(qAdd(qc, qb)) / A, 'inverse', 'The ' + T((B > 0 ? '+' : '-') + fmt(Math.abs(B))) + ' is undone by its opposite: ' + undoWord(B) + '. That leaves ' + T(texPoly([{ q: qa, v: v }], dec) + ' = ' + qTex(afterB, dec)) + '.'),
        trap(-X, 'sign', 'Check the last step: ' + T(qTex(afterB, dec) + ' \\div ' + qParen(qa, dec) + ' = ' + fmt(X)) + '. Keep track of the sign of each side.'),
        trap(C / A - B, 'inverse', 'Looks like the division happened before the ' + T((B > 0 ? '+' : '-') + fmt(Math.abs(B))) + ' was undone. Undo addition or subtraction first, then division.'),
        trap(qVal(afterB), 'misread', 'That is the value of ' + T(texPoly([{ q: qa, v: v }], dec)) + ', not of ' + T(v) + '. Finish by dividing by ' + T(qTex(qa, dec)) + '.')
      ];
      hints = ['Two things are happening to ' + T(v) + ': a multiplication and an addition or subtraction. Undo them in reverse order (addition/subtraction first).',
        'First ' + moveLine + '.',
        'Now ' + divWord + ' to get ' + T(v) + ' alone.' + (hintFrac ? ' Leave the answer as a fraction in lowest terms.' : '')];
      steps = ['Undo the constant: ' + moveLine,
        'Undo the coefficient: ' + divWord + ': ' + T(v + ' = ' + qTex(afterB, dec) + ' \\div ' + qParen(qa, dec) + ' = ' + qTex(qx, dec)),
        'Solution: ' + T(v + ' = ' + qTex(qx, dec))];
    }
    var lhsVal = A * X + B;
    return {
      prompt: 'Solve for ' + T(v) + ': ' + T(eqTex) + (hintFrac ? '<br><small>Give the answer as a fraction in lowest terms or a decimal.</small>' : ''),
      answer: answer,
      traps: cleanTraps(answer, traps),
      hints: hints, steps: steps,
      check: eqCheck(v, X, lhsTex, rhsTex, lhsVal, C)
    };
  }

  LOFT.registerSkill({
    id: 'eq.twostep', unit: 5, name: 'Two-step equations', sol: '8.PFA.4',
    blurb: 'Solve 3x − 7 = 11 and x/4 + 2 = −1',
    tags: ['inverse', 'sign', 'misread'],
    prereqs: ['expr.simplify'],
    gen: genTwoStep
  });

  /* =====================================================================
     3. eq.multistep   a(bv + c) + ev + f = hv + k
     ===================================================================== */
  // Build the worked lines for the general form; plant = null | 'dist-partial' | 'dist-sign' | 'like-sign' | 'move-sign' | 'const-sign' | 'inverse'
  function msWork(P, plant) {
    var v = P.v, qa = P.qa, b = P.b, c = P.c, e = P.e, f = P.f, h = P.h, k = P.k, dec = P.dec;
    var hasDist = !!qa && c !== 0, hasLike = (e !== 0) || (hasDist && f !== 0), hasH = h !== 0;
    var rel = P.op ? ' ' + OPTEX[P.op] + ' ' : ' = ';
    var lines = [], labels = [], errStep = 0, tag = null, why = '', fix = '';
    var qab = qa ? qMul(qa, I(b)) : I(b), qac = qa ? qMul(qa, I(c)) : I(c);
    var right = U.poly([{ c: h, v: v }, { c: k }]);
    if (hasDist) {
      var sAc = qac;
      if (plant === 'dist-partial') { sAc = I(c); errStep = lines.length + 1; tag = 'distribute'; why = 'the ' + T(qTex(qa, dec)) + ' multiplied ' + T(U.coef(b, v)) + ' but never reached the ' + T(U.paren(c)) + '.'; }
      if (plant === 'dist-sign') { sAc = qNeg(qac); errStep = lines.length + 1; tag = 'sign'; why = T(qParen(qa, dec) + ' \\cdot ' + U.paren(c)) + ' is ' + T(qTex(qac, dec)) + ', not ' + T(qTex(qNeg(qac), dec)) + ' — the sign multiplies too.'; }
      var fixLine = texPoly([{ q: qab, v: v }, { q: qac }, { q: I(e), v: v }, { q: I(f) }], dec) + rel + right;
      if (errStep === lines.length + 1) fix = fixLine;
      qac = sAc;
      labels.push('Distribute: '); lines.push(texPoly([{ q: qab, v: v }, { q: qac }, { q: I(e), v: v }, { q: I(f) }], dec) + rel + right);
    }
    var qA = qAdd(qab, I(e)), qB = qAdd(qac, I(f));
    if (hasLike) {
      var sA = qA;
      if (plant === 'like-sign' && e !== 0) { sA = qSub(I(e), qab); if (qVal(sA) === qVal(qA)) sA = qNeg(qA); errStep = lines.length + 1; tag = 'like-terms'; why = 'the ' + T(v) + ' coefficients add to ' + T(qTex(qab, dec) + ' + ' + U.paren(e) + ' = ' + qTex(qA, dec)) + '; each one keeps its own sign when you combine.'; fix = texPoly([{ q: qA, v: v }, { q: qB }], dec) + rel + right; }
      qA = sA;
      labels.push('Combine like terms: '); lines.push(texPoly([{ q: qA, v: v }, { q: qB }], dec) + rel + right);
    }
    var qD = qSub(qA, I(h));
    if (hasH) {
      var sD = qD;
      if (plant === 'move-sign') { sD = qAdd(qA, I(h)); errStep = lines.length + 1; tag = 'sign'; why = (h > 0 ? 'subtracting ' : 'adding ') + T(U.coef(Math.abs(h), v)) + (h > 0 ? ' from' : ' to') + ' both sides gives ' + T(texPoly([{ q: qA, v: v }], dec) + ' - ' + cv(h, v) + ' = ' + texPoly([{ q: qD, v: v }], dec)) + '. The term changes sign when it crosses the equals sign.'; fix = texPoly([{ q: qD, v: v }, { q: qB }], dec) + rel + fmt(k); }
      qD = sD;
      labels.push((h > 0 ? 'Subtract ' : 'Add ') + T(U.coef(Math.abs(h), v)) + (h > 0 ? ' from' : ' to') + ' both sides: '); lines.push(texPoly([{ q: qD, v: v }, { q: qB }], dec) + rel + fmt(k));
    }
    var qK = qSub(I(k), qB);
    if (qB.n !== 0) {
      var sK = qK;
      if (plant === 'const-sign') { sK = qAdd(I(k), qB); errStep = lines.length + 1; tag = 'sign'; why = 'moving ' + T(qTex(qB, dec)) + ' across the equals sign means ' + (qB.n > 0 ? 'subtracting' : 'adding') + ' ' + T(qTex(Q(Math.abs(qB.n), qB.d), dec)) + ' on both sides: ' + T(fmt(k) + ' - ' + qParen(qB, dec) + ' = ' + qTex(qK, dec)) + '.'; fix = texPoly([{ q: qD, v: v }], dec) + rel + qTex(qK, dec); }
      qK = sK;
      labels.push((qB.n > 0 ? 'Subtract ' : 'Add ') + T(qTex(Q(Math.abs(qB.n), qB.d), dec)) + (qB.n > 0 ? ' from' : ' to') + ' both sides: '); lines.push(texPoly([{ q: qD, v: v }], dec) + rel + qTex(qK, dec));
    }
    var qX = qD.n === 0 ? null : Q(qK.n * qD.d, qK.d * qD.n);
    if (qX && !(qD.n === 1 && qD.d === 1)) {
      var sX = qX;
      var relF = P.op ? ' ' + OPTEX[qD.n < 0 ? FLIP[P.op] : P.op] + ' ' : ' = ';
      if (plant === 'flip' && P.op && qD.n < 0) { relF = ' ' + OPTEX[P.op] + ' '; errStep = lines.length + 1; tag = 'ineq-flip'; why = 'dividing both sides by a negative number (' + T(qTex(qD, dec)) + ') reverses the inequality symbol.'; fix = v + ' ' + OPTEX[FLIP[P.op]] + ' ' + qTex(qX, dec); }
      if (plant === 'flip-extra' && P.op && qD.n > 0) { relF = ' ' + OPTEX[FLIP[P.op]] + ' '; errStep = lines.length + 1; tag = 'ineq-flip'; why = 'the symbol only reverses when you multiply or divide by a negative. Here the divisor ' + T(qTex(qD, dec)) + ' is positive, so the symbol stays the same.'; fix = v + ' ' + OPTEX[P.op] + ' ' + qTex(qX, dec); }
      if (plant === 'inverse') { sX = qSub(qK, qD); if (qVal(sX) === qVal(qX)) sX = qAdd(qK, qD); errStep = lines.length + 1; tag = 'inverse'; why = T(qTex(qD, dec) + v) + ' means ' + T(qTex(qD, dec)) + ' times ' + T(v) + ', so the last step divides by ' + T(qTex(qD, dec)) + ' instead of subtracting it: ' + T(qTex(qK, dec) + ' \\div ' + qParen(qD, dec) + ' = ' + qTex(qX, dec)) + '.'; fix = v + relF + qTex(qX, dec); }
      labels.push('Divide both sides by ' + T(qTex(qD, dec)) + ': '); lines.push(v + relF + qTex(sX, dec));
    }
    return { lines: lines, labels: labels, errStep: errStep, tag: tag, why: why, fix: fix, qA: qA, qB: qB, qD: qD, qK: qK, qX: qX };
  }

  function msParams(d, rng) {
    var v = V(rng), P = { v: v, qa: null, b: 1, c: 0, e: 0, f: 0, h: 0, k: 0, dec: false };
    var X;
    if (d === 1) {
      var form = pick(rng, ['dist', 'dist+f', 'like', 'like']);
      X = ri(rng, 1, 12);
      if (form === 'dist') { P.qa = I(ri(rng, 2, 6)); P.b = pick(rng, [1, 1, 2, 3]); P.c = ri(rng, 1, 9); }
      else if (form === 'dist+f') { P.qa = I(ri(rng, 2, 5)); P.b = pick(rng, [1, 1, 2]); P.c = ri(rng, 1, 8); P.f = ri(rng, 1, 9); }
      else { P.b = ri(rng, 1, 6); P.e = ri(rng, 1, 6); P.f = ri(rng, 1, 12); }
    } else if (d === 2) {
      var form2 = pick(rng, ['full', 'full', 'dist-both', 'like-both']);
      X = rnz(rng, -10, 10);
      if (form2 === 'full') { P.qa = I(pick(rng, [2, 3, 4, 5, -2, -3, -4])); P.b = pick(rng, [1, 1, 2, -1]); P.c = rnz(rng, -8, 8); P.e = rnz(rng, -6, 6); P.h = rnz(rng, -6, 6); }
      else if (form2 === 'dist-both') { P.qa = I(pick(rng, [2, 3, 4, 5, -2, -3])); P.b = pick(rng, [1, 1, 2]); P.c = rnz(rng, -9, 9); P.h = rnz(rng, -7, 7); }
      else { P.b = rnz(rng, -7, 7); P.e = rnz(rng, -7, 7); P.f = rnz(rng, -12, 12); P.h = rnz(rng, -7, 7); }
    } else {
      X = rnz(rng, -8, 8);
      if (chance(rng, 0.5)) { P.qa = pick(rng, [Q(1, 2), Q(1, 3), Q(2, 3), Q(3, 4), Q(-1, 2), Q(-2, 3)]); P.b = P.qa.d * pick(rng, [1, 1, 2, -1]); P.c = P.qa.d * rnz(rng, -3, 3); }
      else { P.dec = true; P.qa = pick(rng, [Q(1, 2), Q(3, 2), Q(1, 4), Q(5, 2), Q(-1, 2), Q(-3, 2)]); P.b = P.qa.d * pick(rng, [1, 1, 2, -1]); P.c = P.qa.d * rnz(rng, -2, 2); }
      P.e = rnz(rng, -6, 6); P.h = rnz(rng, -6, 6);
      if (chance(rng, 0.5)) P.f = rnz(rng, -9, 9);
    }
    // ensure A != H and nonzero coefficient
    var A = qAdd(P.qa ? qMul(P.qa, I(P.b)) : I(P.b), I(P.e));
    if (A.n === 0) { P.e += 1; A = qAdd(P.qa ? qMul(P.qa, I(P.b)) : I(P.b), I(P.e)); }
    if (qVal(A) === P.h) P.h = P.h + (P.h > 0 ? 1 : -1);
    if (qVal(A) === P.h) P.h += 2;
    var B = qAdd(P.qa ? qMul(P.qa, I(P.c)) : I(P.c), I(P.f));
    var D = qSub(A, I(P.h));
    P.k = qVal(qAdd(qMul(D, I(X)), B));
    P.X = X;
    return P;
  }
  function msOrigTex(P) {
    var v = P.v, left;
    if (P.qa && P.c === 0) left = texPoly([{ q: qMul(P.qa, I(P.b)), v: v }, { q: I(P.e), v: v }, { q: I(P.f) }], P.dec);
    else if (P.qa) {
      var inner = U.linear(P.b, P.c, v), aT = qTex(P.qa, P.dec);
      var tail = U.poly([{ c: P.e, v: v }, { c: P.f }]);
      left = (tail === '0') ? aT + '(' + inner + ')' : (aT + '(' + inner + ') + ' + tail).replace('+ -', '- ');
    } else left = U.poly([{ c: P.b, v: v }, { c: P.e, v: v }, { c: P.f }]);
    var right = U.poly([{ c: P.h, v: v }, { c: P.k }]);
    return { left: left, right: right };
  }

  function genMultiStep(d, rng) {
    if (d === 3 && chance(rng, 0.3)) return genSpecialCase(rng);
    var P = msParams(d, rng), v = P.v, X = P.X;
    var o = msOrigTex(P), W = msWork(P, null);
    var eqTex = chance(rng, 0.7) || P.h === 0 ? o.left + ' = ' + o.right : o.right + ' = ' + o.left;
    var A = qVal(W.qA), B = qVal(W.qB), H = P.h, K = P.k, Dn = A - H;
    var answer = { type: 'numeric', value: nice(X), label: v + ' =' };
    var traps = [];
    if (H !== 0 && A + H !== 0) traps.push(trap((K - B) / (A + H), 'sign', 'When ' + T(U.coef(H, v)) + ' moves to the other side it becomes ' + T(U.coef(-H, v)) + ': ' + T(U.coef(A, v) + ' - ' + cv(H, v) + ' = ' + U.coef(Dn, v)) + '.'));
    if (B !== 0) traps.push(trap((K + B) / Dn, 'sign', 'The constant ' + T(fmt(B)) + ' changes sign when it crosses the equals sign: ' + T(fmt(K) + ' - ' + U.paren(B) + ' = ' + fmt(K - B)) + '.'));
    if (P.qa && qVal(P.qa) !== 1) {
      traps.push(trap((K - P.c - P.f) / Dn, 'distribute', 'The ' + T(qTex(P.qa, P.dec)) + ' has to multiply the ' + T(U.paren(P.c)) + ' too: ' + T(qTex(P.qa, P.dec) + ' \\cdot ' + U.paren(P.c) + ' = ' + qTex(qMul(P.qa, I(P.c)), P.dec)) + '.'));
      if (qVal(P.qa) < 0 || P.c < 0) traps.push(trap((K + qVal(qMul(P.qa, I(P.c))) - P.f) / Dn, 'sign', 'Distributing: ' + T(qParen(P.qa, P.dec) + ' \\cdot ' + U.paren(P.c) + ' = ' + qTex(qMul(P.qa, I(P.c)), P.dec)) + ' — the negative comes along.'));
    }
    if (P.e !== 0) traps.push(trap((K - B) / (qVal(P.qa ? qMul(P.qa, I(P.b)) : I(P.b)) - P.e - H), 'like-terms', 'Combining the ' + T(v) + ' terms on the left: ' + T(qTex(P.qa ? qMul(P.qa, I(P.b)) : I(P.b), P.dec) + v + ' + ' + cv(P.e, v) + ' = ' + U.coef(A, v)) + '. Add the coefficients with their signs.'));
    if (A + B - H !== 0) traps.push(trap(K / (A + B - H), 'like-terms', T(U.coef(A, v)) + ' and ' + T(fmt(B)) + ' are unlike terms; the constant cannot join the ' + T(v) + ' coefficient.'));
    if (Dn !== 1) traps.push(trap((K - B) - Dn, 'inverse', T(U.coef(Dn, v) + ' = ' + fmt(K - B)) + ' is a multiplication, so undo it by dividing: ' + T(v + ' = ' + fmt(K - B) + ' \\div ' + U.paren(Dn)) + '.'));
    traps.push(trap(-X, 'sign', 'Re-check the final division: ' + T(fmt(K - B) + ' \\div ' + U.paren(Dn) + ' = ' + fmt(X)) + '.'));
    var steps = W.lines.map(function (l, i) { return W.labels[i] + T(l); });
    steps.push('Solution: ' + T(v + ' = ' + fmt(X)));
    var lhsVal = U.evalExpr(o.left.replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)'), (function () { var env = {}; env[v] = X; return env; })());
    var rhsVal = H * X + K;
    var h1 = P.qa ? 'Clear the parentheses first (distribute), then collect like terms on each side before moving anything across.' : 'Collect the like terms on each side first, then get all the ' + T(v) + ' terms on one side.';
    var h2 = 'After ' + (P.qa ? 'distributing and ' : '') + 'combining, the equation is ' + T(texPoly([{ q: W.qA, v: v }, { q: W.qB }], P.dec) + ' = ' + o.right) + '.' + (H !== 0 ? ' Now move the ' + T(U.coef(H, v)) + ' across (it changes sign).' : '');
    var h3 = 'You should reach ' + T(texPoly([{ q: W.qD, v: v }], P.dec) + ' = ' + qTex(W.qK, P.dec)) + '. One last division gives ' + T(v) + '.';
    return {
      prompt: 'Solve for ' + T(v) + ': ' + T(eqTex),
      answer: answer,
      traps: cleanTraps(answer, traps),
      hints: [h1, h2, h3],
      steps: steps,
      check: eqCheck(v, X, o.left, o.right, lhsVal, rhsVal)
    };
  }

  // d=3: identity / contradiction / unique, presented as a choice
  function genSpecialCase(rng) {
    var v = V(rng), a = pick(rng, [2, 3, 4, 5, -2, -3]), b = pick(rng, [1, 1, 2, 3]), c = rnz(rng, -7, 7), e = rnz(rng, -6, 6);
    var ab = a * b, ac = a * c, A = ab + e;
    if (A === 0) { e += 1; A = ab + e; }
    var kind = pick(rng, ['none', 'none', 'inf', 'inf', 'unique']);
    var h = A, k = ac;
    if (kind === 'none') { k = ac + rnz(rng, -6, 6); }
    if (kind === 'unique') { h = A + pick(rng, [1, 2, -1, -2, 3]); var X0 = rnz(rng, -6, 6); k = (A - h) * X0 + ac; }
    var left = fmt(a) + '(' + U.linear(b, c, v) + ')' + (e ? (' + ' + U.coef(e, v)).replace('+ -', '- ') : '');
    var right = U.poly([{ c: h, v: v }, { c: k }]);
    var eqTex = chance(rng, 0.5) ? left + ' = ' + right : right + ' = ' + left;
    var kPrime = kind === 'unique' ? (k - ac) / (A - h) : (k - ac) / (2 * A);
    var xOpt = T(v + ' = ' + (Number.isInteger(kPrime) ? fmt(kPrime) : U.frac(k - ac, 2 * A)));
    var opts = [xOpt, 'No solution', 'Infinitely many solutions'];
    var correct = kind === 'unique' ? 0 : kind === 'none' ? 1 : 2;
    var answer = { type: 'choice', options: opts, correct: correct, shuffle: true };
    var traps = [];
    var afterCombine = U.poly([{ c: A, v: v }, { c: ac }]);
    if (kind === 'none') {
      traps.push(trap(0, 'sign', 'Subtracting ' + T(U.coef(A, v)) + ' from both sides makes the ' + T(v) + ' terms cancel completely (' + T('0' + v) + '), so no value of ' + T(v) + ' can be found from ' + T(fmt(ac) + ' = ' + fmt(k)) + '. Adding them instead would give ' + T(U.coef(2 * A, v)) + '.'));
      traps.push(trap(2, 'misread', 'After the ' + T(v) + ' terms cancel you are left with ' + T(fmt(ac) + ' = ' + fmt(k)) + ', which is never true. A statement that is never true means no solution; "always true" (like ' + T('0 = 0') + ') is the infinitely-many case.'));
    } else if (kind === 'inf') {
      traps.push(trap(0, 'misread', 'Ending at ' + T('0 = 0') + ' does not mean ' + T(v + ' = 0') + '. It means every value of ' + T(v) + ' makes the equation true.'));
      traps.push(trap(1, 'misread', T('0 = 0') + ' is always true, so every number works. "No solution" is for a false statement like ' + T('0 = 5') + '.'));
    } else {
      traps.push(trap(1, 'misread', 'The ' + T(v) + ' terms do not cancel here: ' + T(U.coef(A, v) + ' - ' + cv(h, v) + ' = ' + U.coef(A - h, v)) + '. Finish solving.'));
      traps.push(trap(2, 'misread', 'The coefficients ' + T(fmt(A)) + ' and ' + T(fmt(h)) + ' are different, so there is exactly one solution.'));
    }
    var steps = ['Distribute and combine: ' + T(afterCombine + ' = ' + right),
      (kind === 'unique' ? (h > 0 ? 'Subtract ' : 'Add ') + T(U.coef(Math.abs(h), v)) + (h > 0 ? ' from' : ' to') + ' both sides: ' + T(U.poly([{ c: A - h, v: v }, { c: ac }]) + ' = ' + fmt(k)) : 'Subtract ' + T(U.coef(A, v)) + ' from both sides: the ' + T(v) + ' terms cancel, leaving ' + T(fmt(ac) + ' = ' + fmt(k)))];
    if (kind === 'unique') steps.push((ac > 0 ? 'Subtract ' : 'Add ') + T(fmt(Math.abs(ac))) + (ac > 0 ? ' from' : ' to') + ' both sides: ' + (A - h !== 1 ? T(U.coef(A - h, v) + ' = ' + fmt(k - ac)) + ', then divide by ' + T(fmt(A - h)) + ': ' : '') + xOpt);
    else if (kind === 'none') steps.push(T(fmt(ac) + ' = ' + fmt(k)) + ' is false for every ' + T(v) + ', so there is no solution.');
    else steps.push(T(fmt(ac) + ' = ' + fmt(k)) + ' is true no matter what ' + T(v) + ' is: infinitely many solutions.');
    return {
      prompt: 'Solve: ' + T(eqTex) + '<br>Choose the statement that describes the solution.',
      answer: answer, traps: traps,
      hints: ['Distribute and combine like terms on each side, then compare the ' + T(v) + ' coefficients on the two sides.',
        'After simplifying, the left side is ' + T(afterCombine) + '. Move the ' + T(v) + ' terms to one side and watch what happens.',
        kind === 'unique' ? 'The ' + T(v) + ' terms do not cancel, so solve the way you usually do.' : 'The ' + T(v) + ' terms cancel. Is the number statement left over true or false?'],
      steps: steps,
      check: 'Try ' + T(v + ' = 0') + ' and ' + T(v + ' = 1') + ' in the original: if both work, it is "infinitely many"; if neither works, suspect "no solution"; if exactly one does, there is a single answer.'
    };
  }

  function detMultiStep(d, rng) {
    var P = msParams(d, rng), v = P.v;
    var o = msOrigTex(P);
    var plants = ['dist-partial', 'dist-sign', 'like-sign', 'move-sign', 'const-sign', 'inverse'].filter(function (pl) {
      if (pl === 'dist-partial' || pl === 'dist-sign') return !!P.qa && (pl !== 'dist-sign' || (d >= 2 && (qVal(P.qa) < 0 || P.c < 0))) && P.c !== 0;
      if (pl === 'like-sign') return P.e !== 0 && d >= 2;
      if (pl === 'move-sign') return P.h !== 0;
      if (pl === 'const-sign') return qVal(qAdd(P.qa ? qMul(P.qa, I(P.c)) : I(P.c), I(P.f))) !== 0;
      return qVal(msWork(P, null).qD) !== 1;
    });
    var W0 = msWork(P, null);
    if (W0.lines.length < 3) { P.f = P.f || 5; P.k += 5; W0 = msWork(P, null); o = msOrigTex(P); }
    var W = msWork(P, pick(rng, plants));
    if (!W.errStep) W = msWork(P, 'inverse');
    var n = W.lines.length;
    var answer = { type: 'choice', options: stepOptions(n), correct: W.errStep - 1, shuffle: false };
    var traps = [];
    var fineNotes = { 'Distribute: ': 'multiply the outside number by each inside term and compare, sign included.', 'Combine like terms: ': 'add the coefficients of the like terms yourself and compare.', 'Divide both sides by ': 'check the division: coefficient times the result should give the constant.' };
    for (var i = 0; i < n; i++) if (i !== W.errStep - 1) {
      var lab = W.labels[i], note = fineNotes[lab] || (lab.indexOf('Divide') === 0 ? fineNotes['Divide both sides by '] : 'a term moved across the equals sign and changed sign, as it should.');
      traps.push(trap(i, 'misread', fineNote(note)));
    }
    return {
      prompt: 'A classmate solved ' + T(o.left + ' = ' + o.right) + ' like this. Which step has the mistake?' + stepsOl(W.lines.map(function (l, i) { return W.labels[i] + T(l); })),
      answer: answer, traps: traps,
      hints: ['Check each line against the one before it: exactly one thing should change per step.',
        'Signs are the usual suspects: when a term crosses the equals sign it flips; when a negative is distributed, every product flips.',
        'The last line should still make the original equation true. Substitute it back in — if it fails, work upward to find where the lines stop agreeing.'],
      steps: ['The mistake is in Step ' + W.errStep + ': ' + W.why,
        'Step ' + W.errStep + ' should read ' + T(W.fix),
        'Correct solution: ' + T(v + ' = ' + fmt(P.X))],
      check: 'Re-read each line asking: did every sign survive the move, and was the inverse operation the right one?',
      tags: [W.tag]
    };
  }

  LOFT.registerSkill({
    id: 'eq.multistep', unit: 5, name: 'Multi-step equations', sol: '8.PFA.4',
    blurb: 'Solve 3(x − 4) + 2x = 4x + 9',
    tags: ['sign', 'distribute', 'like-terms', 'inverse'],
    prereqs: ['expr.simplify', 'eq.twostep'],
    gen: genMultiStep, detective: detMultiStep
  });

  /* =====================================================================
     4. eq.story
     ===================================================================== */
  function money(n) { return U.money(n); }
  // generic "fee + rate * v = total" story
  function feeRateStory(d, rng) {
    var name = U.name(rng);
    var ctx = pick(rng, d === 1 ? ['babysit', 'bike', 'concert', 'stream'] : ['babysit', 'bike', 'concert', 'phone', 'stream', 'bubble']);
    var F, r, X, dec = d === 3 && chance(rng, 0.5);
    X = ri(rng, 2, d === 1 ? 8 : 12);
    if (ctx === 'babysit') { F = pick(rng, [5, 10, 12, 15, 20]); r = dec ? pick(rng, [7.5, 8.5, 9.5, 12.5]) : pick(rng, [8, 9, 10, 12, 15]); }
    else if (ctx === 'bike') { F = pick(rng, [5, 6, 8, 10, 12]); r = dec ? pick(rng, [3.5, 4.5, 6.5]) : pick(rng, [3, 4, 5, 6, 7]); }
    else if (ctx === 'concert') { F = pick(rng, [6, 8, 10, 12, 15]); r = dec ? pick(rng, [22.5, 37.5, 42.5]) : pick(rng, [25, 30, 35, 40, 45, 60]); X = ri(rng, 2, 6); }
    else if (ctx === 'phone') { F = pick(rng, [25, 30, 35, 40, 45]); r = dec ? pick(rng, [7.5, 12.5]) : pick(rng, [5, 8, 10, 12, 15]); }
    else if (ctx === 'stream') { F = pick(rng, [8, 10, 12, 15]); r = dec ? pick(rng, [2.5, 3.5, 4.5]) : pick(rng, [2, 3, 4, 5]); }
    else { F = pick(rng, [3, 4, 5, 6]); r = dec ? pick(rng, [4.5, 5.5, 6.5]) : pick(rng, [4, 5, 6, 7]); }
    var Tt = F + r * X;
    var v = { babysit: 'h', bike: 'h', concert: 'n', phone: 'g', stream: 'm', bubble: 'd' }[ctx];
    var what = { babysit: 'hours ' + name + ' babysat', bike: 'hours the bike was rented', concert: 'tickets ' + name + ' bought', phone: 'extra gigabytes used', stream: 'movies rented', bubble: 'drinks ordered' }[ctx];
    var story = {
      babysit: name + ' charges a flat fee of ' + money(F) + ' plus ' + money(r) + ' per hour for babysitting. Last Saturday ' + name + ' earned ' + money(Tt) + '.',
      bike: 'A bike rental costs ' + money(F) + ' plus ' + money(r) + ' per hour. ' + name + ' paid ' + money(Tt) + ' in total.',
      concert: 'Concert tickets cost ' + money(r) + ' each, plus a ' + money(F) + ' service fee for the whole order. ' + name + ' paid ' + money(Tt) + '.',
      phone: name + '’s phone plan is ' + money(F) + ' a month plus ' + money(r) + ' for every gigabyte over the limit. This month’s bill was ' + money(Tt) + '.',
      stream: 'A streaming service charges ' + money(F) + ' a month plus ' + money(r) + ' per movie rental. ' + name + '’s bill was ' + money(Tt) + '.',
      bubble: name + ' orders bubble tea for friends. Delivery is ' + money(F) + ' and each drink is ' + money(r) + '. The total was ' + money(Tt) + '.'
    }[ctx];
    var q = { babysit: 'How many hours did ' + name + ' babysit?', bike: 'For how many hours was the bike rented?', concert: 'How many tickets did ' + name + ' buy?', phone: 'How many gigabytes over the limit was ' + name + '?', stream: 'How many movies did ' + name + ' rent?', bubble: 'How many drinks did ' + name + ' order?' }[ctx];
    var eq = fmt(F) + ' + ' + fmt(r) + v + ' = ' + fmt(Tt);
    var answer = { type: 'numeric', value: X, label: v + ' =' };
    var traps = [
      trap(Tt - F, 'misread', 'That is ' + T(fmt(r) + v) + ', the money from the per-' + (v === 'h' ? 'hour' : 'item') + ' part. Divide by ' + T(fmt(r)) + ' to get ' + T(v) + ', which is what the question asks for.'),
      trap(nice(Tt / r), 'formula', 'The flat ' + money(F) + ' is added once, not multiplied: ' + T(eq) + '. Subtract it before dividing.'),
      trap(nice((Tt + F) / r), 'sign', 'The flat fee is part of the total, so it comes off: ' + T(fmt(Tt) + ' - ' + fmt(F) + ' = ' + fmt(Tt - F)) + ', then divide by ' + T(fmt(r)) + '.'),
      trap(nice(Tt / (F + r)), 'formula', 'Only the ' + money(r) + ' is "per ' + (v === 'h' ? 'hour' : 'one') + '", so only ' + T(fmt(r)) + ' is multiplied by ' + T(v) + '. The ' + money(F) + ' is a one-time add-on.')
    ];
    return {
      prompt: story + ' Let ' + T(v) + ' be the number of ' + what + '. <b>' + q + '</b>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Which amount happens once, and which amount repeats for every ' + (v === 'h' ? 'hour' : 'one') + '? The repeating one gets the variable.',
        'Equation: ' + T(eq) + '. Undo the one-time ' + money(F) + ' first.',
        T(fmt(r) + v + ' = ' + fmt(Tt - F)) + '. Divide both sides by ' + T(fmt(r)) + '.'],
      steps: ['Write the equation: one-time fee + rate × ' + T(v) + ' = total, so ' + T(eq),
        'Subtract the fee: ' + T(fmt(r) + v + ' = ' + fmt(Tt) + ' - ' + fmt(F) + ' = ' + fmt(Tt - F)),
        'Divide by the rate: ' + T(v + ' = ' + fmt(Tt - F) + ' \\div ' + fmt(r) + ' = ' + fmt(X)),
        'Answer: ' + T(v + ' = ' + fmt(X)) + ' ' + what.split(' ')[0]],
      check: 'Substitute ' + T(v + ' = ' + fmt(X)) + ': ' + T(fmt(F) + ' + ' + fmt(r) + '(' + fmt(X) + ') = ' + fmt(F) + ' + ' + fmt(r * X) + ' = ' + fmt(Tt)) + ' — matches the total ' + money(Tt) + '.'
    };
  }

  function savingStory(d, rng) {
    var name = U.name(rng), item = pick(rng, ['sneakers', 'a concert ticket', 'a skateboard', 'headphones', 'a graphics tablet', 'a new phone case bundle']);
    var w = d === 3 ? pick(rng, [7.5, 12.5, 17.5]) : pick(rng, [5, 8, 10, 12, 15, 20, 25]);
    var X = ri(rng, 3, 12), S = pick(rng, [20, 25, 30, 35, 40, 45, 50, 60, 75]);
    var C = S + w * X, v = pick(rng, ['w', 'n']);
    var eq = fmt(S) + ' + ' + fmt(w) + v + ' = ' + fmt(C);
    var answer = { type: 'numeric', value: X, label: v + ' =' };
    var traps = [
      trap(C - S, 'misread', 'That is how much still needs to be saved (' + T(fmt(w) + v) + '). The question asks for the number of weeks: divide by ' + T(fmt(w)) + '.'),
      trap(nice(C / w), 'formula', name + ' already has ' + money(S) + ', so that is added once: ' + T(eq) + '. Take it off the cost before dividing.'),
      trap(nice((C + S) / w), 'sign', 'The savings reduce what is left to save: ' + T(fmt(C) + ' - ' + fmt(S) + ' = ' + fmt(C - S)) + '.'),
      trap(X + 1, 'arithmetic', 'Re-check the division: ' + T(fmt(w) + ' \\times ' + fmt(X) + ' = ' + fmt(w * X)) + ', which is exactly what is needed.')
    ];
    return {
      prompt: name + ' has ' + money(S) + ' saved and adds ' + money(w) + ' every week from an allowance. ' + name + ' wants ' + item + ' that cost' + (/s$/.test(item) ? '' : 's') + ' ' + money(C) + '. Let ' + T(v) + ' be the number of weeks. <b>How many weeks until ' + name + ' can afford ' + (/^a /.test(item) ? item.replace(/^a /, 'the ') : 'the ' + item) + '?</b>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Start with what is already saved, add the weekly amount times the number of weeks, and set that equal to the cost.',
        'Equation: ' + T(eq) + '. Subtract the ' + money(S) + ' already saved.',
        T(fmt(w) + v + ' = ' + fmt(C - S)) + '. Divide both sides by ' + T(fmt(w)) + '.'],
      steps: ['Equation: saved + weekly × weeks = cost, so ' + T(eq),
        'Subtract the savings: ' + T(fmt(w) + v + ' = ' + fmt(C - S)),
        'Divide by the weekly amount: ' + T(v + ' = ' + fmt(C - S) + ' \\div ' + fmt(w) + ' = ' + fmt(X)),
        'Answer: ' + T(v + ' = ' + fmt(X)) + ' weeks'],
      check: 'Substitute ' + T(v + ' = ' + fmt(X)) + ': ' + T(fmt(S) + ' + ' + fmt(w) + '(' + fmt(X) + ') = ' + fmt(C)) + ' — the cost of the ' + item.replace(/^a /, '') + '.'
    };
  }

  function billStory(d, rng) {
    var name = U.name(rng), n = ri(rng, 3, 6), tip = pick(rng, [6, 8, 9, 10, 12, 15]);
    var p = d === 3 ? pick(rng, [9.5, 10.5, 12.5, 14.5]) : pick(rng, [8, 9, 10, 11, 12, 14, 15]);
    var B = p * n - tip, v = 'b';
    var eq = '\\frac{' + v + ' + ' + fmt(tip) + '}{' + fmt(n) + '} = ' + fmt(p);
    var answer = { type: 'numeric', value: nice(B), unit: 'dollars' };
    var traps = [
      trap(nice(p * n + tip), 'sign', 'Multiplying gives the bill with the tip included: ' + T(v + ' + ' + fmt(tip) + ' = ' + fmt(p * n)) + '. The tip then comes off, not on.'),
      trap(nice(p * n), 'misread', T(fmt(p) + ' \\times ' + fmt(n) + ' = ' + fmt(p * n)) + ' is the total everyone paid together, tip included. The question asks for the bill before the tip.'),
      trap(nice((p - tip) * n), 'formula', 'The ' + money(tip) + ' tip was added to the whole bill once, not taken off each person’s share. Multiply first, then subtract the tip.'),
      trap(nice(p * n - tip * n), 'formula', 'The tip is a single ' + money(tip) + ' on the whole bill, so subtract it once, not ' + T(fmt(n)) + ' times.')
    ];
    return {
      prompt: name + ' and ' + fmt(n - 1) + ' friends split a dinner bill evenly. They add a ' + money(tip) + ' tip to the bill first, and each of the ' + fmt(n) + ' people pays ' + money(p) + '. Let ' + T(v) + ' be the bill before the tip, in dollars. <b>What was the bill before the tip?</b>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Bill plus tip, divided by the number of people, equals what each person pays.',
        'Equation: ' + T(eq) + '. Undo the division by multiplying both sides by ' + T(fmt(n)) + '.',
        T(v + ' + ' + fmt(tip) + ' = ' + fmt(p * n)) + '. Now subtract the tip.'],
      steps: ['Equation: ' + T(eq),
        'Multiply both sides by ' + T(fmt(n)) + ': ' + T(v + ' + ' + fmt(tip) + ' = ' + fmt(p) + ' \\times ' + fmt(n) + ' = ' + fmt(p * n)),
        'Subtract the tip: ' + T(v + ' = ' + fmt(p * n) + ' - ' + fmt(tip) + ' = ' + fmt(B)),
        'Answer: the bill was ' + money(B)],
      check: 'Substitute ' + T(v + ' = ' + fmt(B)) + ': ' + T('(' + fmt(B) + ' + ' + fmt(tip) + ') \\div ' + fmt(n) + ' = ' + fmt(p * n) + ' \\div ' + fmt(n) + ' = ' + fmt(p)) + ' per person.'
    };
  }

  function descentStory(rng) {
    var name = U.name(rng), ctx = pick(rng, ['diver', 'temp', 'drone']);
    var start = ctx === 'temp' ? pick(rng, [4, 6, 8, 10, 12]) : -pick(rng, [5, 8, 10, 12, 15]);
    var rate = pick(rng, [2, 3, 4, 5]), X = ri(rng, 3, 12), end = start - rate * X, v = pick(rng, ['t', 'm']);
    var eq = fmt(start) + ' - ' + fmt(rate) + v + ' = ' + fmt(end);
    var story = {
      diver: name + ' is scuba diving at ' + fmt(start) + ' m (that is, ' + fmt(-start) + ' m below the surface) and descends ' + fmt(rate) + ' m every minute, reaching ' + fmt(end) + ' m.',
      temp: 'At sunset the temperature is ' + fmt(start) + '°C. It drops ' + fmt(rate) + '° every hour until it reaches ' + fmt(end) + '°C.',
      drone: name + '’s camera drone is hovering in a canyon at ' + fmt(start) + ' m relative to the rim and drops ' + fmt(rate) + ' m per minute to ' + fmt(end) + ' m.'
    }[ctx];
    var unit = ctx === 'temp' ? 'hours' : 'minutes';
    var answer = { type: 'numeric', value: X, label: v + ' =' };
    var traps = [
      trap(nice((end - start) / rate), 'sign', 'Dividing ' + T(fmt(end - start)) + ' by ' + T(fmt(-rate)) + ' (the rate is negative because it is a drop) gives a positive number of ' + unit + '.'),
      trap(nice((end + start) / -rate), 'sign', 'Subtracting the starting value: ' + T(fmt(end) + ' - ' + U.paren(start) + ' = ' + fmt(end - start)) + '. Watch the double negative.'),
      trap(start - end, 'misread', 'That is the total change, ' + T(fmt(rate) + v) + ', in ' + (ctx === 'temp' ? 'degrees' : 'metres') + '. Divide by the rate to get the number of ' + unit + '.'),
      trap(nice(-end / rate), 'formula', 'The starting value ' + T(fmt(start)) + ' is part of the equation: ' + T(eq) + '.')
    ];
    return {
      prompt: story + ' Let ' + T(v) + ' be the number of ' + unit + '. <b>How many ' + unit + ' does this take?</b>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Start value, minus the drop per ' + unit.replace(/s$/, '') + ' times the number of ' + unit + ', equals the final value.',
        'Equation: ' + T(eq) + '. Subtract ' + T(fmt(start)) + ' from both sides, carefully with the signs.',
        T('-' + fmt(rate) + v + ' = ' + fmt(end - start)) + '. Divide both sides by ' + T(fmt(-rate)) + '.'],
      steps: ['Equation: ' + T(eq),
        'Subtract ' + T(fmt(start)) + ' from both sides: ' + T('-' + fmt(rate) + v + ' = ' + fmt(end) + ' - ' + U.paren(start) + ' = ' + fmt(end - start)),
        'Divide by ' + T(fmt(-rate)) + ': ' + T(v + ' = ' + fmt(end - start) + ' \\div ' + U.paren(-rate) + ' = ' + fmt(X)),
        'Answer: ' + T(v + ' = ' + fmt(X)) + ' ' + unit],
      check: 'Substitute ' + T(v + ' = ' + fmt(X)) + ': ' + T(fmt(start) + ' - ' + fmt(rate) + '(' + fmt(X) + ') = ' + fmt(start) + ' - ' + fmt(rate * X) + ' = ' + fmt(end)) + '.'
    };
  }

  function consecutiveStory(rng) {
    var kind = pick(rng, ['int', 'even', 'odd']), step = kind === 'int' ? 1 : 2, count = pick(rng, [3, 3, 2]);
    var n0 = kind === 'even' ? 2 * ri(rng, -8, 20) : kind === 'odd' ? 2 * ri(rng, -8, 20) + 1 : ri(rng, -12, 40);
    var offs = []; for (var i = 0; i < count; i++) offs.push(i * step);
    var S = 0; offs.forEach(function (o) { S += n0 + o; });
    var ask = pick(rng, ['largest', 'smallest', 'largest']), v = 'n';
    var terms = offs.map(function (o) { return o ? '(' + v + ' + ' + fmt(o) + ')' : v; }).join(' + ');
    var sumOff = offs.reduce(function (a, b) { return a + b; }, 0);
    var combined = U.coef(count, v) + (sumOff ? ' + ' + fmt(sumOff) : '');
    var X = ask === 'largest' ? n0 + offs[count - 1] : n0;
    var answer = { type: 'numeric', value: X };
    var label = kind === 'int' ? 'consecutive integers' : 'consecutive ' + kind + ' integers';
    var traps = [
      trap(ask === 'largest' ? n0 : n0 + offs[count - 1], 'misread', 'You found the ' + (ask === 'largest' ? 'smallest' : 'largest') + ' one. The question asks for the ' + ask + ' of the ' + fmt(count) + ' integers.'),
      trap(nice((S + sumOff) / count) + (ask === 'largest' ? offs[count - 1] : 0), 'sign', 'When the ' + T('+' + fmt(sumOff)) + ' moves across the equals sign it becomes ' + T('-' + fmt(sumOff)) + ': ' + T(U.coef(count, v) + ' = ' + fmt(S) + ' - ' + fmt(sumOff) + ' = ' + fmt(S - sumOff)) + '.'),
      trap(nice(S / count), 'formula', 'Dividing the sum by ' + fmt(count) + ' gives the middle value, not the ' + ask + '. Set up ' + T(terms + ' = ' + fmt(S)) + ' and solve for ' + T(v) + ' first.'),
      trap(X + (ask === 'largest' ? step : -step), 'arithmetic', 'Check the spacing: ' + label + ' are ' + fmt(step) + ' apart, so the ' + fmt(count) + ' numbers are ' + offs.map(function (o) { return fmt(n0 + o); }).join(', ') + '.')
    ];
    return {
      prompt: 'The sum of ' + (count === 2 ? 'two' : 'three') + ' ' + label + ' is ' + fmt(S) + '. Let ' + T(v) + ' be the smallest of them. <b>What is the ' + ask + ' of the ' + (count === 2 ? 'two' : 'three') + ' integers?</b>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Call the smallest one ' + T(v) + '. Each next one is ' + fmt(step) + ' more. Add them all and set the sum equal to ' + fmt(S) + '.',
        'Equation: ' + T(terms + ' = ' + fmt(S)) + ', which combines to ' + T(combined + ' = ' + fmt(S)) + '.',
        T(v + ' = ' + fmt(n0)) + ' is the smallest. Re-read the question: it asks for the ' + ask + '.'],
      steps: ['Equation: ' + T(terms + ' = ' + fmt(S)),
        'Combine like terms: ' + T(combined + ' = ' + fmt(S)),
        (sumOff ? 'Subtract ' + T(fmt(sumOff)) + ': ' + T(U.coef(count, v) + ' = ' + fmt(S - sumOff)) + ', then divide by ' + T(fmt(count)) : 'Divide by ' + T(fmt(count))) + ': ' + T(v + ' = ' + fmt(n0)),
        'The integers are ' + offs.map(function (o) { return fmt(n0 + o); }).join(', ') + '; the ' + ask + ' is ' + T(fmt(X))],
      check: 'Add your integers: ' + offs.map(function (o) { return U.paren(n0 + o); }).join(' + ') + ' = ' + fmt(S) + '? And are they ' + fmt(step) + ' apart?'
    };
  }

  function perimeterStory(rng) {
    var x = ri(rng, 3, 12), a = pick(rng, [1, 2, 3]), b = rnz(rng, -4, 6), c = pick(rng, [1, 1, 2]), e = rnz(rng, -5, 4);
    if (a === c && b === e) e += 1;
    var L = a * x + b, W = c * x + e;
    if (L <= 0 || W <= 0 || L === W) { x += 6; L = a * x + b; W = c * x + e; }
    if (L <= 0 || W <= 0) { b = Math.abs(b); e = Math.abs(e); L = a * x + b; W = c * x + e; }
    var P = 2 * L + 2 * W, A = 2 * (a + c), B = 2 * (b + e), v = 'x';
    var ask = pick(rng, ['length', 'width', 'x']);
    var X = ask === 'length' ? L : ask === 'width' ? W : x;
    var lenT = U.linear(a, b, v), widT = U.linear(c, e, v);
    var answer = { type: 'numeric', value: X, unit: ask === 'x' ? undefined : 'cm', label: ask === 'x' ? 'x =' : undefined };
    if (ask === 'x') delete answer.unit; else delete answer.label;
    var xWrongSign = (P + B) / A, xNoDouble = (P - (b + e)) / (a + c);
    var fromX = function (xx) { return ask === 'length' ? a * xx + b : ask === 'width' ? c * xx + e : xx; };
    var traps = [
      trap(ask === 'x' ? L : x, 'misread', ask === 'x' ? 'That is the length. The question asks for ' + T(v) + ' itself.' : 'That is ' + T(v) + '. The question asks for the ' + ask + ', so substitute into ' + T(ask === 'length' ? lenT : widT) + '.'),
      trap(nice(fromX(xNoDouble)), 'formula', 'Perimeter goes all the way around: two lengths and two widths, ' + T('P = 2(' + lenT + ') + 2(' + widT + ')') + '.'),
      trap(nice(fromX(xWrongSign)), 'sign', 'After combining, ' + T(U.coef(A, v) + (B >= 0 ? ' + ' : ' - ') + fmt(Math.abs(B)) + ' = ' + fmt(P)) + '. Moving the ' + T(fmt(B)) + ' across changes its sign.'),
      trap(ask === 'length' ? W : ask === 'width' ? L : nice(P / A), ask === 'x' ? 'inverse' : 'misread', ask === 'x' ? 'Undo the ' + T(fmt(B)) + ' (subtract it from both sides) before dividing by ' + T(fmt(A)) + '.' : 'That is the ' + (ask === 'length' ? 'width' : 'length') + '. The question asks for the ' + ask + '.')
    ];
    return {
      prompt: 'A rectangle has length ' + T('(' + lenT + ')') + ' cm and width ' + T('(' + widT + ')') + ' cm. Its perimeter is ' + fmt(P) + ' cm. <b>' + (ask === 'x' ? 'Find ' + T(v) + '.' : 'What is the ' + ask + ' of the rectangle, in cm?') + '</b>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Perimeter = 2(length) + 2(width). Write that with the expressions and set it equal to ' + fmt(P) + '.',
        T('2(' + lenT + ') + 2(' + widT + ') = ' + fmt(P)) + '. Distribute both 2s and combine like terms.',
        T(U.coef(A, v) + (B >= 0 ? ' + ' : ' - ') + fmt(Math.abs(B)) + ' = ' + fmt(P)) + ' gives ' + T(v + ' = ' + fmt(x)) + (ask === 'x' ? '.' : '. Now substitute into the ' + ask + ' expression.')],
      steps: ['Equation: ' + T('2(' + lenT + ') + 2(' + widT + ') = ' + fmt(P)),
        'Distribute and combine: ' + T(U.poly([{ c: A, v: v }, { c: B }]) + ' = ' + fmt(P)),
        'Solve: ' + T(U.coef(A, v) + ' = ' + fmt(P - B)) + ', so ' + T(v + ' = ' + fmt(x)),
        ask === 'x' ? 'Answer: ' + T(v + ' = ' + fmt(x)) : 'The ' + ask + ' is ' + T((ask === 'length' ? lenT : widT).replace(v, '(' + fmt(x) + ')') + ' = ' + fmt(X)) + ' cm'],
      check: 'With ' + T(v + ' = ' + fmt(x)) + ' the sides are ' + fmt(L) + ' cm and ' + fmt(W) + ' cm: ' + T('2(' + fmt(L) + ') + 2(' + fmt(W) + ') = ' + fmt(P)) + '. Then re-read what was asked.'
    };
  }

  function genStory(d, rng) {
    var kinds = d === 1 ? ['fee', 'fee', 'save'] : d === 2 ? ['fee', 'save', 'bill', 'descent'] : ['fee', 'bill', 'consec', 'consec', 'perim', 'perim', 'descent'];
    var kind = pick(rng, kinds);
    if (kind === 'fee') return feeRateStory(d, rng);
    if (kind === 'save') return savingStory(d, rng);
    if (kind === 'bill') return billStory(d, rng);
    if (kind === 'descent') return descentStory(rng);
    if (kind === 'consec') return consecutiveStory(rng);
    return perimeterStory(rng);
  }

  LOFT.registerSkill({
    id: 'eq.story', unit: 5, name: 'Equations from stories', sol: '8.PFA.4',
    blurb: '$15 fee plus $8 per hour came to $71 — how many hours?',
    tags: ['misread', 'formula', 'sign'],
    prereqs: ['eq.multistep'],
    gen: genStory
  });

  /* =====================================================================
     5. ineq.solve
     ===================================================================== */
  function ineqParams(d, rng) {
    var v = V(rng), P = { v: v, qa: null, b: 1, c: 0, e: 0, f: 0, h: 0, k: 0, dec: false, op: pick(rng, ['<', '>', '<=', '>=']) };
    var X;
    if (d === 1) { X = ri(rng, -6, 12); P.b = ri(rng, 2, 9); P.f = rnz(rng, -12, 12); }
    else if (d === 2) {
      var form = pick(rng, ['neg', 'neg', 'both', 'both', 'dist']);
      X = ri(rng, -9, 9);
      if (form === 'neg') { P.b = -ri(rng, 2, 8); P.f = rnz(rng, -12, 12); }
      else if (form === 'both') { P.b = rnz(rng, -7, 7); P.f = rnz(rng, -12, 12); P.h = rnz(rng, -7, 7); }
      else { P.qa = I(pick(rng, [2, 3, 4, -2, -3, -4])); P.b = pick(rng, [1, 1, 2, -1]); P.c = rnz(rng, -6, 6); P.f = chance(rng, 0.5) ? rnz(rng, -9, 9) : 0; }
    } else {
      var form3 = pick(rng, ['frac', 'dist-both', 'dec']);
      X = ri(rng, -8, 8);
      if (form3 === 'frac') { P.qa = pick(rng, [Q(1, 2), Q(1, 3), Q(2, 3), Q(3, 4), Q(-1, 2), Q(-1, 3), Q(-3, 4)]); P.b = P.qa.d * pick(rng, [1, 1, -1]); P.c = chance(rng, 0.5) ? 0 : P.qa.d * rnz(rng, -3, 3); P.f = rnz(rng, -9, 9); P.h = chance(rng, 0.5) ? rnz(rng, -3, 3) : 0; }
      else if (form3 === 'dist-both') { P.qa = I(pick(rng, [2, 3, 4, 5, -2, -3, -4])); P.b = pick(rng, [1, 1, 2, -1]); P.c = rnz(rng, -7, 7); P.e = rnz(rng, -6, 6); P.h = rnz(rng, -6, 6); if (chance(rng, 0.4)) P.f = rnz(rng, -9, 9); }
      else { P.dec = true; P.qa = pick(rng, [Q(1, 2), Q(3, 2), Q(-1, 2), Q(-3, 2), Q(5, 2)]); P.b = 2 * pick(rng, [1, 1, -1]); P.c = 2 * rnz(rng, -3, 3); P.f = rnz(rng, -9, 9); X = pick(rng, [X, X + 0.5]); }
    }
    var A = qAdd(P.qa ? qMul(P.qa, I(P.b)) : I(P.b), I(P.e));
    if (A.n === 0) { P.e += 1; A = qAdd(P.qa ? qMul(P.qa, I(P.b)) : I(P.b), I(P.e)); }
    if (qVal(A) === P.h) P.h += (P.h >= 0 ? 1 : -1);
    var B = qAdd(P.qa ? qMul(P.qa, I(P.c)) : I(P.c), I(P.f));
    var D = qSub(A, I(P.h));
    P.k = qVal(qAdd(qMul(D, Q(Math.round(X * 2), 2)), B));
    P.X = X;
    return P;
  }
  function ineqPlain(v, op, x) { return v + ' ' + op + ' ' + fmt(x); }
  function ineqTexStr(v, op, x) { return v + ' ' + OPTEX[op] + ' ' + fmt(x); }
  function holds(op, l, r) { return op === '<' ? l < r : op === '>' ? l > r : op === '<=' ? l <= r : l >= r; }

  function genIneqSolve(d, rng) {
    var P = ineqParams(d, rng), v = P.v, X = P.X;
    var o = msOrigTex(P), W = msWork(P, null);
    var A = qVal(W.qA), B = qVal(W.qB), H = P.h, K = P.k, Dn = A - H;
    var finalOp = Dn < 0 ? FLIP[P.op] : P.op;
    var ineqTex = (P.h !== 0 && chance(rng, 0.35)) ? o.right + ' ' + OPTEX[FLIP[P.op]] + ' ' + o.left : o.left + ' ' + OPTEX[P.op] + ' ' + o.right;
    var answer = { type: 'inequality', value: ineqPlain(v, finalOp, X) };
    var traps = [];
    if (Dn < 0) traps.push(trap(ineqPlain(v, P.op, X), 'ineq-flip', 'You divided both sides by ' + T(fmt(Dn)) + ', a negative number. That reverses the inequality symbol: ' + T(ineqTexStr(v, finalOp, X)) + '.'));
    else if (Dn !== 1) traps.push(trap(ineqPlain(v, FLIP[P.op], X), 'ineq-flip', 'The symbol only reverses when you multiply or divide by a negative. ' + T(fmt(Dn)) + ' is positive, so the symbol stays as it was.'));
    else traps.push(trap(ineqPlain(v, FLIP[P.op], X), 'ineq-flip', 'Nothing here was multiplied or divided by a negative, so the symbol keeps its direction.'));
    if (B !== 0) { var xb = (K + B) / Dn; traps.push(trap(ineqPlain(v, finalOp, nice(xb)), 'sign', 'The constant ' + T(fmt(B)) + ' changes sign when it crosses to the other side: ' + T(fmt(K) + ' - ' + U.paren(B) + ' = ' + fmt(K - B)) + '.')); }
    if (H !== 0 && A + H !== 0) { var dh = A + H, xh = (K - B) / dh; traps.push(trap(ineqPlain(v, dh < 0 ? FLIP[P.op] : P.op, nice(xh)), 'sign', 'Moving ' + T(U.coef(H, v)) + ' across gives ' + T(U.coef(A, v) + ' - ' + cv(H, v) + ' = ' + U.coef(Dn, v)) + '; a term switches sign when it switches sides.')); }
    if (P.qa && P.c !== 0 && qVal(P.qa) !== 1) traps.push(trap(ineqPlain(v, finalOp, nice((K - P.c - P.f) / Dn)), 'distribute', 'The ' + T(qTex(P.qa, P.dec)) + ' multiplies the ' + T(U.paren(P.c)) + ' as well: ' + T(qTex(P.qa, P.dec) + ' \\cdot ' + U.paren(P.c) + ' = ' + qTex(qMul(P.qa, I(P.c)), P.dec)) + '.'));
    traps.push(trap(ineqPlain(v, finalOp, -X), 'arithmetic', 'Re-check the subtraction and division: ' + T(fmt(K) + ' - ' + U.paren(B) + ' = ' + fmt(K - B)) + ' and ' + T(fmt(K - B) + ' \\div ' + U.paren(Dn) + ' = ' + fmt(X)) + '.'));
    var steps = W.lines.map(function (l, i) { return W.labels[i] + T(l) + (W.labels[i].indexOf('Divide') === 0 && Dn < 0 ? ' (negative divisor: the symbol flips)' : ''); });
    steps.push('Solution: ' + T(ineqTexStr(v, finalOp, X)));
    var tp = finalOp.indexOf('>') >= 0 ? X + 2 : X - 2;
    var env = {}; env[v] = tp;
    var lv = U.evalExpr(o.left.replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)'), env), rv = H * tp + K;
    return {
      prompt: 'Solve the inequality: ' + T(ineqTex) + '<br><small>Write the solution like ' + T(v + ' \\gt 2') + ' or ' + T(v + ' \\le -3') + '.</small>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Solve it like an equation, step by step. The one special rule: multiplying or dividing both sides by a negative number reverses the symbol.',
        'After simplifying each side you get ' + T(texPoly([{ q: W.qA, v: v }, { q: W.qB }], P.dec) + ' ' + OPTEX[P.op] + ' ' + o.right) + '. Move the terms so ' + T(v) + ' is alone on one side.',
        'You reach ' + T(texPoly([{ q: W.qD, v: v }], P.dec) + ' ' + OPTEX[P.op] + ' ' + qTex(W.qK, P.dec)) + '. The coefficient ' + T(fmt(Dn)) + ' is ' + (Dn < 0 ? 'negative, so dividing flips the symbol.' : 'positive, so the symbol stays.')],
      steps: steps,
      check: 'Test a number from your solution, say ' + T(v + ' = ' + fmt(tp)) + ': the left side gives ' + T(fmt(lv)) + ' and the right side ' + T(fmt(rv)) + ', and ' + T(fmt(lv) + ' ' + OPTEX[P.op] + ' ' + fmt(rv)) + ' is ' + (holds(P.op, lv, rv) ? 'true' : 'not true') + '. Also check that ' + T(v + ' = ' + fmt(X)) + ' makes both sides equal.'
    };
  }

  function detIneqSolve(d, rng) {
    var P = ineqParams(d, rng), v = P.v;
    if (d === 1 && chance(rng, 0.5)) { P.b = -Math.abs(P.b); P.k = qVal(qAdd(I(P.b * P.X), I(P.f))); }
    var o = msOrigTex(P), W0 = msWork(P, null), Dq = W0.qD;
    var plants = ['flip', 'flip-extra', 'move-sign', 'const-sign', 'dist-partial', 'dist-sign'].filter(function (pl) {
      if (pl === 'flip') return Dq.n < 0;
      if (pl === 'flip-extra') return Dq.n > 0 && !(Dq.n === 1 && Dq.d === 1) && d >= 2;
      if (pl === 'move-sign') return P.h !== 0;
      if (pl === 'const-sign') return qVal(W0.qB) !== 0;
      return !!P.qa && P.c !== 0 && (pl !== 'dist-sign' || (d >= 2 && (qVal(P.qa) < 0 || P.c < 0)));
    });
    if (W0.lines.length < 3) { P.h = P.h || 2; P.k += 2 * P.X; W0 = msWork(P, null); o = msOrigTex(P); }
    var W = msWork(P, pick(rng, plants));
    if (!W.errStep) W = msWork(P, 'const-sign');
    if (!W.errStep) W = msWork(P, 'move-sign');
    var n = W.lines.length;
    var answer = { type: 'choice', options: stepOptions(n), correct: W.errStep - 1, shuffle: false };
    var traps = [];
    for (var i = 0; i < n; i++) if (i !== W.errStep - 1) {
      var lab = W.labels[i];
      var note = lab.indexOf('Distribute') === 0 ? 'multiply the outside number by each inside term and compare, sign included.'
        : lab.indexOf('Combine') === 0 ? 'add the coefficients of the like terms yourself and compare.'
          : lab.indexOf('Divide') === 0 ? 'the divisor is ' + (Dq.n < 0 ? 'negative and the symbol did reverse.' : 'positive, so the symbol correctly stays the same.')
            : 'a term moved across and changed sign, as it should; adding or subtracting never flips the symbol.';
      traps.push(trap(i, 'misread', fineNote(note)));
    }
    var finalOp = Dq.n < 0 ? FLIP[P.op] : P.op;
    return {
      prompt: 'A classmate solved ' + T(o.left + ' ' + OPTEX[P.op] + ' ' + o.right) + ' like this. Which step has the mistake?' + stepsOl(W.lines.map(function (l, i) { return W.labels[i] + T(l); })),
      answer: answer, traps: traps,
      hints: ['Compare each line with the one before it. Only one thing should change per step, and the symbol should only change at a multiply or divide by a negative.',
        'Signs first: when a term crosses the inequality it flips its sign. Then look at the dividing step: what is the sign of the divisor?',
        'Test the final line with a number: pick a value it allows and substitute into the original inequality. If it fails, work upward.'],
      steps: ['The mistake is in Step ' + W.errStep + ': ' + W.why,
        'Step ' + W.errStep + ' should read ' + T(W.fix),
        'Correct solution: ' + T(ineqTexStr(v, finalOp, P.X))],
      check: 'Re-read each line asking: did every sign survive the move, and did the symbol flip only when dividing by a negative?',
      tags: [W.tag]
    };
  }

  LOFT.registerSkill({
    id: 'ineq.solve', unit: 6, name: 'Multi-step inequalities', sol: '8.PFA.5',
    blurb: 'Solve −3(x − 2) + 4 ≥ 2x − 5',
    tags: ['ineq-flip', 'sign', 'arithmetic', 'distribute'],
    prereqs: ['eq.multistep'],
    gen: genIneqSolve, detective: detIneqSolve
  });

  /* =====================================================================
     6. ineq.graph
     ===================================================================== */
  function numLine(x, op) {
    var lo = Math.floor(x) - 5, hi = Math.floor(x) + 5;
    if (x !== Math.floor(x)) { lo = Math.floor(x) - 4; hi = Math.floor(x) + 5; }
    return U.svgNumberLine({ min: lo, max: hi, step: 1, width: 320, rays: [{ from: x, dir: op.indexOf('>') >= 0 ? 'right' : 'left', open: op.length === 1 }] });
  }
  function describeGraph(op, x) { return (op.length === 1 ? 'open' : 'closed') + ' dot at ' + T(fmt(x)) + ', shaded to the ' + (op.indexOf('>') >= 0 ? 'right' : 'left'); }
  function flipStrict(op) { return { '<': '<=', '<=': '<', '>': '>=', '>=': '>' }[op]; }

  function genIneqGraph(d, rng) {
    var v = V(rng), mode = pick(rng, ['pickGraph', 'pickIneq', 'testValue', 'pickGraph', 'pickIneq']);
    var op = pick(rng, ['<', '>', '<=', '>=']);
    var x = d === 1 ? ri(rng, 0, 9) : d === 2 ? ri(rng, -7, 7) : pick(rng, [ri(rng, -7, 7), ri(rng, -6, 6) + 0.5, ri(rng, -6, 6) - 0.5]);
    var opTex = OPTEX[op], flipped = FLIP[op], strictSwap = flipStrict(op);
    // the inequality as displayed (may need a solve step or be written backwards)
    var shown, solveNote = '';
    if (mode !== 'testValue' && d === 2 && chance(rng, 0.4)) { shown = fmt(x) + ' ' + OPTEX[flipped] + ' ' + v; solveNote = 'Read it with ' + T(v) + ' first: ' + T(fmt(x) + ' ' + OPTEX[flipped] + ' ' + v) + ' says the same thing as ' + T(v + ' ' + opTex + ' ' + fmt(x)) + '.'; }
    else if (mode !== 'testValue' && d === 3 && chance(rng, 0.6)) {
      var a = pick(rng, [2, 3, 4, -2, -3]), b = rnz(rng, -6, 6);
      var xi = x !== Math.floor(x) ? Math.round(x) : x; x = xi;
      var shownOp = a < 0 ? flipped : op;
      shown = U.linear(a, b, v) + ' ' + OPTEX[shownOp] + ' ' + fmt(a * x + b);
      solveNote = 'Solve first: ' + T(U.coef(a, v) + ' ' + OPTEX[shownOp] + ' ' + fmt(a * x)) + ', so ' + T(v + ' ' + opTex + ' ' + fmt(x)) + (a < 0 ? ' (dividing by ' + T(fmt(a)) + ' flips the symbol).' : '.');
    } else shown = v + ' ' + opTex + ' ' + fmt(x);
    var plainIneq = v + ' ' + op + ' ' + fmt(x);

    if (mode === 'pickGraph') {
      var variants = [
        { op: op, tag: null },
        { op: strictSwap, tag: 'misread', note: 'Look at the dot: ' + (op.length === 1 ? 'a strict symbol (' + T(opTex) + ') means ' + T(fmt(x)) + ' is not included, so the dot is open.' : 'the "or equal to" symbol (' + T(opTex) + ') includes ' + T(fmt(x)) + ', so the dot is filled in.') },
        { op: flipped, tag: 'ineq-flip', note: 'The shading points the other way. ' + T(v + ' ' + opTex + ' ' + fmt(x)) + ' means ' + T(v) + ' is ' + OPWORD[op] + ' ' + T(fmt(x)) + ', so shade toward the ' + (op.indexOf('>') >= 0 ? 'larger numbers (right)' : 'smaller numbers (left)') + '.' + (solveNote ? ' ' + solveNote : '') },
        { op: flipStrict(flipped), tag: 'misread', note: 'Both the dot and the direction are off. Pick a test number, say ' + T(v + ' = ' + fmt(x + (op.indexOf('>') >= 0 ? 1 : -1))) + ': it satisfies ' + T(v + ' ' + opTex + ' ' + fmt(x)) + ', so it must be in the shaded part.' }
      ];
      var order = U.shuffle(rng, [0, 1, 2, 3]), letters = ['A', 'B', 'C', 'D'];
      var options = order.map(function (vi, i) { return '<div class="opt-fig"><span class="opt-letter">' + letters[i] + '</span>' + numLine(x, variants[vi].op) + '</div>'; });
      var correct = order.indexOf(0);
      var traps = order.map(function (vi, i) { return vi === 0 ? null : trap(i, variants[vi].tag, variants[vi].note); }).filter(Boolean);
      var answer = { type: 'choice', options: options, correct: correct, shuffle: false };
      return {
        prompt: pick(rng, ['Which number line shows all the solutions of ' + T(shown) + '?', 'Choose the graph of ' + T(shown) + '.', 'Which graph matches the inequality ' + T(shown) + '?']),
        answer: answer, traps: traps,
        hints: [solveNote ? solveNote + ' Then decide: open or closed dot, and which direction?' : 'Two decisions: is the boundary number included (closed dot) or not (open dot)? And which side holds the solutions?',
          'The boundary is ' + T(fmt(x)) + '. The symbol ' + T(opTex) + (op.length === 1 ? ' does not include it, so look for an open dot.' : ' includes it, so look for a filled-in dot.'),
          'Test ' + T(v + ' = ' + fmt(x + (op.indexOf('>') >= 0 ? 1 : -1))) + ': it makes ' + T(v + ' ' + opTex + ' ' + fmt(x)) + ' true, so the shading must cover it.'],
        steps: [(solveNote ? solveNote + ' ' : '') + 'The solutions are ' + T(v + ' ' + opTex + ' ' + fmt(x)) + '.',
          'Dot: ' + (op.length === 1 ? 'open, because ' + T(fmt(x)) + ' itself is not a solution.' : 'closed, because ' + T(fmt(x)) + ' is a solution.'),
          'Direction: ' + T(v) + ' is ' + OPWORD[op] + ' ' + T(fmt(x)) + ', so shade to the ' + (op.indexOf('>') >= 0 ? 'right' : 'left') + '. Answer: ' + letters[correct] + ' (' + describeGraph(op, x) + ').'],
        check: 'Pick one number inside the shaded part and one outside; substitute both into ' + T(shown) + '. Exactly the shaded one should work.'
      };
    }

    if (mode === 'pickIneq') {
      var ops = U.shuffle(rng, ['<', '>', '<=', '>=']);
      var opts = ops.map(function (o) { return T(v + ' ' + OPTEX[o] + ' ' + fmt(x)); });
      var corr = ops.indexOf(op);
      var trapsB = ops.map(function (o, i) {
        if (o === op) return null;
        if (o === strictSwap) return trap(i, 'misread', 'The dot is ' + (op.length === 1 ? 'open, so ' + T(fmt(x)) + ' is not included: use ' + T(opTex) + ' without the "or equal" bar.' : 'filled in, so ' + T(fmt(x)) + ' is included: the symbol needs the "or equal" bar, ' + T(opTex) + '.'));
        if (o === flipped) return trap(i, 'ineq-flip', 'The shading goes to the ' + (op.indexOf('>') >= 0 ? 'right, toward larger numbers, so ' + T(v) + ' is greater than ' + T(fmt(x)) : 'left, toward smaller numbers, so ' + T(v) + ' is less than ' + T(fmt(x))) + '.');
        return trap(i, 'misread', 'Check both parts: the dot (open or closed) and the direction of the shading.');
      }).filter(Boolean);
      return {
        prompt: pick(rng, ['The graph shows the solutions of an inequality in ' + T(v) + '. Which inequality is it?', 'Which inequality has this graph as its solution set? (The variable is ' + T(v) + '.)', 'Here is the graph of an inequality in ' + T(v) + '. Choose the inequality it shows.']),
        figure: numLine(x, op),
        answer: { type: 'choice', options: opts, correct: corr, shuffle: false }, traps: trapsB,
        hints: ['Read the dot first: open means "not included" (' + T('\\lt') + ' or ' + T('\\gt') + '), closed means "included" (' + T('\\le') + ' or ' + T('\\ge') + ').',
          'Now the direction: shading to the right means the solutions are bigger than the boundary; to the left means smaller.',
          'The dot is at ' + T(fmt(x)) + ' and is ' + (op.length === 1 ? 'open' : 'closed') + '; the shading goes ' + (op.indexOf('>') >= 0 ? 'right' : 'left') + '.'],
        steps: ['The boundary is ' + T(fmt(x)) + ' with a' + (op.length === 1 ? 'n open dot, so the symbol is strict.' : ' closed dot, so the symbol includes equality.'),
          'Shading to the ' + (op.indexOf('>') >= 0 ? 'right means ' + T(v) + ' is greater' : 'left means ' + T(v) + ' is less') + ' than ' + T(fmt(x)) + '.',
          'Answer: ' + T(v + ' ' + opTex + ' ' + fmt(x))],
        check: 'Pick a number in the shaded region and check it makes your inequality true; then check the dot value itself (true only for ' + T('\\le') + ' or ' + T('\\ge') + ').'
      };
    }

    // testValue: which of these is a solution?
    var a2 = pick(rng, d === 1 ? [2, 3, 4, 5] : [2, 3, 4, 5, -2, -3, -4]), b2 = rnz(rng, -9, 9);
    if (x !== Math.floor(x)) x = Math.round(x);
    var shownOp2 = a2 < 0 ? flipped : op;
    var ineqShown = U.linear(a2, b2, v) + ' ' + OPTEX[shownOp2] + ' ' + fmt(a2 * x + b2);
    var dir = op.indexOf('>') >= 0 ? 1 : -1, strict = op.length === 1;
    var correctVal = strict || chance(rng, 0.5) ? x + dir * ri(rng, 1, 4) : x;
    var cands = [
      { val: correctVal, tag: null },
      { val: strict ? x : x - dir, tag: 'misread', note: strict ? T(fmt(x)) + ' is the boundary. With a strict symbol it makes both sides equal, which is not ' + OPWORD[op] + '.' : T(fmt(x - dir)) + ' is just past the boundary on the side that is not shaded. The boundary ' + T(fmt(x)) + ' itself is included, but ' + T(fmt(x - dir)) + ' is not.' },
      { val: x - dir * ri(rng, 2, 5), tag: 'ineq-flip', note: 'That number is on the other side of ' + T(fmt(x)) + '. ' + (a2 < 0 ? 'Dividing by ' + T(fmt(a2)) + ' reverses the symbol: the solutions are ' + T(v + ' ' + opTex + ' ' + fmt(x)) + '.' : 'The solutions are ' + T(v + ' ' + opTex + ' ' + fmt(x)) + '; substitute to see it fails.') },
      { val: -correctVal, tag: 'sign', note: 'Substitute ' + T(fmt(-correctVal)) + ' into ' + T(ineqShown) + ' and compute carefully; the sign of the result decides.' }
    ];
    var vals = {}; cands = cands.filter(function (c) { var k = String(c.val); if (vals[k]) return false; vals[k] = 1; return true; });
    if (cands.length < 4) cands.push({ val: x - dir * 7, tag: 'ineq-flip', note: 'That number is far on the unshaded side of ' + T(fmt(x)) + '.' });
    if (cands.length < 4) cands.push({ val: strict ? x - dir : x - dir * 2, tag: 'misread', note: 'Substitute it: the statement comes out false.' });
    // guard: every trap must actually fail the inequality
    cands = cands.filter(function (c, i) { return i === 0 || !holds(op, c.val, x); });
    while (cands.length < 4) { var extra = x - dir * (cands.length + 5); cands.push({ val: extra, tag: 'ineq-flip', note: 'That number is on the unshaded side of ' + T(fmt(x)) + '.' }); }
    var ord = U.shuffle(rng, [0, 1, 2, 3]);
    var optsC = ord.map(function (ci) { return T(v + ' = ' + fmt(cands[ci].val)); });
    var corrC = ord.indexOf(0);
    var trapsC = ord.map(function (ci, i) { return ci === 0 ? null : trap(i, cands[ci].tag, cands[ci].note); }).filter(Boolean);
    var lhsAt = function (val) { return a2 * val + b2; };
    return {
      prompt: 'Which of these values is a solution of ' + T(ineqShown) + '?',
      answer: { type: 'choice', options: optsC, correct: corrC, shuffle: false }, traps: trapsC,
      hints: ['You can substitute each value into the inequality, or solve the inequality first and see which value lands in the solution set.',
        'Solving: ' + T(U.coef(a2, v) + ' ' + OPTEX[shownOp2] + ' ' + fmt(a2 * x)) + ', so ' + T(v + ' ' + opTex + ' ' + fmt(x)) + (a2 < 0 ? ' (the symbol flipped because of the negative).' : '.'),
        'Which option is ' + OPWORD[op] + ' ' + T(fmt(x)) + '? Remember the boundary ' + (strict ? 'is not' : 'is') + ' included.'],
      steps: ['Solve: ' + T(ineqShown) + ' gives ' + T(U.coef(a2, v) + ' ' + OPTEX[shownOp2] + ' ' + fmt(a2 * x)) + ', so ' + T(v + ' ' + opTex + ' ' + fmt(x)) + '.',
        'Check the correct option: ' + T(v + ' = ' + fmt(correctVal)) + ' gives ' + T(fmt(lhsAt(correctVal)) + ' ' + OPTEX[shownOp2] + ' ' + fmt(a2 * x + b2)) + ', which is true.',
        'Answer: ' + T(v + ' = ' + fmt(correctVal))],
      check: 'Substitute your chosen value into the original: ' + T(U.linear(a2, b2, v).replace(v, '(' + fmt(correctVal) + ')')) + ' should come out ' + OPWORD[shownOp2] + ' ' + T(fmt(a2 * x + b2)) + '.'
    };
  }

  LOFT.registerSkill({
    id: 'ineq.graph', unit: 6, name: 'Graph & test inequalities', sol: '8.PFA.5',
    blurb: 'Match x ≥ −2 to its number line; is 5 a solution of 2x − 3 ≥ 7?',
    tags: ['misread', 'ineq-flip'],
    prereqs: ['ineq.solve'],
    gen: genIneqGraph
  });

  /* =====================================================================
     7. ineq.story
     ===================================================================== */
  var PHRASES = {
    '<=': ['at most', 'no more than', 'cannot be more than'],
    '<': ['less than', 'fewer than', 'under'],
    '>=': ['at least', 'no less than', 'a minimum of'],
    '>': ['more than', 'over']
  };
  function phraseFor(rng, op) { return pick(rng, PHRASES[op]); }

  function genIneqStory(d, rng) {
    var name = U.name(rng);
    var kinds = d === 1 ? ['budget', 'budget', 'goal', 'elevator'] : d === 2 ? ['budget', 'goal', 'storage', 'giftcard', 'elevator'] : ['storage', 'giftcard', 'pool', 'average', 'budget', 'goal'];
    var kind = pick(rng, kinds);
    var v, X, op, phrase, story, what, eqTex, eqDesc, F, r, B, neg = false, steps, traps, flipNote;
    if (kind === 'budget') {
      var ctx = pick(rng, ['arcade', 'bike', 'party']);
      op = pick(rng, ['<=', '<=', '<']); phrase = phraseFor(rng, op);
      X = ri(rng, 3, 12);
      if (ctx === 'arcade') { F = pick(rng, [5, 8, 10]); r = d === 3 ? pick(rng, [2.5, 3.5]) : pick(rng, [2, 3, 4]); v = 'g'; what = 'games'; }
      else if (ctx === 'bike') { F = pick(rng, [6, 8, 10, 12]); r = d === 3 ? pick(rng, [4.5, 5.5]) : pick(rng, [3, 4, 5, 6]); v = 'h'; what = 'hours'; }
      else { F = pick(rng, [20, 25, 30]); r = d === 3 ? pick(rng, [7.5, 12.5]) : pick(rng, [6, 8, 10, 12]); v = 'p'; what = 'people'; }
      B = F + r * X;
      var who = ctx === 'party' ? name + ' is booking a trampoline park party: ' : name;
      story = ctx === 'arcade' ? name + ' has ' + money(B) + ' for the arcade. Entry costs ' + money(F) + ' and each game is ' + money(r) + '. ' + name + ' wants to spend ' + phrase + ' ' + money(B) + '.'
        : ctx === 'bike' ? 'A bike rental costs ' + money(F) + ' plus ' + money(r) + ' per hour. ' + name + ' can spend ' + phrase + ' ' + money(B) + '.'
          : who + 'the room costs ' + money(F) + ' plus ' + money(r) + ' per guest. The budget is ' + phrase + ' ' + money(B) + '.';
      what = ctx === 'arcade' ? 'games ' + name + ' plays' : ctx === 'bike' ? 'hours ' + name + ' rents the bike' : 'guests';
      eqTex = fmt(F) + ' + ' + fmt(r) + v + ' ' + OPTEX[op] + ' ' + fmt(B);
      eqDesc = 'one-time cost + per-' + (v === 'h' ? 'hour' : 'item') + ' cost × ' + T(v) + ', compared with the budget';
      traps = [
        trap(ineqPlain(v, FLIP[op], X), 'misread', '"' + phrase + '" ' + money(B) + ' means the total stays ' + (op === '<' ? 'below' : 'at or below') + ' ' + money(B) + ', so the symbol points toward smaller amounts: ' + T(OPTEX[op]) + '.'),
        trap(ineqPlain(v, flipStrict(op), X), 'misread', '"' + phrase + '" ' + (op === '<=' ? 'includes spending exactly ' + money(B) + ', so the symbol needs the "or equal" bar: ' + T('\\le') + '.' : 'does not allow spending exactly ' + money(B) + ', so the symbol is strict: ' + T('\\lt') + '.')),
        trap(ineqPlain(v, op, nice((B + F) / r)), 'sign', 'The ' + money(F) + ' is part of the spending, so it comes off the budget: ' + T(fmt(B) + ' - ' + fmt(F) + ' = ' + fmt(B - F)) + '.'),
        trap(ineqPlain(v, op, nice(B / r)), 'formula', 'The one-time ' + money(F) + ' has to be in the inequality: ' + T(eqTex) + '.')
      ];
      steps = ['Inequality: ' + T(eqTex), 'Subtract ' + T(fmt(F)) + ': ' + T(fmt(r) + v + ' ' + OPTEX[op] + ' ' + fmt(B - F)), 'Divide by ' + T(fmt(r)) + ' (positive, no flip): ' + T(ineqTexStr(v, op, X))];
    } else if (kind === 'goal') {
      op = pick(rng, ['>=', '>=', '>']); phrase = phraseFor(rng, op);
      var S = pick(rng, [20, 30, 40, 50, 60]), w = d === 3 ? pick(rng, [7.5, 12.5]) : pick(rng, [5, 8, 10, 12, 15]);
      X = ri(rng, 3, 12); B = S + w * X; v = pick(rng, ['w', 'n']); what = 'weeks';
      var item = pick(rng, ['a concert ticket', 'new sneakers', 'a skateboard', 'noise-cancelling headphones']);
      story = name + ' has ' + money(S) + ' saved and adds ' + money(w) + ' every week. ' + name + ' needs ' + phrase + ' ' + money(B) + ' for ' + item + '.';
      eqTex = fmt(S) + ' + ' + fmt(w) + v + ' ' + OPTEX[op] + ' ' + fmt(B);
      eqDesc = 'savings so far + weekly amount × ' + T(v) + ', compared with the amount needed';
      traps = [
        trap(ineqPlain(v, FLIP[op], X), 'misread', '"' + phrase + '" ' + money(B) + ' means the savings must ' + (op === '>=' ? 'reach ' + money(B) + ' or go past it' : 'go past ' + money(B)) + ', so the symbol opens toward the bigger side: ' + T(OPTEX[op]) + '.'),
        trap(ineqPlain(v, flipStrict(op), X), 'misread', '"' + phrase + '" ' + (op === '>=' ? 'includes having exactly ' + money(B) + ': use ' + T('\\ge') + '.' : 'means strictly more than ' + money(B) + ': use ' + T('\\gt') + ' with no bar.')),
        trap(ineqPlain(v, op, nice((B + S) / w)), 'sign', 'The ' + money(S) + ' already saved reduces what is left: ' + T(fmt(B) + ' - ' + fmt(S) + ' = ' + fmt(B - S)) + '.'),
        trap(ineqPlain(v, op, nice(B / w)), 'formula', 'Start from the ' + money(S) + ' already saved: ' + T(eqTex) + '.')
      ];
      steps = ['Inequality: ' + T(eqTex), 'Subtract ' + T(fmt(S)) + ': ' + T(fmt(w) + v + ' ' + OPTEX[op] + ' ' + fmt(B - S)), 'Divide by ' + T(fmt(w)) + ' (positive, no flip): ' + T(ineqTexStr(v, op, X))];
    } else if (kind === 'elevator') {
      op = '<='; phrase = phraseFor(rng, op);
      var cap = pick(rng, [800, 900, 1000, 1200]), eq = pick(rng, [80, 100, 120, 150, 200]), per = pick(rng, [70, 75, 80]);
      X = Math.floor((cap - eq) / per); v = 'p'; what = 'people'; B = cap; F = eq; r = per;
      story = 'An elevator can carry ' + phrase + ' ' + fmt(cap) + ' kg. A cart of equipment weighing ' + fmt(eq) + ' kg is already inside, and each person is estimated at ' + fmt(per) + ' kg.';
      eqTex = fmt(eq) + ' + ' + fmt(per) + v + ' \\le ' + fmt(cap);
      eqDesc = 'equipment + ' + fmt(per) + ' kg per person × ' + T(v) + ', compared with the limit';
      var exact = (cap - eq) / per;
      traps = [
        trap(ineqPlain(v, '>=', X), 'misread', '"' + phrase + '" ' + fmt(cap) + ' kg is an upper limit, so the total weight has to stay at or below it: ' + T('\\le') + '.'),
        trap(ineqPlain(v, '<', X), 'misread', '"' + phrase + '" includes the limit itself, so the symbol is ' + T('\\le') + ', not strict.'),
        trap(ineqPlain(v, '<=', nice((cap + eq) / per)), 'sign', 'The equipment is already using part of the limit: ' + T(fmt(cap) + ' - ' + fmt(eq) + ' = ' + fmt(cap - eq)) + ' kg is left for people.'),
        trap(ineqPlain(v, '<=', nice(exact)), 'misread', 'People come in whole numbers, so round the boundary down to ' + T(fmt(X)) + ' (' + T(fmt(X + 1)) + ' people would be over the limit).')
      ];
      steps = ['Inequality: ' + T(eqTex), 'Subtract ' + T(fmt(eq)) + ': ' + T(fmt(per) + v + ' \\le ' + fmt(cap - eq)), 'Divide by ' + T(fmt(per)) + ': ' + T(v + ' \\le ' + fmt(nice(exact))) + (Number.isInteger(exact) ? '' : ', and since people are whole, ' + T(v + ' \\le ' + fmt(X)))];
      X = X; op = '<=';
    } else if (kind === 'storage' || kind === 'giftcard') {
      neg = true;
      op = pick(rng, ['>=', '>=', '>']); phrase = phraseFor(rng, op);
      var G, c, R;
      if (kind === 'storage') { c = pick(rng, [2, 3, 4, 5]); X = ri(rng, 3, 10); R = pick(rng, [5, 8, 10, 12]); G = R + c * X; v = 'n'; what = 'games downloaded'; story = name + '’s phone has ' + fmt(G) + ' GB free. Each game takes about ' + fmt(c) + ' GB, and ' + name + ' wants to keep ' + phrase + ' ' + fmt(R) + ' GB free for photos.'; }
      else { c = d === 3 ? pick(rng, [4.5, 5.5, 6.5]) : pick(rng, [4, 5, 6, 7]); X = ri(rng, 3, 10); R = pick(rng, [5, 10, 15, 20]); G = R + c * X; v = 'b'; what = 'bubble teas'; story = name + ' has a ' + money(G) + ' gift card for the bubble tea shop. Each drink costs ' + money(c) + ', and ' + name + ' wants to leave ' + phrase + ' ' + money(R) + ' on the card for a friend.'; }
      var unit = kind === 'storage' ? '' : '';
      eqTex = fmt(G) + ' - ' + fmt(c) + v + ' ' + OPTEX[op] + ' ' + fmt(R);
      eqDesc = 'what is there minus ' + T(fmt(c)) + ' for each one, compared with what must remain';
      var finalOp = FLIP[op];
      flipNote = 'Dividing by ' + T(fmt(-c)) + ' reverses the symbol.';
      traps = [
        trap(ineqPlain(v, op, X), 'ineq-flip', 'The amount left over must be ' + phrase + ' ' + fmt(R) + ', which puts a ceiling on the number of ' + what.split(' ')[0] + '. When you divide by ' + T(fmt(-c)) + ' the symbol reverses: ' + T(ineqTexStr(v, finalOp, X)) + '.'),
        trap(ineqPlain(v, flipStrict(finalOp), X), 'misread', '"' + phrase + '" ' + (op === '>=' ? 'includes leaving exactly ' + fmt(R) + ', so after solving the symbol keeps its "or equal" bar: ' + T('\\le') + '.' : 'means strictly more than ' + fmt(R) + ' must remain, so the solved symbol is strict: ' + T('\\lt') + '.')),
        trap(ineqPlain(v, finalOp, nice((G + R) / c)), 'sign', 'Moving the ' + T(fmt(G)) + ' across: ' + T(fmt(R) + ' - ' + fmt(G) + ' = ' + fmt(R - G)) + ', then divide by ' + T(fmt(-c)) + '.'),
        trap(ineqPlain(v, finalOp, nice(G / c)), 'formula', 'The ' + fmt(R) + ' that must stay is part of the inequality: ' + T(eqTex) + '.')
      ];
      steps = ['Inequality: ' + T(eqTex), 'Subtract ' + T(fmt(G)) + ': ' + T('-' + fmt(c) + v + ' ' + OPTEX[op] + ' ' + fmt(R - G)), 'Divide by ' + T(fmt(-c)) + ' and flip the symbol: ' + T(ineqTexStr(v, finalOp, X))];
      op = finalOp; B = G;
    } else if (kind === 'pool') {
      neg = true;
      op = pick(rng, ['<', '<=']); phrase = phraseFor(rng, op);
      var vol = pick(rng, [3000, 4000, 5000, 6000]), rate = pick(rng, [100, 150, 200, 250]); X = ri(rng, 6, 20); var low = vol - rate * X;
      if (low <= 0) { X = Math.floor(vol / rate) - 2; low = vol - rate * X; }
      v = 'm'; what = 'minutes';
      story = 'A pool holds ' + fmt(vol) + ' L and drains at ' + fmt(rate) + ' L per minute. A sensor sounds once the water is ' + phrase + ' ' + fmt(low) + ' L.';
      eqTex = fmt(vol) + ' - ' + fmt(rate) + v + ' ' + OPTEX[op] + ' ' + fmt(low);
      eqDesc = 'starting water minus ' + fmt(rate) + ' L per minute × ' + T(v) + ', compared with the alarm level';
      var fo = FLIP[op];
      flipNote = 'Dividing by ' + T(fmt(-rate)) + ' reverses the symbol.';
      traps = [
        trap(ineqPlain(v, op, X), 'ineq-flip', 'After subtracting ' + fmt(vol) + ' you divide by ' + T(fmt(-rate)) + ', a negative, so the symbol reverses: the alarm sounds after ' + T(ineqTexStr(v, fo, X)) + ' minutes.'),
        trap(ineqPlain(v, flipStrict(fo), X), 'misread', '"' + phrase + '" ' + (op === '<' ? 'is strict (exactly ' + fmt(low) + ' L does not trigger it), so the solved symbol is ' + T('\\gt') + ' with no bar.' : 'includes exactly ' + fmt(low) + ' L, so the solved symbol keeps the bar: ' + T('\\ge') + '.')),
        trap(ineqPlain(v, fo, nice((vol + low) / rate)), 'sign', 'Subtracting ' + T(fmt(vol)) + ' from both sides: ' + T(fmt(low) + ' - ' + fmt(vol) + ' = ' + fmt(low - vol)) + '.'),
        trap(ineqPlain(v, fo, nice(vol / rate)), 'formula', 'The alarm level ' + fmt(low) + ' L belongs in the inequality: ' + T(eqTex) + '.')
      ];
      steps = ['Inequality: ' + T(eqTex), 'Subtract ' + T(fmt(vol)) + ': ' + T('-' + fmt(rate) + v + ' ' + OPTEX[op] + ' ' + fmt(low - vol)), 'Divide by ' + T(fmt(-rate)) + ' and flip the symbol: ' + T(ineqTexStr(v, fo, X))];
      op = fo; B = vol;
    } else {
      // average
      op = pick(rng, ['>=', '>=', '>']); phrase = phraseFor(rng, op);
      var target = pick(rng, [80, 85, 88, 90]), s1 = ri(rng, 72, 95), s2 = ri(rng, 72, 95), s3 = ri(rng, 72, 95);
      X = 4 * target - (s1 + s2 + s3);
      if (X > 100) { s1 = 95; s2 = 92; s3 = 94; X = 4 * target - (s1 + s2 + s3); }
      v = 's'; what = 'the fourth score';
      story = name + '’s first three test scores are ' + s1 + ', ' + s2 + ' and ' + s3 + '. To get the grade ' + name + ' wants, the average of four tests must be ' + phrase + ' ' + target + '.';
      eqTex = '\\frac{' + s1 + ' + ' + s2 + ' + ' + s3 + ' + ' + v + '}{4} ' + OPTEX[op] + ' ' + target;
      eqDesc = 'the sum of the four scores divided by 4, compared with ' + target;
      traps = [
        trap(ineqPlain(v, FLIP[op], X), 'misread', 'An average that is "' + phrase + '" ' + target + ' must be ' + target + (op === '>=' ? ' or higher' : ' or higher, but not equal') + ', so the symbol opens toward bigger scores: ' + T(OPTEX[op]) + '.'),
        trap(ineqPlain(v, flipStrict(op), X), 'misread', '"' + phrase + '" ' + (op === '>=' ? 'includes an average of exactly ' + target + ': use ' + T('\\ge') + '.' : 'excludes an average of exactly ' + target + ': use ' + T('\\gt') + '.')),
        trap(ineqPlain(v, op, target - (s1 + s2 + s3) / 3), 'formula', 'There are four tests, so multiply the target by 4 first: ' + T('4 \\times ' + target + ' = ' + (4 * target)) + ', then subtract the three scores.'),
        trap(ineqPlain(v, op, 4 * target + (s1 + s2 + s3)), 'sign', 'The three known scores are subtracted from ' + T(fmt(4 * target)) + ', not added: ' + T(fmt(4 * target) + ' - ' + fmt(s1 + s2 + s3) + ' = ' + fmt(X)) + '.')
      ];
      steps = ['Inequality: ' + T(eqTex), 'Multiply both sides by 4: ' + T(fmt(s1 + s2 + s3) + ' + ' + v + ' ' + OPTEX[op] + ' ' + fmt(4 * target)), 'Subtract ' + T(fmt(s1 + s2 + s3)) + ': ' + T(ineqTexStr(v, op, X))];
    }
    var answer = { type: 'inequality', value: ineqPlain(v, op, X) };
    var tp = op.indexOf('>') >= 0 ? X + 1 : X - 1;
    var letDesc = kind === 'average' ? 'Let ' + T(v) + ' be the fourth test score.' : 'Let ' + T(v) + ' be the number of ' + what + '.';
    return {
      prompt: story + ' ' + letDesc + ' <b>Write and solve an inequality for ' + T(v) + '.</b><br><small>Answer like ' + T(v + ' \\le 4') + '.</small>',
      answer: answer, traps: cleanTraps(answer, traps),
      hints: ['Find the key phrase ("' + phrase + '") and turn it into a symbol. Then build the expression: ' + eqDesc + '.',
        'The inequality is ' + T(eqTex) + '. Solve it like an equation' + (neg ? ', but remember what dividing by a negative does to the symbol.' : '.'),
        steps[1] + (flipNote ? ' ' + flipNote : '')],
      steps: steps.concat(['Solution: ' + T(ineqTexStr(v, op, X))]),
      check: 'Test ' + T(v + ' = ' + fmt(tp)) + ' in the story: work out the amount and ask whether it really is "' + phrase + '" the number in the story. Then check that ' + T(v + ' = ' + fmt(X)) + ' lands exactly on that number.'
    };
  }

  LOFT.registerSkill({
    id: 'ineq.story', unit: 6, name: 'Inequalities from stories', sol: '8.PFA.5',
    blurb: '"At most $40": 10 + 2.5g ≤ 40 — how many games?',
    tags: ['misread', 'ineq-flip', 'sign'],
    prereqs: ['ineq.solve'],
    gen: genIneqStory
  });
})();
