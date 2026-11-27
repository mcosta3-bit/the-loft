/* The Loft — Unit 10: Algebra 1 preview.
   Skills: alg1.exponents, alg1.scinot, alg1.slope2pts, alg1.fnotation, alg1.systems, alg1.literal */
(function () {
  var U = LOFT.util;
  var tex = U.tex, dtex = U.dtex, fmt = U.fmt, ri = U.randInt, pick = U.pick, frac = U.frac, paren = U.paren, coef = U.coef;

  /* ---------- shared helpers ---------- */
  var LETTERS = ['x', 'y', 'n', 'a', 'b', 't', 'm', 'k', 's', 'w', 'c', 'r', 'u', 'v', 'z'];
  function letter(rng, avoid) { var v, g = 0; do { v = pick(rng, LETTERS); } while (avoid && avoid.indexOf(v) >= 0 && g++ < 40); return v; }
  function isInt(n) { return typeof n === 'number' && isFinite(n) && Math.round(n) === n; }
  function signed(n) { return (n < 0 ? ' - ' : ' + ') + fmt(Math.abs(n)); }
  function texPt(x, y) { return tex('(' + fmt(x) + ',\\ ' + fmt(y) + ')'); }
  function dollars(n) { return '$' + fmt(n); }

  // Collects traps, silently dropping anything equal to the answer, duplicated, or malformed.
  function trapper(answer) {
    var list = [];
    function equalsAnswer(m) {
      if (answer.type === 'expression') return U.exprEquivalent(answer.value, String(m), answer.vars);
      var txt = answer.type === 'point' ? '(' + m[0] + ',' + m[1] + ')' : String(m);
      return U.checkAnswer(answer, txt).correct;
    }
    function dup(a, b) {
      switch (answer.type) {
        case 'numeric': return Math.abs(a - b) < 1e-9;
        case 'expression': return U.exprEquivalent(String(a), String(b), answer.vars);
        case 'point': return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
        default: return a === b;
      }
    }
    return {
      list: list,
      add: function (match, tag, note) {
        if (match == null) return;
        if (answer.type === 'numeric' && !(typeof match === 'number' && isFinite(match))) return;
        if (answer.type === 'point' && !(isFinite(match[0]) && isFinite(match[1]))) return;
        if (answer.type === 'expression' && !U.compileExpr(String(match))) return;
        if (equalsAnswer(match)) return;
        for (var i = 0; i < list.length; i++) if (dup(list[i].match, match)) return;
        list.push({ match: match, tag: tag, note: note });
      }
    };
  }

  // c·v^e in TeX / plain syntax; negative exponents become reciprocals
  function powTex(c, v, e) {
    if (e === 0) return fmt(c);
    var base = Math.abs(e) === 1 ? v : v + '^{' + Math.abs(e) + '}';
    if (e > 0) return coef(c, base);
    return '\\frac{' + fmt(c) + '}{' + base + '}';
  }
  function powPlain(c, v, e) {
    if (e === 0) return fmt(c);
    var base = Math.abs(e) === 1 ? v : v + '^' + Math.abs(e);
    if (e > 0) return c === 1 ? base : fmt(c) + base;
    return (c === 1 ? '1' : fmt(c)) + '/' + base;
  }
  function sciTex(m, e) { return fmt(m) + ' \\times 10^{' + e + '}'; }
  // exact decimal string for m × 10^e (e may be negative)
  function decStr(m, e) {
    var dec = (String(m).split('.')[1] || '').length;
    var places = Math.max(0, dec - e);
    var val = m * Math.pow(10, e);
    return places ? val.toFixed(places) : U.commas(Math.round(val));
  }
  function sciVal(m, e) { return parseFloat((m * Math.pow(10, e)).toFixed(10)); }
  function cases(e1, e2) { return dtex('\\begin{cases} ' + e1 + ' \\\\ ' + e2 + ' \\end{cases}'); }
  function linTex(a, b, v) { return U.linear(a, b, v); }

  /* =====================================================================
     1. Laws of exponents
     ===================================================================== */
  LOFT.registerSkill({
    id: 'alg1.exponents', unit: 10, name: 'Laws of exponents', sol: 'A.EO.1',
    blurb: 'Simplify (2x²)³ or x³ · x⁴ or x⁻²',
    tags: ['formula', 'distribute', 'sign', 'like-terms'],
    gen: function (d, rng) {
      var v = letter(rng), kind;
      if (d === 1) kind = pick(rng, ['prod', 'prod', 'numprod', 'powpow', 'zero']);
      else if (d === 2) kind = pick(rng, ['quot', 'powprod', 'coefprod', 'twovar', 'numquot']);
      else kind = pick(rng, ['neg', 'negprod', 'negpow', 'negnum', 'negquot', 'negcoef']);
      var verb = pick(rng, ['Simplify', 'Simplify using the exponent laws', 'Write in simplest form']);
      var ans, T, a, b, c, p;

      switch (kind) {
        case 'prod': {
          a = ri(rng, 2, 6); b = ri(rng, 2, 7);
          ans = { type: 'expression', value: powPlain(1, v, a + b), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(1, v, a * b), 'formula', 'Looks like the exponents got multiplied. When you MULTIPLY powers with the same base, you ADD the exponents: ' + tex(v + '^{' + a + '} \\cdot ' + v + '^{' + b + '} = ' + v + '^{' + a + '+' + b + '}') + '.');
          T.add(powPlain(2, v, a + b), 'like-terms', 'The 2 in front suggests this was treated like adding like terms. It is a product, so there is no coefficient to add — just add the exponents.');
          return {
            prompt: verb + ': ' + tex(v + '^{' + a + '} \\cdot ' + v + '^{' + b + '}'),
            answer: ans, traps: T.list,
            hints: ['Same base, being multiplied. Which exponent law is that?', 'Keep the base ' + tex(v) + ' and ADD the exponents: ' + tex(a + ' + ' + b) + '.', tex(a + ' + ' + b + ' = ' + (a + b)) + ', so the answer is ' + tex(v) + ' to that power.'],
            steps: ['Product rule: ' + tex(v + '^{m} \\cdot ' + v + '^{n} = ' + v + '^{m+n}') + '.', tex(v + '^{' + a + '} \\cdot ' + v + '^{' + b + '} = ' + v + '^{' + a + '+' + b + '}') + '.', 'Answer: ' + tex(powTex(1, v, a + b)) + '.'],
            check: 'Count factors: ' + tex(v + '^{' + a + '}') + ' is ' + a + ' copies of ' + tex(v) + ' and ' + tex(v + '^{' + b + '}') + ' is ' + b + ' more. Total copies = your exponent?'
          };
        }
        case 'numprod': {
          var base = pick(rng, [2, 2, 3, 5]);
          a = ri(rng, 1, 3); b = ri(rng, 1, 3);
          if (base === 5 && a + b > 3) b = 3 - a || 1;
          if (base === 3 && a + b > 4) b = 4 - a || 1;
          var val = Math.pow(base, a + b);
          ans = { type: 'numeric', value: val };
          T = trapper(ans);
          T.add(Math.pow(base, a * b), 'formula', 'That is ' + tex(base + '^{' + (a * b) + '}') + ' — the exponents were multiplied. Multiplying same-base powers means ADDING exponents.');
          T.add(Math.pow(base * base, a + b), 'formula', 'The bases got multiplied too (' + base + ' · ' + base + '). The base stays ' + base + '; only the exponents combine.');
          T.add(Math.pow(base, a) + Math.pow(base, b), 'like-terms', 'That is ' + tex(base + '^{' + a + '} + ' + base + '^{' + b + '}') + '. The dot means multiply the two powers, not add them.');
          return {
            prompt: 'Evaluate: ' + tex(base + '^{' + a + '} \\cdot ' + base + '^{' + b + '}'),
            answer: ans, traps: T.list,
            hints: ['Same base multiplied — combine into ONE power first, then evaluate.', 'Add the exponents: ' + tex(base + '^{' + a + '+' + b + '} = ' + base + '^{' + (a + b) + '}') + '.', 'Now compute ' + tex(base + '^{' + (a + b) + '}') + ' — multiply ' + base + ' by itself ' + (a + b) + ' times.'],
            steps: [tex(base + '^{' + a + '} \\cdot ' + base + '^{' + b + '} = ' + base + '^{' + a + '+' + b + '} = ' + base + '^{' + (a + b) + '}') + '.', tex(base + '^{' + (a + b) + '} = ' + val) + '.', 'Answer: ' + val + '.'],
            check: 'Evaluate each power separately (' + Math.pow(base, a) + ' and ' + Math.pow(base, b) + ') and multiply. Same result?'
          };
        }
        case 'powpow': {
          a = ri(rng, 2, 5); b = ri(rng, 2, 4);
          ans = { type: 'expression', value: powPlain(1, v, a * b), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(1, v, a + b), 'formula', 'The exponents were added. A power raised to a power means MULTIPLY the exponents: ' + tex('(' + v + '^{' + a + '})^{' + b + '} = ' + v + '^{' + a + ' \\cdot ' + b + '}') + '.');
          T.add(powPlain(b, v, a), 'formula', 'The outer exponent slid down to the front as a coefficient. It should multiply the inner exponent instead.');
          return {
            prompt: verb + ': ' + tex('\\left(' + v + '^{' + a + '}\\right)^{' + b + '}'),
            answer: ans, traps: T.list,
            hints: ['A power raised to another power. Which law handles stacked exponents?', 'Multiply the exponents: ' + tex(a + ' \\cdot ' + b) + '.', tex(a + ' \\cdot ' + b + ' = ' + (a * b)) + ', so it is ' + tex(v) + ' to that power.'],
            steps: ['Power of a power: ' + tex('(' + v + '^{m})^{n} = ' + v + '^{mn}') + '.', tex('(' + v + '^{' + a + '})^{' + b + '} = ' + v + '^{' + a + ' \\cdot ' + b + '} = ' + v + '^{' + (a * b) + '}') + '.', 'Answer: ' + tex(powTex(1, v, a * b)) + '.'],
            check: 'Write it out: ' + tex(v + '^{' + a + '}') + ' multiplied by itself ' + b + ' times. Add those ' + b + ' copies of ' + a + ' — do you get your exponent?'
          };
        }
        case 'zero': {
          var sub = pick(rng, ['num', 'coef', 'paren']);
          if (sub === 'num') {
            a = ri(rng, 3, 12);
            ans = { type: 'numeric', value: 1 }; T = trapper(ans);
            T.add(0, 'formula', 'Anything (except 0) to the zero power is 1, not 0. Think of ' + tex(a + '^{1} \\div ' + a + '^{1}') + '.');
            T.add(a, 'formula', 'That is ' + tex(a + '^{1}') + '. A zero exponent means no factors of ' + a + ' at all — the value is 1.');
            return {
              prompt: 'Evaluate: ' + tex(a + '^{0}'), answer: ans, traps: T.list,
              hints: ['What does a zero exponent always give (for a nonzero base)?', 'Use the quotient rule: ' + tex(a + '^{2} \\div ' + a + '^{2} = ' + a + '^{0}') + ', and a number divided by itself is…', 'A nonzero number to the zero power is always 1.'],
              steps: [tex(a + '^{0} = ' + a + '^{2-2} = \\frac{' + a + '^{2}}{' + a + '^{2}} = \\frac{' + (a * a) + '}{' + (a * a) + '}') + '.', 'Answer: 1.'],
              check: 'Pattern check: ' + tex(a + '^{2} = ' + (a * a)) + ', ' + tex(a + '^{1} = ' + a) + ' — each step divides by ' + a + '. One more step gives…?'
            };
          }
          c = ri(rng, 2, 9);
          if (sub === 'coef') {
            ans = { type: 'numeric', value: c }; T = trapper(ans);
            T.add(1, 'order-ops', 'The exponent 0 belongs only to ' + tex(v) + ', not to the ' + c + '. ' + tex(v + '^{0} = 1') + ', then multiply by ' + c + '.');
            T.add(0, 'formula', tex(v + '^{0}') + ' is 1, not 0 — so the expression is ' + c + ' · 1.');
            return {
              prompt: verb + ': ' + tex(c + v + '^{0}'), answer: ans, traps: T.list,
              hints: ['Which part does the exponent 0 apply to — just the variable, or the coefficient too?', 'Only ' + tex(v) + ' is raised to 0, and ' + tex(v + '^{0} = 1') + '.', 'So you have ' + c + ' · 1.'],
              steps: ['Exponents apply only to what they touch: ' + tex(c + v + '^{0} = ' + c + ' \\cdot ' + v + '^{0}') + '.', tex(v + '^{0} = 1') + ', so ' + tex(c + ' \\cdot 1 = ' + c) + '.', 'Answer: ' + c + '.'],
              check: 'Try ' + tex(v + ' = 2') + ': ' + tex(c + ' \\cdot 2^{0} = ' + c + ' \\cdot 1') + '. Match?'
            };
          }
          ans = { type: 'numeric', value: 1 }; T = trapper(ans);
          T.add(c, 'order-ops', 'The parentheses put the ' + c + ' inside the zero power too, so the whole thing is 1, not ' + c + '.');
          T.add(0, 'formula', 'A zero exponent gives 1, never 0.');
          return {
            prompt: verb + ': ' + tex('(' + c + v + ')^{0}'), answer: ans, traps: T.list,
            hints: ['Look at where the parentheses are. What is being raised to the zero power?', 'The entire quantity ' + tex(c + v) + ' is the base.', 'Any nonzero base to the 0 power is 1.'],
            steps: ['The base is the whole quantity ' + tex(c + v) + '.', tex('(\\text{anything nonzero})^{0} = 1') + '.', 'Answer: 1.'],
            check: 'Pick ' + tex(v + ' = 1') + ': ' + tex('(' + c + ')^{0}') + ' — a number to the zero power is…?'
          };
        }
        case 'quot': {
          var q = ri(rng, 1, 4), c2 = ri(rng, 2, 4); c = q * c2;
          b = ri(rng, 2, 4); a = b + ri(rng, 1, 4);
          var useCoef = U.chance(rng, 0.7);
          if (!useCoef) { c = 1; c2 = 1; q = 1; }
          ans = { type: 'expression', value: powPlain(q, v, a - b), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(q, v, a + b), 'formula', 'The exponents were added. Dividing powers with the same base means SUBTRACT the exponents: ' + tex(a + ' - ' + b) + '.');
          if (useCoef) T.add(powPlain(c - c2, v, a - b), 'inverse', 'The coefficients were subtracted (' + c + ' − ' + c2 + '). Coefficients DIVIDE: ' + tex('\\frac{' + c + '}{' + c2 + '} = ' + q) + '. Only the exponents subtract.');
          if (a % b === 0 && a / b !== a - b) T.add(powPlain(q, v, a / b), 'formula', 'The exponents were divided. The quotient rule subtracts them: ' + tex(a + ' - ' + b + ' = ' + (a - b)) + '.');
          var top = powTex(c, v, a), bot = powTex(c2, v, b);
          return {
            prompt: verb + ': ' + tex('\\frac{' + top + '}{' + bot + '}'), answer: ans, traps: T.list,
            hints: ['Same base, top and bottom. Which law applies — and what happens to any coefficients?', (useCoef ? 'Divide the coefficients: ' + tex('\\frac{' + c + '}{' + c2 + '} = ' + q) + '. Then ' : '') + 'subtract the exponents: ' + tex(a + ' - ' + b) + '.', tex(a + ' - ' + b + ' = ' + (a - b)) + (useCoef ? ', with coefficient ' + q : '') + '.'],
            steps: ['Quotient rule: ' + tex('\\frac{' + v + '^{m}}{' + v + '^{n}} = ' + v + '^{m-n}') + (useCoef ? '; coefficients divide separately.' : '.'), (useCoef ? tex('\\frac{' + c + '}{' + c2 + '} = ' + q) + ' and ' : '') + tex(v + '^{' + a + '-' + b + '} = ' + v + '^{' + (a - b) + '}') + '.', 'Answer: ' + tex(powTex(q, v, a - b)) + '.'],
            check: 'Cancel: cross out ' + b + ' copies of ' + tex(v) + ' from top and bottom. How many are left on top?'
          };
        }
        case 'powprod': {
          c = ri(rng, 2, 5); b = c > 3 ? 2 : ri(rng, 2, 3); a = ri(rng, 1, 4);
          var cb = Math.pow(c, b);
          ans = { type: 'expression', value: powPlain(cb, v, a * b), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(c, v, a * b), 'distribute', 'The outer exponent reached ' + tex(v) + ' but skipped the coefficient. Everything inside gets raised: ' + tex(c + '^{' + b + '} = ' + cb) + '.');
          T.add(powPlain(cb, v, a + b), 'formula', 'The exponents were added. Power of a power multiplies them: ' + tex(a + ' \\cdot ' + b + ' = ' + (a * b)) + '.');
          T.add(powPlain(c * b, v, a * b), 'formula', 'The coefficient was multiplied by ' + b + ' instead of raised to the ' + b + '. ' + tex(c + '^{' + b + '} = ' + cb) + '.');
          return {
            prompt: verb + ': ' + tex('(' + powTex(c, v, a) + ')^{' + b + '}'), answer: ans, traps: T.list,
            hints: ['The exponent outside the parentheses applies to EVERY factor inside — coefficient included.', 'Raise the coefficient: ' + tex(c + '^{' + b + '}') + '. Multiply the exponents on ' + tex(v) + ': ' + tex(a + ' \\cdot ' + b) + '.', tex(c + '^{' + b + '} = ' + cb) + ' and ' + tex(a + ' \\cdot ' + b + ' = ' + (a * b)) + '.'],
            steps: ['Power of a product: ' + tex('(' + c + v + '^{' + a + '})^{' + b + '} = ' + c + '^{' + b + '} \\cdot (' + v + '^{' + a + '})^{' + b + '}') + '.', tex(c + '^{' + b + '} = ' + cb) + ' and ' + tex('(' + v + '^{' + a + '})^{' + b + '} = ' + v + '^{' + (a * b) + '}') + '.', 'Answer: ' + tex(powTex(cb, v, a * b)) + '.'],
            check: 'Substitute ' + tex(v + ' = 1') + ': the original becomes ' + tex(c + '^{' + b + '} = ' + cb) + '. Does your coefficient match?'
          };
        }
        case 'coefprod': {
          var c1 = ri(rng, 2, 6); c2 = ri(rng, 2, 6); a = ri(rng, 1, 5); b = ri(rng, 1, 5);
          ans = { type: 'expression', value: powPlain(c1 * c2, v, a + b), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(c1 + c2, v, a + b), 'like-terms', 'The coefficients were added (' + c1 + ' + ' + c2 + '). This is a product, so coefficients MULTIPLY: ' + (c1 * c2) + '.');
          T.add(powPlain(c1 * c2, v, a * b), 'formula', 'The exponents were multiplied. Same base, multiplied: ADD the exponents, ' + tex(a + ' + ' + b + ' = ' + (a + b)) + '.');
          return {
            prompt: verb + ': ' + tex('(' + powTex(c1, v, a) + ')(' + powTex(c2, v, b) + ')'), answer: ans, traps: T.list,
            hints: ['Handle the numbers and the variable parts separately.', 'Numbers: ' + tex(c1 + ' \\cdot ' + c2) + '. Variables: ' + tex(v + '^{' + a + '} \\cdot ' + v + '^{' + b + '}') + ' — add the exponents.', tex(c1 + ' \\cdot ' + c2 + ' = ' + (c1 * c2)) + ' and ' + tex(a + ' + ' + b + ' = ' + (a + b)) + '.'],
            steps: ['Regroup: ' + tex('(' + c1 + ' \\cdot ' + c2 + ')(' + v + '^{' + a + '} \\cdot ' + v + '^{' + b + '})') + '.', tex(c1 + ' \\cdot ' + c2 + ' = ' + (c1 * c2)) + ' and ' + tex(v + '^{' + a + '+' + b + '} = ' + v + '^{' + (a + b) + '}') + '.', 'Answer: ' + tex(powTex(c1 * c2, v, a + b)) + '.'],
            check: 'Set ' + tex(v + ' = 1') + ': the product is just ' + tex(c1 + ' \\cdot ' + c2) + '. Is that your coefficient?'
          };
        }
        case 'twovar': {
          var w = letter(rng, [v]);
          c1 = ri(rng, 2, 5); c2 = ri(rng, 2, 4); a = ri(rng, 1, 4); b = ri(rng, 1, 3); p = ri(rng, 1, 4); var q2 = ri(rng, 1, 3);
          var plain = fmt(c1 * c2) + v + '^' + (a + p) + w + '^' + (b + q2);
          var tx = fmt(c1 * c2) + v + '^{' + (a + p) + '}' + w + '^{' + (b + q2) + '}';
          ans = { type: 'expression', value: plain, vars: [v, w], mustSimplify: true };
          T = trapper(ans);
          T.add(fmt(c1 * c2) + v + '^' + (a * p) + w + '^' + (b * q2), 'formula', 'The exponents were multiplied. When multiplying, add the exponents of each matching base.');
          T.add(fmt(c1 + c2) + v + '^' + (a + p) + w + '^' + (b + q2), 'like-terms', 'Coefficients were added. In a product they multiply: ' + tex(c1 + ' \\cdot ' + c2 + ' = ' + (c1 * c2)) + '.');
          return {
            prompt: verb + ': ' + tex('(' + c1 + v + '^{' + a + '}' + w + '^{' + b + '})(' + c2 + v + '^{' + p + '}' + w + '^{' + q2 + '})'), answer: ans, traps: T.list,
            hints: ['Group the numbers, the ' + tex(v) + "'s, and the " + tex(w) + "'s separately.", 'Numbers multiply: ' + tex(c1 + ' \\cdot ' + c2) + '. For each base, add its exponents.', tex(v + '^{' + a + '+' + p + '}') + ' and ' + tex(w + '^{' + b + '+' + q2 + '}') + ' with coefficient ' + (c1 * c2) + '.'],
            steps: [tex('(' + c1 + ' \\cdot ' + c2 + ')(' + v + '^{' + a + '} \\cdot ' + v + '^{' + p + '})(' + w + '^{' + b + '} \\cdot ' + w + '^{' + q2 + '})') + '.', tex((c1 * c2) + ' \\cdot ' + v + '^{' + (a + p) + '} \\cdot ' + w + '^{' + (b + q2) + '}') + '.', 'Answer: ' + tex(tx) + '.'],
            check: 'Count the ' + tex(v) + ' factors: ' + a + ' + ' + p + '. Count the ' + tex(w) + ' factors: ' + b + ' + ' + q2 + '. Match your exponents?'
          };
        }
        case 'numquot': {
          base = pick(rng, [2, 3, 4, 5, 10]); b = ri(rng, 1, 3); a = b + ri(rng, 1, 3);
          if (base >= 4 && a > 4) a = 4;
          if (a <= b) a = b + 1;
          val = Math.pow(base, a - b);
          ans = { type: 'numeric', value: val }; T = trapper(ans);
          T.add(Math.pow(base, a + b), 'formula', 'That is ' + tex(base + '^{' + (a + b) + '}') + ' — the exponents were added. Dividing means SUBTRACT: ' + tex(a + ' - ' + b) + '.');
          T.add(1, 'formula', 'The bases were divided to make 1. The base stays ' + base + '; only the exponents subtract.');
          if (a % b === 0) T.add(Math.pow(base, a / b), 'formula', 'The exponents were divided. The quotient rule subtracts them.');
          return {
            prompt: 'Evaluate: ' + tex('\\frac{' + base + '^{' + a + '}}{' + base + '^{' + b + '}}'), answer: ans, traps: T.list,
            hints: ['Same base on top and bottom. Combine into one power before evaluating.', 'Subtract the exponents: ' + tex(base + '^{' + a + '-' + b + '}') + '.', tex(base + '^{' + (a - b) + '}') + ' — now multiply it out.'],
            steps: [tex('\\frac{' + base + '^{' + a + '}}{' + base + '^{' + b + '}} = ' + base + '^{' + a + '-' + b + '} = ' + base + '^{' + (a - b) + '}') + '.', tex(base + '^{' + (a - b) + '} = ' + val) + '.', 'Answer: ' + val + '.'],
            check: 'Compute top and bottom separately: ' + Math.pow(base, a) + ' ÷ ' + Math.pow(base, b) + '. Same number?'
          };
        }
        case 'neg': {
          a = ri(rng, 2, 5);
          ans = { type: 'expression', value: powPlain(1, v, -a), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add('-' + v + '^' + a, 'sign', 'A negative exponent does not make the value negative. It means "reciprocal": ' + tex(v + '^{-' + a + '} = \\frac{1}{' + v + '^{' + a + '}}') + '.');
          T.add('-1/' + v + '^' + a, 'sign', 'You flipped it — good — but the negative sign should disappear once the exponent is positive. No minus in the answer.');
          return {
            prompt: 'Write with positive exponents: ' + tex(v + '^{-' + a + '}'), answer: ans, traps: T.list,
            hints: ['A negative exponent is an instruction to flip (take the reciprocal), not a minus sign on the value.', 'Move ' + tex(v + '^{' + a + '}') + ' to the denominator with a positive exponent.', 'It is 1 over ' + tex(v + '^{' + a + '}') + '.'],
            steps: ['Negative exponent rule: ' + tex(v + '^{-n} = \\frac{1}{' + v + '^{n}}') + '.', tex(v + '^{-' + a + '} = \\frac{1}{' + v + '^{' + a + '}}') + '.', 'Answer: ' + tex(powTex(1, v, -a)) + '.'],
            check: 'Try ' + tex(v + ' = 2') + ': ' + tex('2^{-' + a + '} = \\frac{1}{' + Math.pow(2, a) + '}') + ' — positive and small. Does yours give that?'
          };
        }
        case 'negprod': {
          a = ri(rng, 1, 5); b = ri(rng, 1, 6); if (b === a) b++;
          var e = a - b;
          ans = { type: 'expression', value: powPlain(1, v, e), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(1, v, -e), 'sign', 'The sign of the final exponent flipped. ' + tex(a + ' + (-' + b + ') = ' + e) + (e < 0 ? ', which is negative — so the power belongs in the denominator.' : ', which is positive — no fraction needed.'));
          T.add(powPlain(1, v, a + b), 'sign', 'That used ' + tex(a + ' - (-' + b + ') = ' + (a + b)) + '. Multiplying means ADD the exponents: ' + tex(a + ' + (-' + b + ')') + '.');
          return {
            prompt: 'Simplify and write with positive exponents: ' + tex(v + '^{' + a + '} \\cdot ' + v + '^{-' + b + '}'), answer: ans, traps: T.list,
            hints: ['Same base multiplied — add the exponents, keeping their signs.', tex(a + ' + (-' + b + ')') + ' — what is that?', 'The exponent is ' + e + '. ' + (e < 0 ? 'Negative, so flip to a fraction with exponent ' + (-e) + '.' : 'Positive, so you are done.')],
            steps: ['Add exponents: ' + tex(v + '^{' + a + ' + (-' + b + ')} = ' + v + '^{' + e + '}') + '.', (e < 0 ? tex(v + '^{' + e + '} = \\frac{1}{' + v + '^{' + (-e) + '}}') + '.' : 'The exponent is already positive.'), 'Answer: ' + tex(powTex(1, v, e)) + '.'],
            check: 'Think of ' + tex(v + '^{-' + b + '}') + ' as ' + tex('\\frac{1}{' + v + '^{' + b + '}}') + ' and cancel copies of ' + tex(v) + '. Which side has leftovers, and how many?'
          };
        }
        case 'negpow': {
          a = ri(rng, 1, 3); b = ri(rng, 2, 3);
          ans = { type: 'expression', value: powPlain(1, v, -a * b), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(1, v, a * b), 'sign', 'The negative on the exponent got dropped: ' + tex('(-' + a + ') \\cdot ' + b + ' = -' + (a * b)) + ', so the answer is a reciprocal.');
          T.add(powPlain(1, v, -a + b), 'formula', 'The exponents were added. Power of a power MULTIPLIES them: ' + tex('(-' + a + ')(' + b + ')') + '.');
          T.add('-' + powPlain(1, v, a * b), 'sign', 'The negative exponent became a negative value. Negative exponents mean reciprocal, not negative.');
          return {
            prompt: 'Simplify and write with positive exponents: ' + tex('\\left(' + v + '^{-' + a + '}\\right)^{' + b + '}'), answer: ans, traps: T.list,
            hints: ['Power of a power: multiply the exponents — and keep the sign.', tex('(-' + a + ') \\cdot ' + b + ' = -' + (a * b)) + '.', 'A negative exponent flips to the denominator: 1 over ' + tex(v + '^{' + (a * b) + '}') + '.'],
            steps: [tex('(' + v + '^{-' + a + '})^{' + b + '} = ' + v + '^{(-' + a + ')(' + b + ')} = ' + v + '^{-' + (a * b) + '}') + '.', tex(v + '^{-' + (a * b) + '} = \\frac{1}{' + v + '^{' + (a * b) + '}}') + '.', 'Answer: ' + tex(powTex(1, v, -a * b)) + '.'],
            check: 'Flip first instead: ' + tex('\\left(\\frac{1}{' + v + '^{' + a + '}}\\right)^{' + b + '}') + '. Same answer either order?'
          };
        }
        case 'negnum': {
          base = pick(rng, [2, 2, 3, 4, 5, 10]); a = base >= 4 ? ri(rng, 1, 2) : ri(rng, 1, 3);
          var den = Math.pow(base, a);
          ans = { type: 'numeric', value: 1 / den, tolerance: 0.0005 }; T = trapper(ans);
          T.add(-den, 'sign', 'A negative exponent does not mean a negative number. ' + tex(base + '^{-' + a + '} = \\frac{1}{' + base + '^{' + a + '}}') + ', a small positive fraction.');
          T.add(-1 / den, 'sign', 'The reciprocal is right, but the minus should vanish once you flip. The value is positive.');
          T.add(base * a === den ? null : -(base * a), 'formula', 'That looks like ' + tex('-(' + base + ' \\cdot ' + a + ')') + '. An exponent means repeated multiplication, and the negative means reciprocal.');
          return {
            prompt: 'Evaluate ' + tex(base + '^{-' + a + '}') + '. Give a fraction or decimal.', answer: ans, traps: T.list,
            hints: ['A negative exponent means take the reciprocal of the positive power.', 'First find ' + tex(base + '^{' + a + '}') + ', then write 1 over it.', tex(base + '^{' + a + '} = ' + den) + ', so the answer is ' + tex('\\frac{1}{' + den + '}') + '.'],
            steps: [tex(base + '^{-' + a + '} = \\frac{1}{' + base + '^{' + a + '}}') + '.', tex(base + '^{' + a + '} = ' + den) + '.', 'Answer: ' + tex('\\frac{1}{' + den + '}') + (String(1 / den).length <= 7 ? ' = ' + fmt(1 / den) : '') + '.'],
            check: 'Pattern: ' + tex(base + '^{1} = ' + base + ',\\ ' + base + '^{0} = 1') + ' — each step divides by ' + base + '. Keep going ' + a + ' more step' + (a > 1 ? 's' : '') + '.'
          };
        }
        case 'negquot': {
          a = ri(rng, 1, 4); b = a + ri(rng, 1, 4);
          ans = { type: 'expression', value: powPlain(1, v, a - b), vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add(powPlain(1, v, b - a), 'sign', 'The exponent came out positive, but ' + tex(a + ' - ' + b + ' = ' + (a - b)) + ' is negative, so the power belongs in the denominator.');
          T.add(powPlain(1, v, a + b), 'formula', 'The exponents were added. Dividing powers means subtract: ' + tex(a + ' - ' + b) + '.');
          return {
            prompt: 'Simplify and write with positive exponents: ' + tex('\\frac{' + v + '^{' + a + '}}{' + v + '^{' + b + '}}'), answer: ans, traps: T.list,
            hints: ['Quotient rule: subtract exponents, top minus bottom — even if the result is negative.', tex(a + ' - ' + b + ' = ' + (a - b)) + '.', 'A negative exponent means 1 over the positive power: ' + tex(v + '^{' + (b - a) + '}') + ' goes in the denominator.'],
            steps: [tex('\\frac{' + v + '^{' + a + '}}{' + v + '^{' + b + '}} = ' + v + '^{' + a + '-' + b + '} = ' + v + '^{' + (a - b) + '}') + '.', tex(v + '^{' + (a - b) + '} = \\frac{1}{' + v + '^{' + (b - a) + '}}') + '.', 'Answer: ' + tex(powTex(1, v, a - b)) + '.'],
            check: 'Cancel ' + a + ' copies of ' + tex(v) + ' from top and bottom. How many remain on the bottom?'
          };
        }
        default: { // negcoef: (c v)^-2
          c = pick(rng, [2, 3, 4, 5]); b = 2; if (c <= 3 && U.chance(rng, 0.4)) b = 3;
          cb = Math.pow(c, b);
          ans = { type: 'expression', value: '1/(' + cb + v + '^' + b + ')', vars: [v], mustSimplify: true };
          T = trapper(ans);
          T.add('-' + cb + v + '^' + b, 'sign', 'A negative exponent means reciprocal, not negative. Everything inside goes to the denominator.');
          T.add('1/(' + c + v + '^' + b + ')', 'distribute', 'The exponent reached ' + tex(v) + ' but skipped the coefficient. ' + tex(c + '^{' + b + '} = ' + cb) + ' belongs in the denominator too.');
          T.add(cb + '/' + v + '^' + b, 'formula', 'Only ' + tex(v) + ' got flipped. The exponent is on the whole parentheses, so the ' + c + ' flips as well.');
          return {
            prompt: 'Simplify and write with positive exponents: ' + tex('(' + c + v + ')^{-' + b + '}'), answer: ans, traps: T.list,
            hints: ['The exponent is on the whole parentheses. First flip, then raise every factor.', tex('(' + c + v + ')^{-' + b + '} = \\frac{1}{(' + c + v + ')^{' + b + '}}') + '.', 'Now ' + tex('(' + c + v + ')^{' + b + '} = ' + c + '^{' + b + '} ' + v + '^{' + b + '}') + ' and ' + tex(c + '^{' + b + '} = ' + cb) + '.'],
            steps: ['Reciprocal: ' + tex('(' + c + v + ')^{-' + b + '} = \\frac{1}{(' + c + v + ')^{' + b + '}}') + '.', 'Raise each factor: ' + tex('(' + c + v + ')^{' + b + '} = ' + cb + v + '^{' + b + '}') + '.', 'Answer: ' + tex('\\frac{1}{' + cb + v + '^{' + b + '}}') + '.'],
            check: 'Try ' + tex(v + ' = 1') + ': the original is ' + tex(c + '^{-' + b + '} = \\frac{1}{' + cb + '}') + '. Does yours give that?'
          };
        }
      }
    }
  });

  /* =====================================================================
     2. Scientific notation
     ===================================================================== */
  function sciChoice(rng, correctTex, wrongs) {
    // wrongs: [{tex, tag, note}] ; returns {answer, traps} with distinct options or null
    var opts = [correctTex], T = [];
    for (var i = 0; i < wrongs.length && opts.length < 4; i++) {
      var t = wrongs[i].tex.replace(/\s+/g, '');
      var dupe = opts.some(function (o) { return o.replace(/\s+/g, '') === t; });
      if (dupe) continue;
      opts.push(wrongs[i].tex);
      T.push({ match: opts.length - 1, tag: wrongs[i].tag, note: wrongs[i].note });
    }
    if (opts.length < 3) return null;
    return { answer: { type: 'choice', options: opts.map(function (o) { return tex(o); }), correct: 0, shuffle: true }, traps: T };
  }
  function mantissa(rng, d) { return U.chance(rng, d === 1 ? 0.4 : 0.6) ? ri(rng, 1, 9) + ri(rng, 1, 9) / 10 : ri(rng, 1, 9); }
  function placesWord(e) { return Math.abs(e) + ' place' + (Math.abs(e) === 1 ? '' : 's'); }

  LOFT.registerSkill({
    id: 'alg1.scinot', unit: 10, name: 'Scientific notation', sol: '8.NS.2 / A.EO.1',
    blurb: 'Write 0.00045 in scientific notation; (3 × 10⁴)(5 × 10²)',
    tags: ['place-value', 'sign', 'formula'],
    gen: function (d, rng) {
      var kind;
      if (d === 1) kind = pick(rng, ['toSci', 'toStd', 'toSci', 'toStd', 'mul']);
      else if (d === 2) kind = pick(rng, ['toSciSmall', 'toStdSmall', 'mul', 'toSciSmall', 'div']);
      else kind = pick(rng, ['div', 'compare', 'mulNeg', 'divNeg', 'compare']);
      var m, e, N, ans, T, a, b, p, q, ch, guard;

      switch (kind) {
        case 'toSci': {
          m = mantissa(rng, d); e = ri(rng, 3, 8);
          N = decStr(m, e);
          var off = U.chance(rng, 0.5) ? 1 : -1;
          ch = sciChoice(rng, sciTex(m, e), [
            { tex: sciTex(m, e + off), tag: 'place-value', note: 'The exponent is off by one. Count how many places the decimal point moves from ' + N + ' to land just after the first digit: ' + e + '.' },
            { tex: sciTex(m * 10, e - 1), tag: 'place-value', note: 'That equals the right number, but in scientific notation the first factor must be at least 1 and less than 10. Move the decimal one more place.' },
            { tex: sciTex(m, -e), tag: 'sign', note: 'A negative exponent is for numbers smaller than 1. ' + N + ' is big, so the exponent is positive.' }
          ]);
          return {
            prompt: 'Write ' + N + ' in scientific notation.', answer: ch.answer, traps: ch.traps,
            hints: ['Put the decimal point right after the first nonzero digit, then count how many places it moved.', 'The first factor is ' + fmt(m) + '. Now count places from ' + N + '.', 'The decimal moved ' + placesWord(e) + ' to the left, and the number is large, so the exponent is +' + e + '.'],
            steps: ['First factor: ' + fmt(m) + ' (between 1 and 10).', 'Decimal moves ' + placesWord(e) + ' left; large number means positive exponent.', 'Answer: ' + tex(sciTex(m, e)) + '.'],
            check: 'Undo it: start at ' + fmt(m) + ' and move the decimal ' + e + ' places RIGHT, adding zeros. Do you land on ' + N + '?'
          };
        }
        case 'toStd': {
          m = mantissa(rng, d); e = ri(rng, 3, 7);
          var val = sciVal(m, e);
          ans = { type: 'numeric', value: val }; T = trapper(ans);
          T.add(sciVal(m, e - 1), 'place-value', 'One place short. The exponent ' + e + ' means move the decimal ' + e + ' places to the right — count the digits after the decimal point too.');
          T.add(sciVal(m, e + 1), 'place-value', 'One place too far. Move the decimal exactly ' + e + ' places to the right.');
          T.add(m * e, 'formula', 'That is ' + fmt(m) + ' × ' + e + '. The exponent is not a multiplier — ' + tex('10^{' + e + '}') + ' is a 1 followed by ' + e + ' zeros.');
          return {
            prompt: 'Write ' + tex(sciTex(m, e)) + ' in standard form (as an ordinary number).', answer: ans, traps: T.list,
            hints: ['A positive exponent means the number is large: move the decimal point to the right.', 'Move the decimal in ' + fmt(m) + ' exactly ' + e + ' places right, filling with zeros.', 'You get ' + decStr(m, e) + '.'],
            steps: [tex('10^{' + e + '}') + ' is 1 followed by ' + e + ' zeros.', 'Move the decimal in ' + fmt(m) + ' right ' + placesWord(e) + ': ' + decStr(m, e) + '.', 'Answer: ' + decStr(m, e) + '.'],
            check: 'Your number should have ' + (e + 1) + ' digits before the decimal point. Count them.'
          };
        }
        case 'toSciSmall': {
          m = mantissa(rng, d); e = ri(rng, 2, 5);
          N = decStr(m, -e);
          ch = sciChoice(rng, sciTex(m, -e), [
            { tex: sciTex(m, e), tag: 'sign', note: N + ' is smaller than 1, so the exponent must be negative.' },
            { tex: sciTex(m, -(e - 1)), tag: 'place-value', note: 'Count the places the decimal moves, not just the zeros. From ' + N + ' to ' + fmt(m) + ' is ' + placesWord(e) + '.' },
            { tex: sciTex(m * 10, -(e + 1)), tag: 'place-value', note: 'Same value, but the first factor must be between 1 and 10. ' + fmt(m * 10) + ' is too big.' }
          ]);
          return {
            prompt: 'Write ' + N + ' in scientific notation.', answer: ch.answer, traps: ch.traps,
            hints: ['Small number (less than 1) means a negative exponent. Find the first nonzero digit.', 'The first factor is ' + fmt(m) + '. Count how many places the decimal moves to get there.', 'It moves ' + placesWord(e) + ' to the right, so the exponent is −' + e + '.'],
            steps: ['First factor: ' + fmt(m) + '.', 'Decimal moves ' + placesWord(e) + ' right; a number less than 1 gets a negative exponent.', 'Answer: ' + tex(sciTex(m, -e)) + '.'],
            check: 'Undo it: start at ' + fmt(m) + ' and move the decimal ' + e + ' places LEFT. Do you land on ' + N + '?'
          };
        }
        case 'toStdSmall': {
          m = U.chance(rng, 0.5) ? ri(rng, 1, 9) + ri(rng, 1, 9) / 10 : ri(rng, 1, 9); e = ri(rng, 1, 3);
          val = sciVal(m, -e);
          ans = { type: 'numeric', value: val, tolerance: val * 1e-6 }; T = trapper(ans);
          T.add(sciVal(m, -(e + 1)), 'place-value', 'One zero too many. Move the decimal exactly ' + e + ' places to the left.');
          T.add(sciVal(m, -(e - 1)), 'place-value', 'One place short. Exponent −' + e + ' means ' + placesWord(e) + ' to the left.');
          T.add(sciVal(m, e), 'sign', 'A negative exponent makes the number SMALLER than 1 — move the decimal left, not right.');
          return {
            prompt: 'Write ' + tex(sciTex(m, -e)) + ' in standard form (as a decimal).', answer: ans, traps: T.list,
            hints: ['A negative exponent means a small number: the decimal moves left.', 'Move the decimal in ' + fmt(m) + ' exactly ' + e + ' places left, adding zeros.', 'That gives ' + decStr(m, -e) + '.'],
            steps: [tex('10^{-' + e + '}') + ' means divide by 10, ' + e + ' time' + (e > 1 ? 's' : '') + '.', 'Move the decimal in ' + fmt(m) + ' left ' + placesWord(e) + ': ' + decStr(m, -e) + '.', 'Answer: ' + decStr(m, -e) + '.'],
            check: 'Count: there should be ' + (e - 1) + ' zero' + (e - 1 === 1 ? '' : 's') + ' between the decimal point and the first nonzero digit.'
          };
        }
        case 'mul': case 'mulNeg': {
          guard = 0;
          do {
            a = ri(rng, 2, 9); b = ri(rng, 2, 9); p = ri(rng, 2, 6);
            q = kind === 'mulNeg' ? -ri(rng, 1, 5) : ri(rng, 1, 5);
          } while (a * b < 10 && guard++ < 8);
          var prod = a * b, big = prod >= 10;
          var mN = big ? prod / 10 : prod, eN = big ? p + q + 1 : p + q;
          var wrongs = [];
          if (big) {
            wrongs.push({ tex: sciTex(prod, p + q), tag: 'place-value', note: 'That is the right value, but ' + prod + ' is not between 1 and 10. Rewrite ' + prod + ' as ' + fmt(mN) + ' × 10 and bump the exponent up by one.' });
            wrongs.push({ tex: sciTex(mN, p + q), tag: 'place-value', note: 'When you turned ' + prod + ' into ' + fmt(mN) + ', you moved the decimal — that adds 1 to the exponent.' });
          } else {
            wrongs.push({ tex: sciTex(prod * 10, p + q - 1), tag: 'place-value', note: 'Same value, but the first factor must stay between 1 and 10.' });
            wrongs.push({ tex: sciTex(prod, p + q + 1), tag: 'place-value', note: 'The exponent is one too high. ' + prod + ' is already between 1 and 10, so no extra adjustment.' });
          }
          wrongs.push({ tex: sciTex(mN, p * q + (big ? 1 : 0)), tag: 'formula', note: 'The exponents were multiplied. Multiplying powers of 10 means ADD the exponents: ' + p + ' + (' + q + ').' });
          if (kind === 'mulNeg') wrongs.splice(1, 0, { tex: sciTex(mN, p - q + (big ? 1 : 0)), tag: 'sign', note: 'Adding a negative exponent lowers the total: ' + p + ' + (' + q + ') = ' + (p + q) + '.' });
          ch = sciChoice(rng, sciTex(mN, eN), wrongs);
          return {
            prompt: 'Multiply and give the answer in scientific notation: ' + tex('(' + sciTex(a, p) + ')(' + sciTex(b, q) + ')'), answer: ch.answer, traps: ch.traps,
            hints: ['Multiply the front numbers together and the powers of ten together (add exponents). Then check the front number is between 1 and 10.', tex(a + ' \\times ' + b + ' = ' + prod) + ' and ' + tex('10^{' + p + '} \\times 10^{' + q + '} = 10^{' + (p + q) + '}') + '.', big ? prod + ' is 10 or more, so rewrite it as ' + fmt(mN) + ' × 10 and add 1 to the exponent.' : prod + ' is already between 1 and 10, so ' + tex(sciTex(prod, p + q)) + ' is the answer.'],
            steps: ['Rearrange: ' + tex('(' + a + ' \\times ' + b + ')(10^{' + p + '} \\times 10^{' + q + '})') + '.', tex(prod + ' \\times 10^{' + (p + q) + '}') + '.', big ? tex(prod + ' = ' + fmt(mN) + ' \\times 10') + ', so the exponent rises by one: ' + tex(sciTex(mN, eN)) + '.' : 'Front number is between 1 and 10 — done: ' + tex(sciTex(mN, eN)) + '.'],
            check: 'Is the front number at least 1 and less than 10? And did the exponents ADD?'
          };
        }
        case 'div': case 'divNeg': {
          var half = U.chance(rng, 0.3);
          if (half) { b = pick(rng, [2, 4, 6, 8]); a = b / 2; } else { b = ri(rng, 2, 4); a = b * ri(rng, 2, 4); if (a > 9) { b = 2; a = 8; } }
          guard = 0;
          do { p = ri(rng, 2, 8); q = kind === 'divNeg' ? -ri(rng, 1, 4) : ri(rng, 1, 7); } while ((p === q || q === 0) && guard++ < 10);
          var k = a / b, eD = p - q;
          mN = half ? 5 : k; eN = half ? eD - 1 : eD;
          wrongs = [];
          if (half) wrongs.push({ tex: sciTex(0.5, eD), tag: 'place-value', note: 'Right value, but 0.5 is less than 1. Rewrite as 5 × 10⁻¹ and lower the exponent by one.' });
          else wrongs.push({ tex: sciTex(k * 10, eD - 1), tag: 'place-value', note: 'Same value, but the first factor must be between 1 and 10.' });
          wrongs.push({ tex: sciTex(mN, p + q - (half ? 1 : 0)), tag: 'formula', note: 'The exponents were added. Dividing powers of 10 means SUBTRACT: ' + p + ' − (' + q + ').' });
          wrongs.push({ tex: sciTex(mN, q - p - (half ? 1 : 0)), tag: 'sign', note: 'Subtracted in the other order. It is top exponent minus bottom exponent: ' + p + ' − (' + q + ') = ' + eD + '.' });
          ch = sciChoice(rng, sciTex(mN, eN), wrongs);
          return {
            prompt: 'Divide and give the answer in scientific notation: ' + tex('\\frac{' + sciTex(a, p) + '}{' + sciTex(b, q) + '}'), answer: ch.answer, traps: ch.traps,
            hints: ['Divide the front numbers, and divide the powers of ten by subtracting exponents (top minus bottom).', tex(a + ' \\div ' + b + ' = ' + fmt(k)) + ' and ' + tex('10^{' + p + ' - (' + q + ')} = 10^{' + eD + '}') + '.', half ? '0.5 is less than 1, so write it as 5 × 10⁻¹ and drop the exponent by one.' : fmt(k) + ' is between 1 and 10, so ' + tex(sciTex(k, eD)) + ' is the answer.'],
            steps: ['Split: ' + tex('\\frac{' + a + '}{' + b + '} \\times \\frac{10^{' + p + '}}{10^{' + q + '}}') + '.', tex(fmt(k) + ' \\times 10^{' + eD + '}') + '.', half ? tex('0.5 = 5 \\times 10^{-1}') + ', so ' + tex(sciTex(5, eN)) + '.' : 'Already in scientific notation: ' + tex(sciTex(mN, eN)) + '.'],
            check: 'Multiply your answer by the bottom number. Does it rebuild the top: ' + tex(sciTex(a, p)) + '?'
          };
        }
        default: { // compare
          var m2 = pick(rng, [1, 2, 3, 4]); k = ri(rng, 2, 4); var m1 = m2 * k; if (m1 > 9) { m2 = 2; m1 = 2 * k; }
          var e2 = ri(rng, 1, 5), de = ri(rng, 2, 4), e1 = e2 + de;
          val = k * Math.pow(10, de);
          ans = { type: 'numeric', value: val }; T = trapper(ans);
          T.add(k * Math.pow(10, de - 1), 'place-value', 'The power of ten is off by one. ' + tex('10^{' + e1 + '} \\div 10^{' + e2 + '} = 10^{' + de + '}') + '.');
          T.add(k * Math.pow(10, e1 + e2), 'formula', 'The exponents were added. "How many times larger" is a division, so subtract: ' + e1 + ' − ' + e2 + '.');
          T.add(k, 'place-value', 'That compares only the front numbers. The powers of ten differ too: ' + tex('10^{' + de + '}') + ' more.');
          var thing = pick(rng, ['the population of a big city', 'the storage on a phone, in bytes', 'the distance to a satellite, in meters', 'the number of streams a song got', 'the mass of an object, in grams']);
          return {
            prompt: 'One quantity is ' + tex(sciTex(m1, e1)) + ' and another is ' + tex(sciTex(m2, e2)) + ' — think ' + thing + '. How many times larger is the first?', answer: ans, traps: T.list,
            hints: ['"How many times larger" means divide the bigger by the smaller.', 'Divide front numbers: ' + tex(m1 + ' \\div ' + m2 + ' = ' + k) + '. Divide powers of ten by subtracting exponents.', tex('10^{' + e1 + ' - ' + e2 + '} = 10^{' + de + '}') + ', so it is ' + k + ' × ' + tex('10^{' + de + '}') + ' times larger.'],
            steps: [tex('\\frac{' + sciTex(m1, e1) + '}{' + sciTex(m2, e2) + '} = \\frac{' + m1 + '}{' + m2 + '} \\times 10^{' + e1 + '-' + e2 + '}') + '.', tex(k + ' \\times 10^{' + de + '} = ' + U.commas(val)) + '.', 'Answer: ' + U.commas(val) + ' times larger.'],
            check: 'Multiply the smaller one by your answer: ' + tex(sciTex(m2, e2)) + ' × ' + U.commas(val) + '. Do you get ' + tex(sciTex(m1, e1)) + '?'
          };
        }
      }
    }
  });

  /* =====================================================================
     3. Slope from two points
     ===================================================================== */
  function slopeText(n, dn) { return dn === 1 || n % dn === 0 ? fmt(n / dn) : U.fracPlain(n, dn) + ' (= ' + fmt(n / dn) + ')'; }
  function slopeTex(n, dn) { return frac(n, dn); }
  // choose a reduced slope n/dn and two points on it within [lo, hi]
  function twoPoints(rng, d, lo, hi) {
    var guard = 0;
    while (guard++ < 60) {
      var dn = d === 1 ? 1 : pick(rng, [1, 2, 2, 3, 3, 4, 5]);
      var n = d === 1 ? U.randIntNZ(rng, -4, 4) : U.randIntNZ(rng, -5, 5);
      if (d === 1 && n < 0 && U.chance(rng, 0.5)) n = -n;
      if (U.gcd(n, dn) !== 1) continue;
      var s = pick(rng, [1, 1, 2, -1, -2]);
      var x1 = ri(rng, lo, hi), y1 = ri(rng, lo, hi);
      var x2 = x1 + dn * s, y2 = y1 + n * s;
      if (x2 < lo || x2 > hi || y2 < lo || y2 > hi) continue;
      return { x1: x1, y1: y1, x2: x2, y2: y2, n: n, dn: dn, m: n / dn };
    }
    return { x1: 1, y1: 2, x2: 3, y2: 6, n: 2, dn: 1, m: 2 };
  }
  function slopeWork(P) {
    var dy = P.y2 - P.y1, dx = P.x2 - P.x1;
    return {
      dy: dy, dx: dx,
      formula: tex('m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{' + fmt(P.y2) + ' - ' + paren(P.y1) + '}{' + fmt(P.x2) + ' - ' + paren(P.x1) + '}'),
      reduced: tex('m = \\frac{' + fmt(dy) + '}{' + fmt(dx) + '} = ' + slopeTex(P.n, P.dn))
    };
  }

  LOFT.registerSkill({
    id: 'alg1.slope2pts', unit: 10, name: 'Slope from two points', sol: 'A.F.1',
    blurb: 'Slope through (−2, 5) and (4, −1); slope of a perpendicular line',
    tags: ['formula', 'sign'],
    gen: function (d, rng) {
      var kind;
      if (d === 1) kind = pick(rng, ['two', 'two', 'two', 'hv']);
      else if (d === 2) kind = pick(rng, ['two', 'two', 'two', 'hv', 'two']);
      else kind = pick(rng, ['perp', 'perp', 'par', 'perpEq', 'dec']);
      var P, W, ans, T, label = pick(rng, ['A', 'P', 'M', 'R']), label2 = String.fromCharCode(label.charCodeAt(0) + 1);
      var fracNote = ' You may type a fraction like 2/3 or a decimal.';

      if (kind === 'two' || kind === 'dec') {
        P = twoPoints(rng, d, d === 1 ? 0 : -8, d === 1 ? 9 : 8);
        var shift = kind === 'dec' ? 0.5 : 0;
        var x1 = P.x1 + shift, x2 = P.x2 + shift; // same slope, decimal coordinates
        W = slopeWork({ x1: x1, y1: P.y1, x2: x2, y2: P.y2, n: P.n, dn: P.dn });
        ans = { type: 'numeric', value: P.m, label: 'm =' }; T = trapper(ans);
        T.add(-P.m, 'sign', 'The sign flipped — that happens when you subtract the y’s in one order and the x’s in the other. Start both subtractions from the SAME point.');
        T.add(P.dn / P.n, 'formula', 'This is run over rise. Slope is rise over run: change in y on TOP, change in x on the bottom.');
        T.add(W.dy, 'formula', 'That is just the change in y. Slope also divides by the change in x.');
        return {
          prompt: 'Find the slope of the line through ' + texPt(x1, P.y1) + ' and ' + texPt(x2, P.y2) + '.' + (P.dn === 1 ? '' : fracNote), answer: ans, traps: T.list,
          hints: ['Slope is rise over run: how much y changes divided by how much x changes, between the two points.', 'Rise: ' + tex(fmt(P.y2) + ' - ' + paren(P.y1) + ' = ' + fmt(W.dy)) + '. Now the run, subtracting the x’s in the same order.', 'Run: ' + tex(fmt(x2) + ' - ' + paren(x1) + ' = ' + fmt(W.dx)) + '. Divide rise by run and reduce.'],
          steps: [W.formula + '.', W.reduced + '.', 'Answer: ' + tex('m = ' + slopeTex(P.n, P.dn)) + '.'],
          check: 'From ' + texPt(x1, P.y1) + ', move ' + fmt(Math.abs(W.dx)) + (W.dx < 0 ? ' left' : ' right') + ' and ' + fmt(Math.abs(W.dy)) + (W.dy < 0 ? ' down' : ' up') + '. Do you land exactly on the other point?'
        };
      }
      if (kind === 'hv') {
        var vertical = U.chance(rng, 0.5), c = ri(rng, -6, 6), a = ri(rng, -6, 6), b = a + U.randIntNZ(rng, -5, 5);
        var p1 = vertical ? [c, a] : [a, c], p2 = vertical ? [c, b] : [b, c];
        var diff = b - a;
        var opts = ['0', 'Undefined', fmt(diff)];
        ans = { type: 'choice', options: opts.map(function (o) { return tex(o === 'Undefined' ? '\\text{Undefined}' : o); }), correct: vertical ? 1 : 0, shuffle: true };
        var traps = vertical
          ? [{ match: 0, tag: 'formula', note: 'The run (change in x) is 0, so the slope is rise ÷ 0, which has no value. A slope of 0 belongs to a flat (horizontal) line.' },
             { match: 2, tag: 'formula', note: 'That is just the rise. Slope divides rise by run, and here the run is 0 — division by zero is Undefined.' }]
          : [{ match: 1, tag: 'formula', note: 'The RISE is 0 here, not the run. 0 ÷ (something) = 0: a flat line has slope 0. Undefined slope is for vertical lines.' },
             { match: 2, tag: 'formula', note: 'That is the run, the change in x. Slope is rise over run, and the rise is 0.' }];
        return {
          prompt: 'What is the slope of the line through ' + texPt(p1[0], p1[1]) + ' and ' + texPt(p2[0], p2[1]) + '?', answer: ans, traps: traps,
          hints: ['Compare the two points: which coordinate stays the same? That tells you whether the line is flat or straight up-and-down.', vertical ? 'Both x-coordinates are ' + c + ': the run is 0.' : 'Both y-coordinates are ' + c + ': the rise is 0.', vertical ? 'Rise ÷ 0 cannot be computed, so a vertical line has Undefined slope.' : '0 ÷ run = 0, so a horizontal line has slope 0.'],
          steps: ['Rise = ' + tex(fmt(p2[1]) + ' - ' + paren(p1[1]) + ' = ' + fmt(p2[1] - p1[1])) + ', run = ' + tex(fmt(p2[0]) + ' - ' + paren(p1[0]) + ' = ' + fmt(p2[0] - p1[0])) + '.', vertical ? tex('m = \\frac{' + fmt(diff) + '}{0}') + ' — division by zero has no value.' : tex('m = \\frac{0}{' + fmt(diff) + '} = 0') + '.', 'Answer: ' + (vertical ? 'Undefined (vertical line).' : '0 (horizontal line).')],
          check: 'Sketch the two points. A flat line has slope 0; a vertical line has Undefined slope. Which did you draw?'
        };
      }
      // d = 3: parallel / perpendicular
      var mN, mD, given;
      if (kind === 'perpEq') {
        var guard = 0;
        do { mD = pick(rng, [1, 2, 3, 4, 5]); mN = U.randIntNZ(rng, -5, 5); } while (U.gcd(mN, mD) !== 1 && guard++ < 20);
        var bb = U.randIntNZ(rng, -7, 7);
        given = 'the line ' + tex('y = ' + U.poly([{ c: mD === 1 ? mN : slopeTex(mN, mD), v: 'x' }, { c: bb, v: '' }]));
      } else {
        P = twoPoints(rng, 2, -8, 8); mN = P.n; mD = P.dn;
        given = 'the line through ' + texPt(P.x1, P.y1) + ' and ' + texPt(P.x2, P.y2);
      }
      var m = mN / mD;
      if (kind === 'par') {
        ans = { type: 'numeric', value: m, label: 'm =' }; T = trapper(ans);
        T.add(-mD / mN, 'formula', 'That is the slope of a PERPENDICULAR line. Parallel lines have the very same slope.');
        T.add(-m, 'sign', 'The sign flipped. Parallel lines have identical slopes, sign included.');
        T.add(mD / mN, 'formula', 'The fraction got flipped. Parallel means the slope stays exactly the same.');
        return {
          prompt: 'A line is parallel to ' + given + '. What is its slope?' + (mD === 1 ? '' : fracNote), answer: ans, traps: T.list,
          hints: ['Parallel lines never meet because they tilt exactly the same way. What does that say about their slopes?', kind === 'perpEq' ? 'Read the slope off ' + tex('y = mx + b') + ': it is the coefficient of x.' : 'First find the slope of the given line: ' + slopeWork(P).formula + '.', 'The given slope is ' + tex(slopeTex(mN, mD)) + ' — a parallel line has the same slope.'],
          steps: [kind === 'perpEq' ? 'Slope of the given line: ' + tex('m = ' + slopeTex(mN, mD)) + '.' : slopeWork(P).formula + ', so ' + tex('m = ' + slopeTex(mN, mD)) + '.', 'Parallel lines share the same slope.', 'Answer: ' + tex('m = ' + slopeTex(mN, mD)) + '.'],
          check: 'Parallel = same slope, same sign. Did you change anything about the number? You should not have.'
        };
      }
      // perpendicular
      var pn = -mD, pd = mN; if (pd < 0) { pn = -pn; pd = -pd; }
      ans = { type: 'numeric', value: pn / pd, label: 'm =' }; T = trapper(ans);
      T.add(m, 'formula', 'That is the slope of the given line itself. A perpendicular line has the NEGATIVE RECIPROCAL slope: flip the fraction and change the sign.');
      T.add(-pn / pd, 'sign', 'You flipped the fraction but kept the sign. Perpendicular slopes have opposite signs: multiply them and you should get −1.');
      T.add(-m, 'formula', 'You changed the sign but did not flip the fraction. Perpendicular = flip AND change sign.');
      return {
        prompt: 'A line is perpendicular to ' + given + '. What is its slope?' + (pd === 1 ? '' : fracNote), answer: ans, traps: T.list,
        hints: ['Perpendicular slopes are negative reciprocals: flip the fraction and switch the sign.', kind === 'perpEq' ? 'The given slope is the coefficient of x: ' + tex(slopeTex(mN, mD)) + '.' : 'First the given slope: ' + slopeWork(P).formula + ' gives ' + tex(slopeTex(mN, mD)) + '.', 'Flip ' + tex(slopeTex(mN, mD)) + ' to get ' + tex(slopeTex(mD, mN)) + ', then change its sign.'],
        steps: ['Given slope: ' + tex('m_1 = ' + slopeTex(mN, mD)) + '.', 'Negative reciprocal: ' + tex('m_2 = -\\frac{1}{m_1} = ' + slopeTex(pn, pd)) + '.', 'Answer: ' + tex('m = ' + slopeTex(pn, pd)) + '.'],
        check: 'Multiply the two slopes: ' + tex(slopeTex(mN, mD) + ' \\cdot ' + slopeTex(pn, pd)) + '. Perpendicular slopes always multiply to −1.'
      };
    }
  });

  /* =====================================================================
     4. Function notation
     ===================================================================== */
  function fnName(rng) { return pick(rng, ['f', 'g', 'h']); }
  function evalLinTex(a, x, b) { return fmt(a) + paren(x) + signed(b); }

  LOFT.registerSkill({
    id: 'alg1.fnotation', unit: 10, name: 'Function notation f(x)', sol: 'A.F.1',
    blurb: 'If f(x) = 3x − 7, find f(−2); find x when f(x) = 11',
    tags: ['sign', 'formula', 'misread'],
    gen: function (d, rng) {
      var kind;
      if (d === 1) kind = pick(rng, ['eval', 'eval', 'table', 'point', 'pointChoice']);
      else if (d === 2) kind = pick(rng, ['eval', 'solve', 'solve', 'graph', 'tableSolve']);
      else kind = pick(rng, ['quad', 'quad', 'fracEval', 'solve', 'graph', 'point']);
      var f = fnName(rng), v = pick(rng, ['x', 'x', 't', 'n']);
      var a, b, c, x0, y0, ans, T, i, rule;

      switch (kind) {
        case 'eval': {
          a = d === 1 ? ri(rng, 2, 6) : U.randIntNZ(rng, -6, 6); b = U.randIntNZ(rng, -9, 9);
          x0 = d === 1 ? ri(rng, 1, 6) : -ri(rng, 1, 7);
          if (d === 3) x0 = -ri(rng, 2, 9);
          y0 = a * x0 + b; rule = linTex(a, b, v);
          ans = { type: 'numeric', value: y0, label: f + '(' + fmt(x0) + ') =' }; T = trapper(ans);
          T.add(a * -x0 + b, 'sign', 'Looks like ' + tex(v + ' = ' + fmt(x0)) + ' went in as ' + fmt(-x0) + '. Put parentheses around a negative when you substitute: ' + tex(fmt(a) + '(' + fmt(x0) + ')') + '.');
          T.add(a + x0 + b, 'formula', tex(fmt(a) + v) + ' means ' + fmt(a) + ' TIMES ' + tex(v) + ', so substitute and multiply: ' + tex(fmt(a) + paren(x0)) + ', not add.');
          T.add(a * x0 - b, 'sign', 'The constant’s sign changed. It is ' + tex(signed(b).trim()) + ' in the rule, so it stays ' + tex(signed(b).trim()) + ' after substituting.');
          T.add(a * x0, 'misread', 'You stopped after multiplying. The rule also has the constant ' + tex(signed(b).trim()) + '.');
          return {
            prompt: 'If ' + tex(f + '(' + v + ') = ' + rule) + ', find ' + tex(f + '(' + fmt(x0) + ')') + '.', answer: ans, traps: T.list,
            hints: [tex(f + '(' + fmt(x0) + ')') + ' means: replace every ' + tex(v) + ' in the rule with ' + fmt(x0) + ', then compute.', 'Substitute: ' + tex(f + '(' + fmt(x0) + ') = ' + evalLinTex(a, x0, b)) + '.', 'Multiply first: ' + tex(fmt(a) + paren(x0) + ' = ' + fmt(a * x0)) + '. Then add ' + tex(signed(b).trim()) + '.'],
            steps: ['Substitute ' + tex(v + ' = ' + fmt(x0)) + ': ' + tex(f + '(' + fmt(x0) + ') = ' + evalLinTex(a, x0, b)) + '.', tex('= ' + fmt(a * x0) + signed(b) + ' = ' + fmt(y0)) + '.', 'Answer: ' + tex(f + '(' + fmt(x0) + ') = ' + fmt(y0)) + '.'],
            check: 'Redo the multiplication with signs out loud: ' + fmt(a) + ' times ' + fmt(x0) + ' is ' + (a * x0 < 0 ? 'negative' : 'positive') + '. Does your work agree?'
          };
        }
        case 'solve': {
          a = d === 3 ? U.randIntNZ(rng, -6, 6) : pick(rng, [2, 3, 4, 5, -2, -3]); b = U.randIntNZ(rng, -9, 9);
          x0 = d === 3 ? U.randIntNZ(rng, -8, 8) : U.randIntNZ(rng, -6, 6);
          y0 = a * x0 + b; rule = linTex(a, b, v);
          ans = { type: 'numeric', value: x0, label: v + ' =' }; T = trapper(ans);
          T.add(a * y0 + b, 'misread', 'That is ' + tex(f + '(' + fmt(y0) + ')') + ' — you plugged ' + fmt(y0) + ' in as the input. Here ' + fmt(y0) + ' is the OUTPUT; solve ' + tex(rule + ' = ' + fmt(y0)) + ' for ' + tex(v) + '.');
          T.add(isInt((y0 + b) / a) ? (y0 + b) / a : null, 'sign', 'When ' + tex(signed(b).trim()) + ' moved across the equals sign its sign should flip: ' + tex(fmt(y0) + signed(-b)) + '.');
          T.add(-x0, 'sign', 'The sign of ' + tex(v) + ' flipped at the end. Check the last division: ' + tex('\\frac{' + fmt(y0 - b) + '}{' + fmt(a) + '}') + '.');
          T.add((y0 - b) * a, 'inverse', 'After moving the constant you multiplied by ' + fmt(a) + '. To undo "times ' + fmt(a) + '", DIVIDE by ' + fmt(a) + '.');
          return {
            prompt: 'If ' + tex(f + '(' + v + ') = ' + rule) + ', find the value of ' + tex(v) + ' for which ' + tex(f + '(' + v + ') = ' + fmt(y0)) + '.', answer: ans, traps: T.list,
            hints: ['Here you know the OUTPUT. Set the rule equal to it and solve the equation for ' + tex(v) + '.', 'Solve ' + tex(rule + ' = ' + fmt(y0)) + ': first undo the ' + tex(signed(b).trim()) + '.', tex(fmt(a) + v + ' = ' + fmt(y0 - b)) + '. Now divide both sides by ' + fmt(a) + '.'],
            steps: ['Set the output: ' + tex(rule + ' = ' + fmt(y0)) + '.', 'Undo the constant: ' + tex(fmt(a) + v + ' = ' + fmt(y0) + signed(-b) + ' = ' + fmt(y0 - b)) + '.', 'Divide: ' + tex(v + ' = \\frac{' + fmt(y0 - b) + '}{' + fmt(a) + '} = ' + fmt(x0)) + '.', 'Answer: ' + tex(v + ' = ' + fmt(x0)) + '.'],
            check: 'Plug your ' + tex(v) + ' back into the rule: ' + tex(fmt(a) + '(\\,\\cdot\\,)' + signed(b)) + '. Do you get ' + fmt(y0) + '?'
          };
        }
        case 'table': case 'tableSolve': {
          var xs = [], ys = [], start = d === 1 ? 0 : -2;
          for (i = 0; i < 5; i++) xs.push(start + i * (d === 1 ? 1 : pick(rng, [1, 2])));
          xs = xs.filter(function (x, k) { return xs.indexOf(x) === k; });
          if (xs.length < 5) { xs = []; for (i = 0; i < 5; i++) xs.push(start + i); }
          var pool = U.shuffle(rng, [-9, -7, -6, -5, -4, -3, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
          for (i = 0; i < 5; i++) ys.push(pool[i]);
          var qi = ri(rng, 0, 4), xq = xs[qi];
          // plant a decoy so the "read the wrong column" trap exists
          var decoy = (qi + ri(rng, 1, 4)) % 5;
          if (kind === 'table') { if (ys.indexOf(xq) < 0 && ys[qi] !== xq) ys[decoy] = xq; }
          var yq = ys[qi];
          if (kind === 'tableSolve') { if (xs.indexOf(yq) >= 0 && xs.indexOf(yq) !== qi) { /* fine: decoy exists */ } }
          var rows = '<table class="tbl"><tr><th>' + tex(v) + '</th>' + xs.map(function (x) { return '<td>' + fmt(x) + '</td>'; }).join('') + '</tr>' +
                     '<tr><th>' + tex(f + '(' + v + ')') + '</th>' + ys.map(function (y) { return '<td>' + fmt(y) + '</td>'; }).join('') + '</tr></table>';
          if (kind === 'table') {
            ans = { type: 'numeric', value: yq, label: f + '(' + fmt(xq) + ') =' }; T = trapper(ans);
            var di = ys.indexOf(xq);
            T.add(di >= 0 ? xs[di] : null, 'misread', 'You found ' + fmt(xq) + ' in the OUTPUT row and read its input. ' + tex(f + '(' + fmt(xq) + ')') + ' means: find ' + fmt(xq) + ' in the ' + tex(v) + ' row and read the output below it.');
            T.add(xq, 'misread', 'That is the input itself. The question asks for the output paired with it.');
            T.add(qi > 0 ? ys[qi - 1] : ys[qi + 1], 'misread', 'That is the output of a neighboring column. Line up the ' + tex(v) + ' value carefully with the number directly below it.');
            return {
              prompt: 'The table shows some values of ' + tex(f) + '. Find ' + tex(f + '(' + fmt(xq) + ')') + '.' + rows, answer: ans, traps: T.list,
              hints: ['The number inside the parentheses is the INPUT. Find it in the top row.', 'Locate ' + tex(v + ' = ' + fmt(xq)) + ' in the top row.', 'Read straight down to the output row: that number is ' + tex(f + '(' + fmt(xq) + ')') + '.'],
              steps: [tex(f + '(' + fmt(xq) + ')') + ' asks for the output when the input is ' + fmt(xq) + '.', 'In the column where ' + tex(v + ' = ' + fmt(xq)) + ', the output is ' + fmt(yq) + '.', 'Answer: ' + tex(f + '(' + fmt(xq) + ') = ' + fmt(yq)) + '.'],
              check: 'Put a finger on ' + fmt(xq) + ' in the TOP row and slide straight down. Is that the number you wrote?'
            };
          }
          ans = { type: 'numeric', value: xq, label: v + ' =' }; T = trapper(ans);
          var xi = xs.indexOf(yq);
          T.add(xi >= 0 ? ys[xi] : null, 'misread', 'You found ' + fmt(yq) + ' in the input row and read down. Here ' + fmt(yq) + ' is the OUTPUT: find it in the bottom row and read UP.');
          T.add(yq, 'misread', 'That is the output. The question asks which input produces it.');
          return {
            prompt: 'The table shows some values of ' + tex(f) + '. For what value of ' + tex(v) + ' is ' + tex(f + '(' + v + ') = ' + fmt(yq)) + '?' + rows, answer: ans, traps: T.list,
            hints: ['This time you know the OUTPUT. Which row holds outputs?', 'Find ' + fmt(yq) + ' in the ' + tex(f + '(' + v + ')') + ' row.', 'Read straight UP to the ' + tex(v) + ' row.'],
            steps: [tex(f + '(' + v + ') = ' + fmt(yq)) + ' means the output is ' + fmt(yq) + '.', 'In the bottom row ' + fmt(yq) + ' sits under ' + tex(v + ' = ' + fmt(xq)) + '.', 'Answer: ' + tex(v + ' = ' + fmt(xq)) + '.'],
            check: 'Find your ' + tex(v) + ' in the top row and read down. Is the output ' + fmt(yq) + '?'
          };
        }
        case 'graph': {
          var guard = 0, mm, mN, mD, bb, xa, ya;
          do {
            var sl = pick(rng, d === 3 ? [[1, 2], [-1, 2], [3, 2], [-3, 2], [1, 1], [-2, 1]] : [[1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [-1, 2]]);
            mN = sl[0]; mD = sl[1]; mm = mN / mD; bb = ri(rng, -3, 3);
            xa = pick(rng, mD === 2 ? [-4, -2, 2, 4] : [-4, -3, -2, -1, 1, 2, 3, 4]); ya = mm * xa + bb;
          } while ((!isInt(ya) || Math.abs(ya) > 6) && guard++ < 40);
          if (!isInt(ya) || Math.abs(ya) > 6) { mN = 1; mD = 1; mm = 1; bb = 1; xa = 2; ya = 3; }
          var marks = [];
          for (i = -6; i <= 6; i++) { var yy = mm * i + bb; if (isInt(yy) && Math.abs(yy) <= 6 && i !== xa) marks.push({ x: i, y: yy }); }
          marks = U.shuffle(rng, marks).slice(0, 2);
          var fig = U.svgGrid({ min: -6, max: 6, size: 260, lines: [{ m: mm, b: bb }], points: marks });
          ans = { type: 'numeric', value: ya, label: f + '(' + fmt(xa) + ') =' }; T = trapper(ans);
          var xForYa = (xa - bb) / mm;
          T.add(isInt(xForYa) && Math.abs(xForYa) <= 6 ? xForYa : null, 'misread', 'You found where the line has HEIGHT ' + fmt(xa) + ' and read the x. ' + tex(f + '(' + fmt(xa) + ')') + ' means start at ' + tex('x = ' + fmt(xa)) + ' on the horizontal axis and read the height.');
          T.add(mm * -xa + bb, 'sign', 'That is the height at ' + tex('x = ' + fmt(-xa)) + '. Negative x is to the LEFT of the y-axis; positive is to the right.');
          T.add(xa, 'misread', 'That is the input. The question wants the y-value of the graph above (or below) ' + tex('x = ' + fmt(xa)) + '.');
          return {
            prompt: 'The graph of ' + tex('y = ' + f + '(x)') + ' is shown (grid lines are 1 unit). Find ' + tex(f + '(' + fmt(xa) + ')') + '.', figure: fig, answer: ans, traps: T.list,
            hints: [tex(f + '(' + fmt(xa) + ')') + ' is the HEIGHT of the graph at ' + tex('x = ' + fmt(xa)) + '.', 'Find ' + fmt(xa) + ' on the horizontal axis and go straight up or down until you hit the line.', 'Read across to the vertical axis — the line sits at height ' + fmt(ya) + ' there.'],
            steps: ['Locate ' + tex('x = ' + fmt(xa)) + ' on the horizontal axis.', 'Move vertically to the line; it passes through ' + texPt(xa, ya) + '.', 'Answer: ' + tex(f + '(' + fmt(xa) + ') = ' + fmt(ya)) + '.'],
            check: 'Is your point ON the line, and is its x-coordinate ' + fmt(xa) + '? Count the grid squares again.'
          };
        }
        case 'point': {
          x0 = d === 1 ? ri(rng, 1, 8) : U.randIntNZ(rng, -8, 8); y0 = U.randIntNZ(rng, -9, 9); if (y0 === x0) y0 = -y0 || 3;
          ans = { type: 'point', value: [x0, y0] }; T = trapper(ans);
          T.add([y0, x0], 'misread', 'The coordinates are swapped. In ' + tex(f + '(' + fmt(x0) + ') = ' + fmt(y0)) + ', the number inside the parentheses is the INPUT (x) and the result is the OUTPUT (y).');
          T.add([x0, -y0], 'sign', 'The sign of the output changed. ' + tex(f + '(' + fmt(x0) + ')') + ' equals ' + fmt(y0) + ', so y is ' + fmt(y0) + '.');
          return {
            prompt: 'You are told that ' + tex(f + '(' + fmt(x0) + ') = ' + fmt(y0)) + '. Which point must be on the graph of ' + tex(f) + '? Give it as (x, y).', answer: ans, traps: T.list,
            hints: ['Function notation packs an input and an output into one statement. Which is which?', 'The input is the number inside the parentheses; the output is what it equals. Points are (input, output).', 'Input ' + fmt(x0) + ', output ' + fmt(y0) + ' — write them in that order.'],
            steps: [tex(f + '(' + fmt(x0) + ') = ' + fmt(y0)) + ' says: input ' + fmt(x0) + ' gives output ' + fmt(y0) + '.', 'A point on the graph is (input, output) = ' + texPt(x0, y0) + '.', 'Answer: ' + texPt(x0, y0) + '.'],
            check: 'Say it as a sentence: "when x is ' + fmt(x0) + ', y is ' + fmt(y0) + '." Does your point match that sentence?'
          };
        }
        case 'pointChoice': {
          x0 = U.randIntNZ(rng, -7, 7); y0 = U.randIntNZ(rng, -9, 9); if (y0 === x0) y0 = -y0 || 2;
          var st = function (xx, yy) { return tex(f + '(' + fmt(xx) + ') = ' + fmt(yy)); };
          ans = { type: 'choice', options: [st(x0, y0), st(y0, x0), st(x0, -y0), st(-x0, y0)], correct: 0, shuffle: true };
          var traps = [
            { match: 1, tag: 'misread', note: 'Input and output are swapped. The x-coordinate goes INSIDE the parentheses; the y-coordinate is the value.' },
            { match: 2, tag: 'sign', note: 'The y-coordinate is ' + fmt(y0) + ', so the function value is ' + fmt(y0) + ' — keep its sign.' },
            { match: 3, tag: 'sign', note: 'The x-coordinate is ' + fmt(x0) + ', so the input inside the parentheses is ' + fmt(x0) + '.' }];
          return {
            prompt: 'The point ' + texPt(x0, y0) + ' is on the graph of ' + tex(f) + '. Which statement must be true?', answer: ans, traps: traps,
            hints: ['A point is (input, output). Function notation is name(input) = output.', 'The x-coordinate ' + fmt(x0) + ' is the input: it goes inside the parentheses.', 'The y-coordinate ' + fmt(y0) + ' is the output: ' + tex(f + '(' + fmt(x0) + ')') + ' equals it.'],
            steps: ['Point ' + texPt(x0, y0) + ': x = ' + fmt(x0) + ' (input), y = ' + fmt(y0) + ' (output).', 'So ' + st(x0, y0) + '.', 'Answer: ' + st(x0, y0) + '.'],
            check: 'Read your choice aloud as "input ' + fmt(x0) + ' gives output ' + fmt(y0) + '". Does it say that?'
          };
        }
        case 'quad': {
          b = U.randIntNZ(rng, -5, 5); c = U.randIntNZ(rng, -9, 9); x0 = -ri(rng, 1, 5);
          y0 = x0 * x0 + b * x0 + c;
          rule = U.poly([{ c: 1, v: v + '^2' }, { c: b, v: v }, { c: c, v: '' }]);
          ans = { type: 'numeric', value: y0, label: f + '(' + fmt(x0) + ') =' }; T = trapper(ans);
          T.add(-x0 * x0 + b * x0 + c, 'sign', tex('(' + fmt(x0) + ')^2') + ' is POSITIVE ' + fmt(x0 * x0) + ' — a negative times a negative. Keep the parentheses when you square.');
          T.add(x0 * x0 + b * -x0 + c, 'sign', 'The middle term lost its negative input: ' + tex(fmt(b) + paren(x0) + ' = ' + fmt(b * x0)) + '.');
          T.add(2 * x0 + b * x0 + c, 'formula', tex(v + '^2') + ' means ' + tex(v + ' \\cdot ' + v) + ', not ' + tex('2' + v) + '. So ' + tex('(' + fmt(x0) + ')^2 = ' + fmt(x0 * x0)) + '.');
          T.add(-x0 * x0 + b * -x0 + c, 'sign', 'Both negatives were dropped when substituting. Write ' + tex('(' + fmt(x0) + ')') + ' in parentheses every place ' + tex(v) + ' appears.');
          return {
            prompt: 'If ' + tex(f + '(' + v + ') = ' + rule) + ', find ' + tex(f + '(' + fmt(x0) + ')') + '.', answer: ans, traps: T.list,
            hints: ['Replace every ' + tex(v) + ' with ' + tex('(' + fmt(x0) + ')') + ' — parentheses included — then follow order of operations.', tex(f + '(' + fmt(x0) + ') = (' + fmt(x0) + ')^2 ' + (b < 0 ? '- ' : '+ ') + fmt(Math.abs(b)) + '(' + fmt(x0) + ')' + signed(c)) + '. Square first.', tex('(' + fmt(x0) + ')^2 = ' + fmt(x0 * x0)) + ' and ' + tex(fmt(b) + '(' + fmt(x0) + ') = ' + fmt(b * x0)) + '. Now add everything.'],
            steps: ['Substitute: ' + tex('(' + fmt(x0) + ')^2 ' + (b < 0 ? '- ' : '+ ') + fmt(Math.abs(b)) + '(' + fmt(x0) + ')' + signed(c)) + '.', 'Powers, then products: ' + tex(fmt(x0 * x0) + signed(b * x0) + signed(c)) + '.', 'Answer: ' + tex(f + '(' + fmt(x0) + ') = ' + fmt(y0)) + '.'],
            check: 'The squared term must be positive (' + fmt(x0 * x0) + '). Is it positive in your work?'
          };
        }
        default: { // fracEval
          var dn = pick(rng, [2, 3, 4]), nn = U.randIntNZ(rng, -3, 3); if (U.gcd(nn, dn) !== 1) nn = nn > 0 ? 1 : -1;
          c = U.randIntNZ(rng, -9, 9); x0 = dn * U.randIntNZ(rng, -3, 3);
          y0 = nn * x0 / dn + c;
          rule = U.poly([{ c: frac(nn, dn), v: v }, { c: c, v: '' }]);
          ans = { type: 'numeric', value: y0, label: f + '(' + fmt(x0) + ') =' }; T = trapper(ans);
          T.add(dn * x0 / nn + c, 'fraction', 'The fraction got flipped: ' + tex(frac(nn, dn) + ' \\cdot ' + paren(x0)) + ' means multiply by ' + fmt(nn) + ' and divide by ' + dn + '.');
          T.add(nn * -x0 / dn + c, 'sign', 'The input ' + fmt(x0) + ' is negative — keep that sign when multiplying by ' + tex(frac(nn, dn)) + '.');
          T.add(nn * x0 / dn - c, 'sign', 'The constant ' + tex(signed(c).trim()) + ' keeps its sign after you substitute.');
          T.add(nn * x0 + c, 'fraction', 'Only the numerator was used. ' + tex(frac(nn, dn) + ' \\cdot ' + paren(x0)) + ' also divides by ' + dn + '.');
          return {
            prompt: 'If ' + tex(f + '(' + v + ') = ' + rule) + ', find ' + tex(f + '(' + fmt(x0) + ')') + '.', answer: ans, traps: T.list,
            hints: ['Substitute the input in parentheses. Multiplying by a fraction: multiply by the top, divide by the bottom.', tex(frac(nn, dn) + ' \\cdot (' + fmt(x0) + ')') + ': divide ' + fmt(x0) + ' by ' + dn + ' first, then multiply by ' + fmt(nn) + '.', tex(frac(nn, dn) + ' \\cdot (' + fmt(x0) + ') = ' + fmt(nn * x0 / dn)) + '. Now add ' + tex(signed(c).trim()) + '.'],
            steps: ['Substitute: ' + tex(f + '(' + fmt(x0) + ') = ' + frac(nn, dn) + '(' + fmt(x0) + ')' + signed(c)) + '.', tex(frac(nn, dn) + '(' + fmt(x0) + ') = ' + fmt(nn * x0 / dn)) + ', so ' + tex(fmt(nn * x0 / dn) + signed(c) + ' = ' + fmt(y0)) + '.', 'Answer: ' + tex(f + '(' + fmt(x0) + ') = ' + fmt(y0)) + '.'],
            check: 'Sign check: ' + tex(frac(nn, dn)) + ' times ' + fmt(x0) + ' should be ' + (nn * x0 < 0 ? 'negative' : 'positive') + '. Is it in your work?'
          };
        }
      }
    }
  });

  /* =====================================================================
     5. Systems of two linear equations
     ===================================================================== */
  function eqTex(a, b, c, xv, yv) { return U.poly([{ c: a, v: xv }, { c: b, v: yv }]) + ' = ' + fmt(c); }
  var SOL_ASK = ' Give the solution as (x, y).';

  LOFT.registerSkill({
    id: 'alg1.systems', unit: 10, name: 'Systems of equations', sol: 'A.EI.2',
    blurb: 'Solve y = 2x + 1 and 3x + y = 11; ticket word problems',
    tags: ['misread', 'sign', 'inverse', 'distribute'],
    gen: function (d, rng) {
      var kind;
      if (d === 1) kind = 'subst';
      else if (d === 2) kind = pick(rng, ['elim', 'elim', 'elim', 'subst2']);
      else kind = pick(rng, ['tickets', 'boba', 'graphCount', 'tickets', 'boba']);
      var x0, y0, a, b, c, a2, b2, c2, ans, T, m, k;

      if (kind === 'subst' || kind === 'subst2') {
        // y = m x + k ; a x + b y = c
        x0 = d === 1 ? ri(rng, 1, 6) : U.randIntNZ(rng, -6, 6);
        m = d === 1 ? ri(rng, 1, 4) : U.randIntNZ(rng, -4, 4); k = d === 1 ? ri(rng, -5, 5) : U.randIntNZ(rng, -7, 7);
        y0 = m * x0 + k;
        a = d === 1 ? ri(rng, 1, 4) : U.randIntNZ(rng, -4, 4); b = d === 1 ? pick(rng, [1, 1, 2]) : pick(rng, [1, 2, -1, 3]);
        c = a * x0 + b * y0;
        var e1 = 'y = ' + linTex(m, k, 'x'), e2 = eqTex(a, b, c, 'x', 'y');
        var combined = fmt(a) + 'x + ' + (b === 1 ? '' : (b === -1 ? '-' : fmt(b))) + '(' + linTex(m, k, 'x') + ') = ' + fmt(c);
        var coefX = a + b * m, constT = b * k;
        ans = { type: 'point', value: [x0, y0] }; T = trapper(ans);
        T.add([y0, x0], 'misread', 'The coordinates are swapped: x = ' + fmt(x0) + ' and y = ' + fmt(y0) + '. Write the solution as (x, y).');
        var xs = (c + constT) / coefX;
        T.add(isInt(xs) ? [xs, m * xs + k] : null, 'sign', 'When you distributed ' + fmt(b) + ' over ' + tex('(' + linTex(m, k, 'x') + ')') + ', the constant came out as ' + tex(fmt(-constT)) + ' instead of ' + tex(fmt(constT)) + '. Distribute the sign too.');
        T.add([x0, m * x0 - k], 'sign', 'x is right, but when finding y the constant ' + tex(signed(k).trim()) + ' changed sign. Substitute x back into ' + tex(e1) + ' carefully.');
        var xd = (a + m) !== 0 ? (c - constT) / (a + m) : null; T.add(isInt(xd) ? [xd, m * xd + k] : null, 'distribute', 'Only the ' + fmt(k) + ' got multiplied by ' + fmt(b) + ' — the ' + tex(coef(m, 'x')) + ' needs it too: ' + tex(fmt(b) + '(' + linTex(m, k, 'x') + ') = ' + linTex(b * m, b * k, 'x')) + '.');
        return {
          prompt: 'Solve the system.' + SOL_ASK + cases(e1, e2), answer: ans, traps: T.list,
          hints: ['One equation already tells you what y equals. Substitute that expression for y in the other equation.', 'Replace y in the second equation: ' + tex(combined) + '.', 'Distribute and combine: ' + tex(linTex(coefX, constT, 'x') + ' = ' + fmt(c)) + '. Solve for x, then plug back into ' + tex(e1) + ' to get y.'],
          steps: ['Substitute ' + tex(e1) + ' into the second equation: ' + tex(combined) + '.', 'Distribute: ' + tex(linTex(coefX, constT, 'x') + ' = ' + fmt(c)) + ', so ' + tex(coef(coefX, 'x') + ' = ' + fmt(c - constT)) + ' and ' + tex('x = ' + fmt(x0)) + '.', 'Back-substitute: ' + tex('y = ' + fmt(m) + paren(x0) + signed(k) + ' = ' + fmt(y0)) + '.', 'Answer: ' + texPt(x0, y0) + '.'],
          check: 'Plug ' + texPt(x0, y0) + ' into BOTH equations. Does each one balance?'
        };
      }
      if (kind === 'elim') {
        x0 = U.randIntNZ(rng, -6, 6); y0 = U.randIntNZ(rng, -6, 6);
        a = U.randIntNZ(rng, -5, 5); b = U.randIntNZ(rng, -4, 4);
        var opposite = U.chance(rng, 0.65);
        b2 = opposite ? -b : b;
        var g = 0; do { a2 = U.randIntNZ(rng, -5, 5); } while ((a2 === a || a2 === -a) && g++ < 20);
        if (a2 === a || a2 === -a) a2 = a + 1 || 1;
        c = a * x0 + b * y0; c2 = a2 * x0 + b2 * y0;
        e1 = eqTex(a, b, c, 'x', 'y'); e2 = eqTex(a2, b2, c2, 'x', 'y');
        var sumA = opposite ? a + a2 : a - a2, sumC = opposite ? c + c2 : c - c2;
        var op = opposite ? 'Add' : 'Subtract';
        ans = { type: 'point', value: [x0, y0] }; T = trapper(ans);
        T.add([y0, x0], 'misread', 'Swapped: x = ' + fmt(x0) + ', y = ' + fmt(y0) + '. Write it as (x, y).');
        var wrongA = opposite ? a - a2 : a + a2, wrongC = opposite ? c - c2 : c + c2;
        var xw = wrongA !== 0 ? wrongC / wrongA : null, yw = isInt(xw) && b !== 0 ? (c - a * xw) / b : null;
        T.add(isInt(xw) && isInt(yw) ? [xw, yw] : null, 'inverse', 'The equations were ' + (opposite ? 'subtracted' : 'added') + ', but the y-terms ' + (opposite ? 'are opposites, so ADDING' : 'are identical, so SUBTRACTING') + ' makes them cancel.');
        var xs2 = (opposite ? c - c2 : c2 - c) / sumA, ys2 = isInt(xs2) && b !== 0 ? (c - a * xs2) / b : null;
        T.add(isInt(xs2) && isInt(ys2) ? [xs2, ys2] : null, 'sign', 'The x-terms were combined correctly but the constants went the other way. ' + op + ' the right-hand sides the same way you ' + op.toLowerCase() + 'ed the left: ' + tex(fmt(c) + (opposite ? ' + ' : ' - ') + paren(c2) + ' = ' + fmt(sumC)) + '.');
        T.add(b !== 0 && isInt((c + a * x0) / b) ? [x0, (c + a * x0) / b] : null, 'sign', 'x is right. When you substituted it back, ' + tex(coef(a, 'x')) + ' became ' + tex(fmt(-a * x0)) + ' instead of ' + tex(fmt(a * x0)) + '.');
        return {
          prompt: 'Solve the system.' + SOL_ASK + cases(e1, e2), answer: ans, traps: T.list,
          hints: ['Look at the y-terms: ' + tex(coef(b, 'y')) + ' and ' + tex(coef(b2, 'y')) + '. Can you make them disappear by adding or subtracting the equations?', (opposite ? 'They are opposites, so ADD the equations: ' : 'They are the same, so SUBTRACT the equations: ') + tex(coef(sumA, 'x') + ' = ' + fmt(sumC)) + '.', tex('x = ' + fmt(x0)) + '. Substitute into the first equation to find y.'],
          steps: [op + ' the equations to eliminate y: ' + tex(coef(sumA, 'x') + ' = ' + fmt(sumC)) + '.', tex('x = \\frac{' + fmt(sumC) + '}{' + fmt(sumA) + '} = ' + fmt(x0)) + '.', 'Substitute into ' + tex(e1) + ': ' + tex(fmt(a) + paren(x0) + (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y = ' + fmt(c)) + ', so ' + tex('y = ' + fmt(y0)) + '.', 'Answer: ' + texPt(x0, y0) + '.'],
          check: 'Substitute ' + texPt(x0, y0) + ' into the SECOND equation (the one you did not use for y). Does it balance?'
        };
      }
      if (kind === 'tickets') {
        var ctx = pick(rng, [
          { who: 'the spring concert', hi: 'adult', lo: 'student' },
          { who: 'the school play', hi: 'adult', lo: 'student' },
          { who: 'a trampoline park trip', hi: 'all-day pass', lo: 'two-hour pass' },
          { who: 'the winter dance', hi: 'couple', lo: 'single' }]);
        var pa = pick(rng, [6, 8, 10, 12, 15]), ps = pick(rng, [3, 4, 5, 6]); if (ps >= pa) ps = pa - 3;
        var A = ri(rng, 5, 24), S = ri(rng, 5, 30), n = A + S, Tt = pa * A + ps * S;
        var name = U.name(rng);
        ans = { type: 'point', value: [A, S] }; T = trapper(ans);
        T.add([S, A], 'misread', 'You found the two counts but listed them in the other order. The question asks for (' + ctx.hi + ', ' + ctx.lo + ').');
        var A1 = (Tt - ps * n) / (pa - 1);
        T.add(isInt(A1) && A1 > 0 && A1 < n ? [A1, n - A1] : null, 'distribute', 'When you substituted ' + tex('s = ' + n + ' - a') + ' into the money equation, the ' + ps + ' multiplied the ' + n + ' but not the ' + tex('a') + '. ' + tex(ps + '(' + n + ' - a) = ' + (ps * n) + ' - ' + ps + 'a') + '.');
        var A2 = (Tt - ps * n) / (pa + ps);
        T.add(isInt(A2) && A2 > 0 && A2 < n ? [A2, n - A2] : null, 'sign', 'Distributing ' + ps + ' over ' + tex('(' + n + ' - a)') + ' should give ' + tex('-' + ps + 'a') + ', so the a-terms combine as ' + tex(pa + 'a - ' + ps + 'a') + '.');
        return {
          prompt: name + ' sold ' + n + ' tickets to ' + ctx.who + '. ' + ctx.hi.charAt(0).toUpperCase() + ctx.hi.slice(1) + ' tickets cost ' + dollars(pa) + ' and ' + ctx.lo + ' tickets cost ' + dollars(ps) + '; the total was ' + dollars(Tt) + '. How many of each were sold? Give your answer as (' + ctx.hi + ', ' + ctx.lo + ').',
          answer: ans, traps: T.list,
          hints: ['Two unknowns, two facts: one about how MANY tickets, one about how much MONEY. Write an equation for each.', 'Let a = ' + ctx.hi + ' tickets and s = ' + ctx.lo + ' tickets: ' + tex('a + s = ' + n) + ' and ' + tex(pa + 'a + ' + ps + 's = ' + Tt) + '.', 'Substitute ' + tex('s = ' + n + ' - a') + ' into the money equation: ' + tex(pa + 'a + ' + ps + '(' + n + ' - a) = ' + Tt) + '. Solve for a.'],
          steps: ['Equations: ' + tex('a + s = ' + n) + ' (count) and ' + tex(pa + 'a + ' + ps + 's = ' + Tt) + ' (money).', 'Substitute ' + tex('s = ' + n + ' - a') + ': ' + tex(pa + 'a + ' + (ps * n) + ' - ' + ps + 'a = ' + Tt) + ', so ' + tex((pa - ps) + 'a = ' + (Tt - ps * n)) + '.', tex('a = ' + A) + ', then ' + tex('s = ' + n + ' - ' + A + ' = ' + S) + '.', 'Answer: ' + texPt(A, S) + ' — ' + A + ' ' + ctx.hi + ' and ' + S + ' ' + ctx.lo + '.'],
          check: 'Do your two counts add to ' + n + '? And does ' + dollars(pa) + ' × (first) + ' + dollars(ps) + ' × (second) equal ' + dollars(Tt) + '?'
        };
      }
      if (kind === 'boba') {
        var item = pick(rng, [['bubble tea', 'snack'], ['smoothie', 'cookie'], ['slice of pizza', 'soda'], ['taco', 'churro']]);
        var t = ri(rng, 3, 7), s = ri(rng, 1, 4); if (s === t) s = 2;
        var a1 = ri(rng, 1, 3), b1 = ri(rng, 2, 4), aa2 = ri(rng, 2, 4); if (aa2 === a1) aa2++;
        var c1 = a1 * t + b1 * s, cc2 = aa2 * t + 1 * s;
        var n1 = U.name(rng), n2 = U.name(rng); if (n2 === n1) n2 = 'a friend';
        var pl = function (q, w) { return q + ' ' + (q === 1 ? w : (w === 'slice of pizza' ? 'slices of pizza' : w + 's')); };
        ans = { type: 'point', value: [t, s] }; T = trapper(ans);
        T.add([s, t], 'misread', 'Prices are swapped. The ' + item[0] + ' costs ' + dollars(t) + ' and the ' + item[1] + ' costs ' + dollars(s) + ' — give (' + item[0] + ', ' + item[1] + ').');
        var t1 = (c1 - b1 * cc2) / (a1 - aa2);
        T.add(isInt(t1) && t1 > 0 && cc2 - aa2 * t1 > 0 ? [t1, cc2 - aa2 * t1] : null, 'distribute', 'When ' + tex('s = ' + cc2 + ' - ' + aa2 + 'x') + ' went into the first equation, the ' + b1 + ' multiplied the ' + cc2 + ' but not the ' + tex(aa2 + 'x') + '.');
        var t2 = (c1 - b1 * cc2) / (a1 + aa2 * b1);
        T.add(isInt(t2) && t2 > 0 && cc2 - aa2 * t2 > 0 ? [t2, cc2 - aa2 * t2] : null, 'sign', tex(b1 + '(' + cc2 + ' - ' + aa2 + 'x)') + ' gives ' + tex('-' + (b1 * aa2) + 'x') + ' — the minus has to survive the distribution.');
        T.add([t, -s], 'sign', 'A negative price is a signal: when finding the second value, ' + tex('s = ' + cc2 + ' - ' + aa2 + '(' + t + ')') + ' is ' + dollars(s) + '.');
        return {
          prompt: n1 + ' bought ' + pl(a1, item[0]) + ' and ' + pl(b1, item[1]) + ' for ' + dollars(c1) + '. ' + n2 + ' bought ' + pl(aa2, item[0]) + ' and 1 ' + item[1] + ' for ' + dollars(cc2) + '. What does each item cost? Give your answer as (' + item[0] + ' price, ' + item[1] + ' price).',
          answer: ans, traps: T.list,
          hints: ['Let x = price of one ' + item[0] + ' and s = price of one ' + item[1] + '. Each purchase gives one equation.', tex(eqTex(a1, b1, c1, 'x', 's')) + ' and ' + tex(eqTex(aa2, 1, cc2, 'x', 's')) + '. The second is easy to solve for s.', 'Substitute ' + tex('s = ' + cc2 + ' - ' + aa2 + 'x') + ' into the first equation and solve for x.'],
          steps: ['Equations: ' + tex(eqTex(a1, b1, c1, 'x', 's')) + ' and ' + tex(eqTex(aa2, 1, cc2, 'x', 's')) + '.', 'From the second: ' + tex('s = ' + cc2 + ' - ' + aa2 + 'x') + '. Substitute: ' + tex(a1 + 'x + ' + b1 + '(' + cc2 + ' - ' + aa2 + 'x) = ' + c1) + '.', tex(linTex(a1 - b1 * aa2, b1 * cc2, 'x') + ' = ' + c1) + ', so ' + tex('x = ' + t) + ' and ' + tex('s = ' + cc2 + ' - ' + (aa2 * t) + ' = ' + s) + '.', 'Answer: ' + texPt(t, s) + ' — ' + dollars(t) + ' per ' + item[0] + ', ' + dollars(s) + ' per ' + item[1] + '.'],
          check: 'Price out the first order with your numbers: ' + a1 + ' × (first) + ' + b1 + ' × (second). Is it ' + dollars(c1) + '?'
        };
      }
      // graphCount: how many solutions
      var type = pick(rng, ['one', 'none', 'inf']);
      var slopes = [[1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [-1, 2]];
      var s1 = pick(rng, slopes), s2 = pick(rng, slopes), m1 = s1[0] / s1[1], m2 = s2[0] / s2[1], b1g, b2g, px, py, guard = 0;
      if (type === 'one') {
        do { s2 = pick(rng, slopes); m2 = s2[0] / s2[1]; px = ri(rng, -3, 3); py = ri(rng, -3, 3); b1g = py - m1 * px; b2g = py - m2 * px; }
        while ((m1 === m2 || !isInt(b1g) || !isInt(b2g) || Math.abs(b1g) > 5 || Math.abs(b2g) > 5) && guard++ < 50);
        if (m1 === m2) { m2 = -m1; b2g = py - m2 * px; }
      } else { m2 = m1; b1g = ri(rng, -4, 4); b2g = type === 'none' ? b1g + pick(rng, [-4, -3, 3, 4]) : b1g; }
      var lineTex = function (mNum, mDen, bb) { return 'y = ' + U.poly([{ c: mDen === 1 ? mNum : frac(mNum, mDen), v: 'x' }, { c: bb, v: '' }]); };
      var l1 = lineTex(s1[0], s1[1], b1g), l2;
      if (type === 'one') l2 = lineTex(s2[0], s2[1], b2g);
      else if (type === 'none') l2 = lineTex(s1[0], s1[1], b2g);
      else { var mult = pick(rng, [2, 3]); l2 = (mult) + 'y = ' + U.poly([{ c: s1[1] === 1 ? mult * s1[0] : frac(mult * s1[0], s1[1]), v: 'x' }, { c: mult * b1g, v: '' }]); }
      var fig = U.svgGrid({ min: -6, max: 6, size: 260, lines: [{ m: m1, b: b1g }, { m: m2, b: b2g, color: 'var(--fig-point,#e0457b)' }], points: type === 'one' ? [{ x: px, y: py }] : [] });
      var opts = ['Exactly one solution', 'No solution', 'Infinitely many solutions'];
      var correct = type === 'one' ? 0 : (type === 'none' ? 1 : 2);
      ans = { type: 'choice', options: opts, correct: correct, shuffle: false };
      var notes = {
        one: ['', 'The lines have DIFFERENT slopes, so they are not parallel — they cross once, and that crossing point is the one solution.', 'Two lines are the same line only if they have the same slope AND the same y-intercept. These cross at a single point.'],
        none: ['These lines have the same slope but different y-intercepts, so they never meet — there is no point that works in both equations.', '', 'Same slope, yes — but the y-intercepts differ, so they are two separate parallel lines, not one line.'],
        inf: ['The second equation is just a multiple of the first, so both describe the SAME line — every point on it is a solution.', 'Parallel lines with different intercepts give no solution; here the intercepts are the same, so the lines coincide.', '']
      };
      var traps = [];
      for (var oi = 0; oi < 3; oi++) if (oi !== correct) traps.push({ match: oi, tag: oi === 2 || correct === 2 ? 'misread' : 'formula', note: notes[type][oi] });
      var expl = type === 'one' ? 'Different slopes (' + tex(frac(s1[0], s1[1])) + ' vs ' + tex(frac(s2[0], s2[1])) + '): the lines cross exactly once, at ' + texPt(px, py) + '.'
        : type === 'none' ? 'Same slope ' + tex(frac(s1[0], s1[1])) + ', different y-intercepts (' + fmt(b1g) + ' and ' + fmt(b2g) + '): parallel lines never meet.'
        : 'Divide the second equation by ' + mult + ' and it becomes ' + tex(l1) + ' — the same line drawn twice.';
      return {
        prompt: 'The system below is graphed' + (type === 'inf' ? ' (the second line lands exactly on top of the first)' : '') + '. How many solutions does it have?' + cases(l1, l2), figure: fig, answer: ans, traps: traps,
        hints: ['A solution is a point where the two lines meet. Look at how the lines are positioned relative to each other.', 'Compare slopes: ' + (type === 'one' ? 'they are different.' : 'they are the same.') + (type !== 'one' ? ' Now compare the y-intercepts.' : ''), expl],
        steps: ['Slopes: ' + tex(frac(s1[0], s1[1])) + ' and ' + tex(frac(s2[0], s2[1])) + (type === 'inf' ? ' (after dividing the second equation by ' + mult + ')' : '') + '.', expl, 'Answer: ' + opts[correct] + '.'],
        check: 'Different slopes → one crossing. Same slope → check intercepts: different means parallel (none), identical means same line (infinitely many).'
      };
    }
  });

  /* =====================================================================
     6. Literal equations
     ===================================================================== */
  // Fill {A}-style placeholders from a letter map.
  function fill(str, map) { return String(str).replace(/\{(\w)\}/g, function (_, k) { return map[k] == null ? '{' + k + '}' : map[k]; }); }
  function lit(map, spec) {
    // spec fields may contain placeholders; traps: [[match, tag, note]]
    var ans = { type: 'expression', value: fill(spec.answer, map), vars: spec.vars.map(function (k) { return map[k] || k; }), mustSimplify: false };
    var T = trapper(ans);
    spec.traps.forEach(function (t) { T.add(fill(t[0], map), t[1], fill(t[2], map)); });
    var solveFor = map[spec.solveFor] || spec.solveFor;
    var inVars = ans.vars.map(function (k) { return tex(k); });
    var inText = inVars.length === 1 ? inVars[0] : inVars.slice(0, -1).join(', ') + ' and ' + inVars[inVars.length - 1];
    return {
      prompt: (spec.intro ? fill(spec.intro, map) + ' ' : '') + 'Solve ' + tex(fill(spec.eq, map)) + ' for ' + tex(solveFor) + '. Give your answer as an expression in ' + inText + '.',
      answer: ans, traps: T.list,
      hints: spec.hints.map(function (h) { return fill(h, map); }),
      steps: spec.steps.map(function (s) { return fill(s, map); }).concat(['Answer: ' + tex(solveFor + ' = ' + fill(spec.answerTex, map)) + '.']),
      check: fill(spec.check, map)
    };
  }
  var LIT_INTROS = ['', '', 'Rearranging a formula is just solving an equation where the other letters ride along.', 'Treat every other letter like a number you happen not to know.', 'Same moves as a one-variable equation, just with letters.'];
  function introFor(rng, map, ctx) { var i = pick(rng, LIT_INTROS); var std = Object.keys(map).every(function (k) { return map[k] === k; }); return ctx && std && U.chance(rng, 0.7) ? ctx : i; }

  var LIT = {
    drt: function (rng) {
      var sets = [{ d: 'd', r: 'r', t: 't' }, { d: 'D', r: 's', t: 't' }, { d: 'd', r: 'v', t: 't' }];
      var map = pick(rng, sets), forR = U.chance(rng, 0.4);
      return lit(map, {
        intro: introFor(rng, map, 'Distance = rate × time.'), eq: '{d} = {r}{t}', solveFor: forR ? 'r' : 't', vars: forR ? ['d', 't'] : ['d', 'r'],
        answer: forR ? '{d}/{t}' : '{d}/{r}', answerTex: forR ? '\\frac{{d}}{{t}}' : '\\frac{{d}}{{r}}',
        traps: forR ? [['{t}/{d}', 'inverse', 'The fraction is upside down. To undo "times {t}", divide BOTH sides by {t}: {d} ends up on top.'], ['{d} - {t}', 'inverse', '{r} is MULTIPLIED by {t}, so you undo it by dividing, not subtracting.'], ['{d}{t}', 'inverse', 'Multiplying by {t} again moves the wrong way. Undo multiplication with division.']]
                    : [['{r}/{d}', 'inverse', 'The fraction is upside down. Divide both sides by {r}: {d} stays on top, {r} goes underneath.'], ['{d} - {r}', 'inverse', '{t} is MULTIPLIED by {r}, so you undo it by dividing, not subtracting.'], ['{d}{r}', 'inverse', 'Multiplying by {r} again moves the wrong way. Undo multiplication with division.']],
        hints: ['Which operation is attached to the letter you want? Undo that operation on both sides.', '{' + (forR ? 'r' : 't') + '} is multiplied by {' + (forR ? 't' : 'r') + '}. Divide both sides by {' + (forR ? 't' : 'r') + '}.', 'The left side becomes a fraction with {d} on top; the right side is just {' + (forR ? 'r' : 't') + '}.'],
        steps: ['{' + (forR ? 'r' : 't') + '} is being multiplied by {' + (forR ? 't' : 'r') + '}.', 'Divide both sides by {' + (forR ? 't' : 'r') + '}: ' + tex('\\frac{{d}}{{' + (forR ? 't' : 'r') + '}} = {' + (forR ? 'r' : 't') + '}') + '.'],
        check: 'Test with numbers: if {d} = 60 and {' + (forR ? 't' : 'r') + '} = 3, the original says {' + (forR ? 'r' : 't') + '} = 20. Does your formula give 20?'
      });
    },
    prt: function (rng) {
      var map = pick(rng, [{ I: 'I', P: 'P', r: 'r', t: 't' }, { I: 'A', P: 'b', r: 'c', t: 'n' }]);
      return lit(map, {
        intro: introFor(rng, map, 'Simple interest: {I} = {P}{r}{t}.'), eq: '{I} = {P}{r}{t}', solveFor: 't', vars: ['I', 'P', 'r'],
        answer: '{I}/({P}{r})', answerTex: '\\frac{{I}}{{P}{r}}',
        traps: [['{P}{r}/{I}', 'inverse', 'Upside down. Dividing both sides by {P}{r} leaves {I} on top.'], ['{I}/{P} - {r}', 'inverse', '{r} is a factor (multiplied), so it comes off by division, not subtraction.'], ['{I}{P}{r}', 'inverse', 'Multiplying again moves the wrong way. Undo multiplication with division.']],
        hints: ['{t} is multiplied by two letters at once. One division can undo both.', 'Divide both sides by {P}{r}.', 'That leaves {t} alone: {I} over {P}{r}.'],
        steps: ['{t} is multiplied by {P} and by {r}.', 'Divide both sides by {P}{r}: ' + tex('\\frac{{I}}{{P}{r}} = {t}') + '.'],
        check: 'Pick {P} = 2, {r} = 3, {t} = 5, so {I} = 30. Does your formula turn 30, 2, 3 back into 5?'
      });
    },
    vlwh: function (rng) {
      var map = pick(rng, [{ V: 'V', l: 'l', w: 'w', h: 'h' }, { V: 'V', l: 'a', w: 'b', h: 'c' }]);
      return lit(map, {
        intro: introFor(rng, map, 'Volume of a box: {V} = {l}{w}{h}.'), eq: '{V} = {l}{w}{h}', solveFor: 'h', vars: ['V', 'l', 'w'],
        answer: '{V}/({l}{w})', answerTex: '\\frac{{V}}{{l}{w}}',
        traps: [['{l}{w}/{V}', 'inverse', 'Flipped. Dividing both sides by {l}{w} keeps {V} on top.'], ['{V}/{l} - {w}', 'inverse', '{w} is multiplied in, so divide it out — do not subtract.'], ['{V} - {l}{w}', 'inverse', '{l}{w} multiplies {h}; subtraction does not undo multiplication.']],
        hints: ['{h} is multiplied by {l} and {w}. Undo both at once.', 'Divide both sides by {l}{w}.', '{h} equals {V} over {l}{w}.'],
        steps: ['{h} is multiplied by {l}{w}.', 'Divide both sides by {l}{w}: ' + tex('\\frac{{V}}{{l}{w}} = {h}') + '.'],
        check: 'A 2 × 3 × 4 box has volume 24. Does your formula give {h} = 4 from 24, 2, 3?'
      });
    },
    vuat: function (rng) {
      var map = pick(rng, [{ v: 'v', u: 'u', a: 'a', t: 't' }, { v: 'y', u: 'c', a: 'k', t: 'x' }]);
      var forA = U.chance(rng, 0.5), o = forA ? 't' : 'a', s = forA ? 'a' : 't';
      return lit(map, {
        intro: introFor(rng, forA ? '' : ''), eq: '{v} = {u} + {a}{t}', solveFor: s, vars: ['v', 'u', o],
        answer: '({v} - {u})/{' + o + '}', answerTex: '\\frac{{v} - {u}}{{' + o + '}}',
        traps: [['({v} + {u})/{' + o + '}', 'sign', 'When {u} crossed the equals sign it should have become −{u}. Moving a term flips its sign.'], ['{v} - {u}/{' + o + '}', 'distribute', 'Only {u} got divided. After subtracting {u} from both sides, the WHOLE left side ({v} − {u}) is divided by {' + o + '}.'], ['{' + o + '}/({v} - {u})', 'inverse', 'Upside down: dividing both sides by {' + o + '} leaves ({v} − {u}) on top.']],
        hints: ['Two things are done to {' + s + '}: multiplied by {' + o + '}, then {u} is added. Undo them in reverse order.', 'Subtract {u} from both sides first: ' + tex('{v} - {u} = {a}{t}') + '.', 'Now divide both sides by {' + o + '}.'],
        steps: ['Subtract {u}: ' + tex('{v} - {u} = {a}{t}') + '.', 'Divide by {' + o + '}: ' + tex('\\frac{{v} - {u}}{{' + o + '}} = {' + s + '}') + '.'],
        check: 'Try {u} = 2, {a} = 3, {t} = 4, so {v} = 14. Plug 14, 2 and {' + o + '} into your formula — do you get {' + s + '} back?'
      });
    },
    linsum: function (rng, d) {
      var b = ri(rng, 2, 9), c = ri(rng, d === 1 ? 6 : -20, 30), neg = d > 1 && U.chance(rng, 0.5);
      var xv = pick(rng, ['x', 'm', 'a']), yv = pick(rng, ['y', 'n', 'b']);
      var map = { x: xv, y: yv };
      var eq = neg ? '{x} - ' + b + '{y} = ' + fmt(c) : '{x} + ' + b + '{y} = ' + fmt(c);
      var answer = neg ? fmt(c) + ' + ' + b + '{y}' : fmt(c) + ' - ' + b + '{y}';
      return lit(map, {
        intro: introFor(rng, map, ''), eq: eq, solveFor: 'x', vars: ['y'], answer: answer, answerTex: answer,
        traps: [[neg ? fmt(c) + ' - ' + b + '{y}' : fmt(c) + ' + ' + b + '{y}', 'sign', 'The ' + b + '{y} term kept its sign when it crossed the equals sign. Moving a term to the other side flips its sign.'], [(neg ? '-' : '') + b + '{y} - ' + fmt(c), 'sign', 'Both signs flipped. Only the term that moved (' + b + '{y}) changes sign; ' + fmt(c) + ' stayed where it was.'], ['(' + fmt(c) + (neg ? ' + ' : ' - ') + b + '{y})/' + b, 'inverse', 'Nothing multiplies {x}, so there is nothing to divide by at the end.']],
        hints: ['Get {x} by itself: what is attached to it, and how do you undo it?', (neg ? 'Add ' : 'Subtract ') + b + '{y} ' + (neg ? 'to' : 'from') + ' both sides.', 'That leaves {x} = ' + fmt(c) + (neg ? ' + ' : ' − ') + b + '{y}.'],
        steps: [(neg ? 'Add ' : 'Subtract ') + b + '{y} on both sides: ' + tex('{x} = ' + fmt(c) + (neg ? ' + ' : ' - ') + b + '{y}') + '.', 'Nothing else is attached to {x}, so it is solved.'],
        check: 'Pick {y} = 1 and compute your {x}. Put both into the original equation — does it balance to ' + fmt(c) + '?'
      });
    },
    numprod: function (rng, d) {
      var a = ri(rng, 2, 6), k = ri(rng, 2, 6), xv = pick(rng, ['y', 'n', 'w']), yv = pick(rng, ['x', 't', 'm']); if (xv === yv) yv = 'x';
      var map = { y: xv, x: yv };
      var sum = d > 1 && U.chance(rng, 0.5), c = sum ? U.randIntNZ(rng, -9, 9) * a : 0;
      var eq = a + '{y} = ' + (a * k) + '{x}' + (sum ? signed(c) : '');
      var answer = k + '{x}' + (sum ? signed(c / a) : '');
      return lit(map, {
        intro: introFor(rng, map, ''), eq: eq, solveFor: 'y', vars: ['x'], answer: answer, answerTex: answer,
        traps: [[(a * k * a) + '{x}' + (sum ? signed(c * a) : ''), 'inverse', '{y} is multiplied by ' + a + ', so divide by ' + a + ' — multiplying moves the wrong way.'], [(a * k) + '{x}' + (sum ? signed(c) : '') + ' - ' + a, 'inverse', 'Subtracting ' + a + ' does not undo "times ' + a + '". Divide every term by ' + a + '.'], sum ? [k + '{x}' + signed(c), 'distribute', 'The ' + (a * k) + '{x} was divided by ' + a + ' but the ' + fmt(c) + ' was not. Every term on the right gets divided.'] : [(a * k) + '{x}', 'inverse', 'The ' + a + ' in front of {y} still needs to come off. Divide both sides by ' + a + '.']],
        hints: ['{y} is being multiplied. Undo it on both sides.', 'Divide both sides by ' + a + '.' + (sum ? ' Every term on the right gets divided.' : ''), tex('\\frac{' + (a * k) + '{x}' + (sum ? signed(c) : '') + '}{' + a + '}') + ' simplifies to ' + tex(answer) + '.'],
        steps: ['Divide both sides by ' + a + ': ' + tex('{y} = \\frac{' + (a * k) + '{x}' + (sum ? signed(c) : '') + '}{' + a + '}') + '.', 'Simplify each term: ' + tex('{y} = ' + answer) + '.'],
        check: 'Let {x} = 1. Does ' + a + ' × (your {y}) equal ' + (a * k) + (sum ? signed(c) : '') + '?'
      });
    },
    perim: function (rng) {
      var map = pick(rng, [{ P: 'P', l: 'l', w: 'w' }, { P: 'P', l: 'a', w: 'b' }, { P: 'Q', l: 'm', w: 'n' }]);
      return lit(map, {
        intro: introFor(rng, map, 'Perimeter of a rectangle: {P} = 2{l} + 2{w}.'), eq: '{P} = 2{l} + 2{w}', solveFor: 'w', vars: ['P', 'l'],
        answer: '({P} - 2{l})/2', answerTex: '\\frac{{P} - 2{l}}{2}',
        traps: [['{P} - {l}', 'distribute', 'Only the 2{l} got divided by 2. After subtracting 2{l}, divide the WHOLE side: both {P} and 2{l}.'], ['({P} + 2{l})/2', 'sign', 'When 2{l} crossed the equals sign it should have become −2{l}.'], ['2/({P} - 2{l})', 'inverse', 'Flipped: dividing both sides by 2 puts ({P} − 2{l}) on top and 2 underneath.'], ['{P} - 2{l}', 'inverse', 'You moved 2{l} but {w} is still multiplied by 2. Divide both sides by 2.']],
        hints: ['{w} is multiplied by 2, and 2{l} is added. Undo the addition first, then the multiplication.', 'Subtract 2{l} from both sides: ' + tex('{P} - 2{l} = 2{w}') + '.', 'Divide EVERYTHING on the left by 2.'],
        steps: ['Subtract 2{l}: ' + tex('{P} - 2{l} = 2{w}') + '.', 'Divide both sides by 2: ' + tex('\\frac{{P} - 2{l}}{2} = {w}') + ' (equivalently ' + tex('\\frac{{P}}{2} - {l}') + ').'],
        check: 'A 5 by 3 rectangle has {P} = 16. Plug {P} = 16, {l} = 5 into your formula: do you get {w} = 3?'
      });
    },
    ymxb: function (rng) {
      var map = pick(rng, [{ y: 'y', m: 'm', x: 'x', b: 'b' }, { y: 'y', m: 'k', x: 'x', b: 'c' }, { y: 'w', m: 'a', x: 't', b: 'c' }]);
      return lit(map, {
        intro: introFor(rng, map, 'Slope-intercept form: {y} = {m}{x} + {b}.'), eq: '{y} = {m}{x} + {b}', solveFor: 'x', vars: ['y', 'm', 'b'],
        answer: '({y} - {b})/{m}', answerTex: '\\frac{{y} - {b}}{{m}}',
        traps: [['({y} + {b})/{m}', 'sign', 'Moving {b} across the equals sign flips its sign: it becomes −{b}.'], ['{y} - {b}/{m}', 'distribute', 'Only {b} got divided by {m}. The whole quantity ({y} − {b}) is divided by {m}.'], ['{m}/({y} - {b})', 'inverse', 'Upside down: dividing by {m} leaves ({y} − {b}) on top.'], ['{y} - {b}', 'inverse', '{b} is moved, but {x} is still multiplied by {m}. Divide both sides by {m}.']],
        hints: ['{x} is multiplied by {m}, then {b} is added. Undo in reverse: subtraction first, then division.', 'Subtract {b}: ' + tex('{y} - {b} = {m}{x}') + '.', 'Divide both sides by {m}, keeping ({y} − {b}) together.'],
        steps: ['Subtract {b}: ' + tex('{y} - {b} = {m}{x}') + '.', 'Divide by {m}: ' + tex('\\frac{{y} - {b}}{{m}} = {x}') + '.'],
        check: 'Try {m} = 2, {b} = 1, {x} = 3, so {y} = 7. Does your formula turn 7, 2, 1 back into 3?'
      });
    },
    area: function (rng) {
      var map = pick(rng, [{ A: 'A', b: 'b', h: 'h' }, { A: 'A', b: 'w', h: 'k' }]);
      return lit(map, {
        intro: introFor(rng, map, 'Area of a triangle: {A} = \\frac{1}{2}{b}{h}.'.replace('\\frac{1}{2}', '½')), eq: '{A} = \\frac{1}{2}{b}{h}', solveFor: 'h', vars: ['A', 'b'],
        answer: '2{A}/{b}', answerTex: '\\frac{2{A}}{{b}}',
        traps: [['{A}/(2{b})', 'inverse', 'To undo multiplying by ½, MULTIPLY by 2 — dividing by 2 moves the wrong way.'], ['{A}/{b}', 'inverse', 'The ½ never got undone. Multiply both sides by 2 as well as dividing by {b}.'], ['{b}/(2{A})', 'inverse', 'Flipped: {h} should end up as 2{A} over {b}.']],
        hints: ['{h} is multiplied by ½ and by {b}. Each needs undoing.', 'Multiply both sides by 2 first: ' + tex('2{A} = {b}{h}') + '.', 'Now divide both sides by {b}.'],
        steps: ['Multiply by 2: ' + tex('2{A} = {b}{h}') + '.', 'Divide by {b}: ' + tex('\\frac{2{A}}{{b}} = {h}') + '.'],
        check: 'A triangle with {b} = 4, {h} = 5 has {A} = 10. Plug 10 and 4 into your formula: do you get 5?'
      });
    },
    linnum: function (rng, d) {
      var a = U.randIntNZ(rng, d === 3 ? -6 : 2, 6), b = pick(rng, [2, 3, 4, 5]), c = U.randIntNZ(rng, -20, 20);
      var xv = pick(rng, ['x', 't', 'n']), yv = pick(rng, ['y', 'w', 'm']);
      var map = { x: xv, y: yv };
      var eq = U.poly([{ c: a, v: '{x}' }, { c: b, v: '{y}' }]) + ' = ' + fmt(c);
      var numer = fmt(c) + (a < 0 ? ' + ' : ' - ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + '{x}';
      var answer = '(' + numer + ')/' + fmt(b);
      return lit(map, {
        intro: introFor(rng, map, ''), eq: eq, solveFor: 'y', vars: ['x'], answer: answer, answerTex: '\\frac{' + numer + '}{' + fmt(b) + '}',
        traps: [['(' + fmt(c) + (a < 0 ? ' - ' : ' + ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + '{x})/' + fmt(b), 'sign', 'The ' + coef(a, '{x}') + ' term kept its sign when it moved. Crossing the equals sign flips it to ' + coef(-a, '{x}') + '.'], [fmt(c) + (a < 0 ? ' + ' : ' - ') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + '{x}/' + fmt(b), 'distribute', 'Only the {x}-term was divided by ' + fmt(b) + '. Both ' + fmt(c) + ' and ' + coef(-a, '{x}') + ' need dividing.'], [numer, 'inverse', '{y} is still multiplied by ' + fmt(b) + '. Divide both sides by ' + fmt(b) + '.'], ['(' + numer + ')' + (b < 0 ? ' + ' : ' - ') + Math.abs(b), 'inverse', 'The ' + fmt(b) + ' multiplies {y}, so undo it by dividing, not subtracting.']],
        hints: ['Move the {x}-term to the other side, then undo the coefficient on {y}.', (a < 0 ? 'Add ' : 'Subtract ') + Math.abs(a) + '{x} on both sides: ' + tex(coef(b, '{y}') + ' = ' + numer) + '.', 'Divide every term by ' + fmt(b) + '.'],
        steps: [(a < 0 ? 'Add ' : 'Subtract ') + Math.abs(a) + '{x}: ' + tex(coef(b, '{y}') + ' = ' + numer) + '.', 'Divide both sides by ' + fmt(b) + ': ' + tex('{y} = \\frac{' + numer + '}{' + fmt(b) + '}') + '.'],
        check: 'Choose {x} = 0: your formula should give {y} = ' + tex('\\frac{' + fmt(c) + '}{' + fmt(b) + '}') + '. Does it?'
      });
    },
    fahr: function (rng) {
      var map = { F: 'F', C: 'C' };
      return lit(map, {
        intro: introFor(rng, map, 'Temperature conversion: {F} = \\frac{9}{5}{C} + 32.'.replace('\\frac{9}{5}', '9/5')), eq: '{F} = \\frac{9}{5}{C} + 32', solveFor: 'C', vars: ['F'],
        answer: '5({F} - 32)/9', answerTex: '\\frac{5}{9}({F} - 32)',
        traps: [['9({F} - 32)/5', 'inverse', 'To undo multiplying by 9/5, multiply by its reciprocal 5/9 — not by 9/5 again.'], ['5{F}/9 - 32', 'distribute', 'Subtract 32 FIRST, then multiply everything by 5/9. The 32 has to be inside the parentheses.'], ['5({F} + 32)/9', 'sign', 'Moving +32 across the equals sign makes it −32.'], ['({F} - 32)/9', 'inverse', 'Dividing by 9 only undoes part of the 9/5. Multiply by 5/9 (divide by 9 AND multiply by 5).']],
        hints: ['{C} is multiplied by 9/5, then 32 is added. Undo the addition first, then the fraction.', 'Subtract 32: ' + tex('{F} - 32 = \\frac{9}{5}{C}') + '.', 'Multiply both sides by 5/9 — the reciprocal of 9/5.'],
        steps: ['Subtract 32: ' + tex('{F} - 32 = \\frac{9}{5}{C}') + '.', 'Multiply by ' + tex('\\frac{5}{9}') + ': ' + tex('\\frac{5}{9}({F} - 32) = {C}') + '.'],
        check: 'Water boils at 212°F = 100°C. Does your formula turn 212 into 100?'
      });
    },
    std: function (rng) {
      var map = pick(rng, [{ A: 'A', B: 'B', C: 'C', x: 'x', y: 'y' }, { A: 'a', B: 'b', C: 'c', x: 'x', y: 'y' }, { A: 'p', B: 'q', C: 'r', x: 'x', y: 'y' }]);
      return lit(map, {
        intro: introFor(rng, map, 'Standard form of a line: {A}{x} + {B}{y} = {C}.'), eq: '{A}{x} + {B}{y} = {C}', solveFor: 'y', vars: ['A', 'B', 'C', 'x'],
        answer: '({C} - {A}{x})/{B}', answerTex: '\\frac{{C} - {A}{x}}{{B}}',
        traps: [['({C} + {A}{x})/{B}', 'sign', 'Moving {A}{x} across the equals sign turns it into −{A}{x}.'], ['{C} - {A}{x}/{B}', 'distribute', 'Only {A}{x} got divided by {B}. The whole quantity ({C} − {A}{x}) is divided.'], ['{B}/({C} - {A}{x})', 'inverse', 'Flipped: dividing by {B} puts ({C} − {A}{x}) on top.'], ['{C} - {A}{x}', 'inverse', '{y} is still multiplied by {B}; divide both sides by {B}.']],
        hints: ['Isolate the {y}-term first, then undo its coefficient.', 'Subtract {A}{x}: ' + tex('{B}{y} = {C} - {A}{x}') + '.', 'Divide the whole right side by {B}.'],
        steps: ['Subtract {A}{x}: ' + tex('{B}{y} = {C} - {A}{x}') + '.', 'Divide by {B}: ' + tex('{y} = \\frac{{C} - {A}{x}}{{B}}') + ' (or ' + tex('-\\frac{{A}}{{B}}{x} + \\frac{{C}}{{B}}') + ').'],
        check: 'Try {A} = 2, {B} = 3, {C} = 12, {x} = 3: the original gives {y} = 2. Does your formula?'
      });
    },
    trapz: function (rng) {
      var map = pick(rng, [{ A: 'A', h: 'h', a: 'a', c: 'c' }, { A: 'A', h: 'h', a: 'b', c: 'd' }]);
      return lit(map, {
        intro: introFor(rng, map, 'Area of a trapezoid with bases {a} and {c}: {A} = ½{h}({a} + {c}).'), eq: '{A} = \\frac{1}{2}{h}({a} + {c})', solveFor: 'a', vars: ['A', 'h', 'c'],
        answer: '2{A}/{h} - {c}', answerTex: '\\frac{2{A}}{{h}} - {c}',
        traps: [['2{A}/{h} + {c}', 'sign', 'Moving {c} to the other side turns it into −{c}.'], ['(2{A} - {c})/{h}', 'distribute', 'The {h} multiplies the whole parenthesis, so divide by {h} BEFORE moving {c} — or distribute {h} to both terms first.'], ['{A}/(2{h}) - {c}', 'inverse', 'Undo the ½ by multiplying by 2, not dividing.'], ['2{A} - {h}{c}', 'inverse', 'After distributing, {a} is still multiplied by {h}. Divide by {h}.']],
        hints: ['Peel the layers off in reverse: the ½ and the {h} are multiplied onto the parenthesis; {c} is added inside it.', 'Multiply by 2, then divide by {h}: ' + tex('\\frac{2{A}}{{h}} = {a} + {c}') + '.', 'Subtract {c} from both sides.'],
        steps: ['Multiply by 2: ' + tex('2{A} = {h}({a} + {c})') + '. Divide by {h}: ' + tex('\\frac{2{A}}{{h}} = {a} + {c}') + '.', 'Subtract {c}: ' + tex('\\frac{2{A}}{{h}} - {c} = {a}') + '.'],
        check: 'Bases 3 and 5 with {h} = 4 give {A} = 16. Does your formula return {a} = 3 from 16, 4 and 5?'
      });
    },
    linfrac: function (rng) {
      var dn = pick(rng, [2, 3, 4, 5]), nn = pick(rng, [1, 2, 3, -1, -2, -3]); if (U.gcd(Math.abs(nn), dn) !== 1) nn = nn < 0 ? -1 : 1;
      var k = U.randIntNZ(rng, -9, 9);
      var xv = pick(rng, ['x', 't', 'n']), yv = pick(rng, ['y', 'w', 'm']);
      var map = { x: xv, y: yv };
      var eq = '{y} = ' + U.poly([{ c: frac(nn, dn), v: '{x}' }, { c: k, v: '' }]);
      var rn = dn, rd = Math.abs(nn), neg = nn < 0;   // reciprocal dn/nn
      var inner = '{y}' + signed(-k);
      var mulTex = (neg ? '-' : '') + frac(rn, rd), mulPlain = (neg ? '-' : '') + (rd === 1 ? fmt(rn) : fmt(rn) + '/' + fmt(rd));
      var answer = (neg ? '-' : '') + (rd === 1 ? fmt(rn) + '(' + inner + ')' : fmt(rn) + '(' + inner + ')/' + rd);
      return lit(map, {
        intro: introFor(rng, map, ''), eq: eq, solveFor: 'x', vars: ['y'], answer: answer, answerTex: mulTex + '({y}' + signed(-k) + ')',
        traps: [[(neg ? '-' : '') + fmt(rd) + '(' + inner + ')/' + rn, 'inverse', 'To undo multiplying by ' + tex(frac(nn, dn)) + ', multiply by its RECIPROCAL ' + tex(mulTex) + ', not by the same fraction.'], [(neg ? '-' : '') + fmt(rn) + '({y}' + signed(k) + ')' + (rd === 1 ? '' : '/' + rd), 'sign', 'The constant ' + tex(signed(k).trim()) + ' should become ' + tex(signed(-k).trim()) + ' when it crosses the equals sign.'], [(neg ? '-' : '') + fmt(rn) + '{y}' + (rd === 1 ? '' : '/' + rd) + signed(-k), 'distribute', 'The ' + tex(mulTex) + ' multiplied {y} but not the constant. Multiply the whole ({y}' + signed(-k) + ').']],
        hints: ['Undo the constant first, then undo the fraction by multiplying by its reciprocal.', 'Subtract ' + tex(signed(k).trim()) + ' from both sides: ' + tex('{y}' + signed(-k) + ' = ' + frac(nn, dn) + '{x}') + '.', 'Multiply both sides by ' + tex(mulTex) + ', the reciprocal of ' + tex(frac(nn, dn)) + '.'],
        steps: ['Move the constant: ' + tex('{y}' + signed(-k) + ' = ' + frac(nn, dn) + '{x}') + '.', 'Multiply by the reciprocal ' + tex(mulTex) + ': ' + tex(mulTex + '({y}' + signed(-k) + ') = {x}') + '.'],
        check: 'Let {x} = ' + dn + ': the original gives {y} = ' + fmt(nn + k) + '. Does your formula turn ' + fmt(nn + k) + ' back into ' + dn + '?'
      });
    },
    avg: function (rng) {
      var map = pick(rng, [{ s: 's', a: 'a', b: 'b', c: 'c' }, { s: 'm', a: 'x', b: 'y', c: 'z' }]);
      return lit(map, {
        intro: introFor(rng, map, 'The mean of three test scores: {s} = ({a} + {b} + {c})/3.'), eq: '{s} = \\frac{{a} + {b} + {c}}{3}', solveFor: 'c', vars: ['s', 'a', 'b'],
        answer: '3{s} - {a} - {b}', answerTex: '3{s} - {a} - {b}',
        traps: [['3{s} - {a} + {b}', 'sign', 'Both {a} and {b} move across the equals sign, so BOTH become negative.'], ['{s} - {a} - {b}', 'inverse', 'The division by 3 was never undone. Multiply both sides by 3 first.'], ['3{s} + {a} + {b}', 'sign', 'Moving {a} and {b} to the other side flips their signs to negative.'], ['({s} - {a} - {b})/3', 'inverse', 'The sum is DIVIDED by 3, so undo it by multiplying by 3, not dividing again.']],
        hints: ['The whole sum is divided by 3. Undo the division first.', 'Multiply both sides by 3: ' + tex('3{s} = {a} + {b} + {c}') + '.', 'Subtract {a} and {b} from both sides.'],
        steps: ['Multiply by 3: ' + tex('3{s} = {a} + {b} + {c}') + '.', 'Subtract {a} and {b}: ' + tex('3{s} - {a} - {b} = {c}') + '.'],
        check: 'Scores 80, 90, 100 have mean 90. Does your formula give {c} = 100 from 90, 80, 90?'
      });
    }
  };

  LOFT.registerSkill({
    id: 'alg1.literal', unit: 10, name: 'Literal equations', sol: 'A.EI.1',
    blurb: 'Solve P = 2l + 2w for w; solve y = mx + b for x',
    tags: ['distribute', 'sign', 'inverse'],
    gen: function (d, rng) {
      var kind;
      if (d === 1) kind = pick(rng, ['drt', 'prt', 'vlwh', 'vuat', 'linsum', 'linsum', 'numprod', 'numprod']);
      else if (d === 2) kind = pick(rng, ['perim', 'ymxb', 'area', 'vuat', 'linnum', 'linnum', 'linnum', 'numprod']);
      else kind = pick(rng, ['fahr', 'std', 'trapz', 'avg', 'linfrac', 'linfrac', 'linnum', 'linfrac']);
      return LIT[kind](rng, d);
    }
  });
})();
