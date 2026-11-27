/* The Loft — follow-up mini-lessons keyed by error tag, plus the step-by-step work checker. */
(function (root) {
  var LOFT = root.LOFT = root.LOFT || {};
  var U = LOFT.util;
  var t = U.tex;

  LOFT.lessons = {
    'sign': {
      title: 'Sign moves',
      rule: 'A term keeps its sign until <b>you</b> change it, and you change it only by adding its opposite to both sides. When a term crosses the equals sign, its sign flips. Nothing else does.',
      example: '<ol><li>' + t('3x - 7 = 11') + '</li><li>Add 7 to both sides (the −7 becomes +7 on the other side): ' + t('3x = 18') + '</li><li>' + t('x = 6') + '</li></ol>',
      trap: 'Writing ' + t('3x = 4') + ' because the 7 “moved” without flipping, or turning ' + t('-3x = 12') + ' into ' + t('x = 4') + ' and dropping the negative.',
      check: 'Before you move on from a line, point at every term and ask: same sign as before, or did I mean to flip it?'
    },
    'distribute': {
      title: 'Distributing to every term',
      rule: 'The number outside the parentheses multiplies <b>each</b> term inside, including the sign of each term. A negative outside flips every sign inside.',
      example: '<ol><li>' + t('-3(2x - 5)') + '</li><li>' + t('-3 \\cdot 2x = -6x') + ' and ' + t('-3 \\cdot (-5) = +15') + '</li><li>' + t('-6x + 15') + '</li></ol>',
      trap: 'Stopping after the first term: ' + t('-3(2x - 5) = -6x - 5') + '. Or forgetting the negative times a negative: ' + t('-6x - 15') + '.',
      check: 'Draw the two arrows from the outside number to each inside term. Two terms inside means two arrows, two products.'
    },
    'like-terms': {
      title: 'Like terms only',
      rule: 'You can only add or subtract terms with the <b>same variable part</b>. ' + t('3x') + ' and ' + t('2') + ' are not like terms, so ' + t('3x + 2') + ' is already as simple as it gets.',
      example: '<ol><li>' + t('5x + 3 - 2x + 8') + '</li><li>Group: ' + t('(5x - 2x) + (3 + 8)') + '</li><li>' + t('3x + 11') + '</li></ol>',
      trap: 'Combining ' + t('3x + 2') + ' into ' + t('5x') + ', or ' + t('x^2 + x') + ' into ' + t('2x^2') + '.',
      check: 'Underline the x-terms once and the plain numbers twice. Only combine within the same underline.'
    },
    'inverse': {
      title: 'Undo in reverse order',
      rule: 'To solve, undo what was done to the variable, <b>last operation first</b>. Multiplication is undone by division, adding by subtracting. Whatever you do to one side you do to the other.',
      example: '<ol><li>' + t('\\frac{x}{4} + 3 = 9') + '</li><li>The 3 was added last, so subtract 3 first: ' + t('\\frac{x}{4} = 6') + '</li><li>Then multiply by 4: ' + t('x = 24') + '</li></ol>',
      trap: 'Multiplying by 4 first and getting ' + t('x + 3 = 36') + ' (forgot to multiply the 3), or adding 3 instead of subtracting.',
      check: 'Say the order out loud: “x was divided by 4, then 3 was added, so I subtract 3, then multiply by 4.”'
    },
    'ineq-flip': {
      title: 'When the inequality flips',
      rule: 'Multiplying or dividing <b>both sides by a negative</b> flips the inequality symbol. Adding, subtracting, or dividing by a positive never flips it.',
      example: '<ol><li>' + t('-2x + 5 > 11') + '</li><li>Subtract 5 (no flip): ' + t('-2x > 6') + '</li><li>Divide by −2 (flip!): ' + t('x < -3') + '</li></ol>',
      trap: 'Dividing by −2 and keeping ' + t('>') + '. Or flipping just because a negative number appears somewhere, like in ' + t('x - 5 > -2') + '.',
      check: 'Test one easy number from your answer region in the original inequality. If it fails, flip.'
    },
    'order-ops': {
      title: 'Order of operations',
      rule: 'Parentheses, then exponents, then multiplication and division left to right, then addition and subtraction left to right. In an equation, you undo this order in reverse.',
      example: '<ol><li>' + t('2 + 3 \\cdot 4^2') + '</li><li>Exponent first: ' + t('2 + 3 \\cdot 16') + '</li><li>Multiply: ' + t('2 + 48 = 50') + '</li></ol>',
      trap: 'Adding first: ' + t('5 \\cdot 16 = 80') + '. Or squaring ' + t('3 \\cdot 4') + ' together to get 144.',
      check: 'Circle the operation you will do first before touching any numbers.'
    },
    'arithmetic': {
      title: 'Small arithmetic slips',
      rule: 'Arithmetic slips are not about knowing math. They happen when the hand moves faster than the eye. The fix is a 3-second re-read of the one line where you computed something.',
      example: '<ol><li>' + t('7 \\cdot 8 = 56') + ', not 54.</li><li>' + t('-4 + 9 = 5') + ', not −5.</li><li>' + t('18 \\div 3 = 6') + '</li></ol>',
      trap: 'Carrying a computation from the line above without recomputing, or mixing up −4 + 9 with −4 − 9.',
      check: 'Recompute every multiplication or sign combination once, backwards (if 7·8 = 56, does 56 ÷ 8 = 7?).'
    },
    'misread': {
      title: 'Answer the question that was asked',
      rule: 'Solving correctly is step one. Step two is checking what the question actually wants: x, or 2x + 1? The discount, or the sale price? The area, or the perimeter?',
      example: '<ol><li>“Each ticket costs x dollars; 3 tickets plus a $5 fee cost $35. What does one ticket cost?”</li><li>' + t('3x + 5 = 35 \\Rightarrow x = 10') + '</li><li>Asked for one ticket: $10. If it had asked for the three tickets: $30.</li></ol>',
      trap: 'Reporting x when the question asked for something built from x, or giving the discount amount instead of the final price.',
      check: 'Before submitting, re-read the last sentence of the problem and say what unit and quantity it wants.'
    },
    'place-value': {
      title: 'Decimals, percents and powers of ten',
      rule: 'Percent means “out of 100”, so 15% = 0.15. In scientific notation, the exponent counts how many places the decimal moved: positive for big numbers, negative for small ones.',
      example: '<ol><li>15% of 40: ' + t('0.15 \\cdot 40 = 6') + '</li><li>' + t('3{,}200 = 3.2 \\times 10^3') + ' (decimal moved 3 places)</li><li>' + t('0.0045 = 4.5 \\times 10^{-3}') + '</li></ol>',
      trap: 'Using 1.5 for 15%, or counting the places off by one.',
      check: 'Estimate first: 15% of 40 should be a bit less than a quarter of 40 (10). Does your answer fit?'
    },
    'fraction': {
      title: 'Fractions, cleanly',
      rule: 'To add or subtract fractions you need a common denominator. To multiply, multiply straight across. To divide, multiply by the reciprocal. Reduce at the end.',
      example: '<ol><li>' + t('\\frac{2}{3} \\cdot \\frac{3}{4} = \\frac{6}{12} = \\frac{1}{2}') + '</li><li>' + t('\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}') + '</li></ol>',
      trap: 'Adding numerators and denominators straight across: ' + t('\\frac{1}{2} + \\frac{1}{3} = \\frac{2}{5}') + '.',
      check: 'A sum of two positive fractions must be bigger than either one. Is yours?'
    },
    'formula': {
      title: 'The right formula, used right',
      rule: 'Write the formula down before plugging in. Then label each number with what it is (radius, not diameter; slant height, not height). Most formula slips are labeling slips.',
      example: '<ol><li>Volume of a cone: ' + t('V = \\tfrac{1}{3}\\pi r^2 h') + '</li><li>Diameter 10 → radius 5. Height 12.</li><li>' + t('V = \\tfrac{1}{3}(3.14)(25)(12) = 314') + '</li></ol>',
      trap: 'Using the diameter as r, forgetting the ⅓, or using ' + t('a^2 + b^2') + ' when finding a leg (it should be ' + t('c^2 - a^2') + ').',
      check: 'Sanity-check the size: a cone must hold less than the cylinder around it; a leg must be shorter than the hypotenuse.'
    },
    'units': {
      title: 'Units tell you what you found',
      rule: 'Area is in square units, volume in cubic units, perimeter in plain units. If the units of your answer don’t match the question, the method is probably off too.',
      example: '<ol><li>A 4 cm by 6 cm rectangle: perimeter 20 cm, area 24 cm².</li></ol>',
      trap: 'Writing 24 cm for an area, or mixing feet and inches in one formula.',
      check: 'Write the unit next to every number as you work. The unit of the answer should fall out on its own.'
    }
  };

  /* ---------- work checker ----------
     Returns { lines:[{text, ok:true|false|null, why}], firstBad:index|-1, checkedCount }
     Strategy: every line that contains = (or an inequality symbol) is split into sides. If both sides are
     constant arithmetic, they must be equal. If they contain the solved-for variable, they must be equal
     when the TRUE solution is substituted (a sign slip usually breaks this). For expression problems every
     line must stay equivalent to the original expression. Lines we can't parse are reported as unchecked. */
  // a bare word such as "rise", "slope", "area" or "total" is a label, not algebra
  function notLabel(side) { return !/^[a-zA-Z]{2,}(\s+[a-zA-Z]+)*\s*:?$/.test(side) && !/^[a-zA-Z]{2,}\s*\(?[a-zA-Z\s]*\)?$/.test(side); }
  LOFT.checkWork = function (p, text) {
    var a = p.answer, lines = String(text || '').split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var env = null, mode = 'equation';
    if (a.type === 'expression') mode = 'expression';
    else if (a.type === 'inequality') { var iq = U.parseInequality(a.value); if (iq) { env = {}; env[iq.v] = iq.value; } }
    else if (a.type === 'numeric') {
      var vs = {};
      lines.forEach(function (l) {
        var sides = l.replace(/≤/g, '<=').replace(/≥/g, '>=').split(/<=|>=|=|<|>/).map(function (s) { return s.trim(); }).filter(Boolean).filter(notLabel);
        if (sides.length < 2 || !sides.every(function (s) { return !!U.compileExpr(s); })) return;   // skip prose lines
        sides.forEach(function (s) { U.exprVars(s).forEach(function (v) { vs[v] = 1; }); });
      });
      var keys = Object.keys(vs);
      if (keys.length === 1) { env = {}; env[keys[0]] = a.value; }
      else if (keys.length === 0) env = {};
    } else if (a.type === 'point' && a.value) { env = { x: a.value[0], y: a.value[1] }; }
    var out = [], firstBad = -1, checked = 0;
    lines.forEach(function (line, i) {
      var res = { text: line, ok: null };
      var norm = line.replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/−/g, '-');
      if (mode === 'expression') {
        var cand = norm.split('=').pop();
        if (U.compileExpr(cand)) { res.ok = U.exprEquivalent(a.value, cand, a.vars || U.exprVars(a.value)); res.why = res.ok ? 'still equal to the original' : 'no longer equal to the expression above'; }
      } else {
        var parts = norm.split(/<=|>=|=|<|>/).map(function (s) { return s.trim(); }).filter(Boolean).filter(notLabel);
        if (parts.length >= 2 && env) {
          var vals = [], fine = true;
          parts.forEach(function (side) {
            var f = U.compileExpr(side); if (!f) { fine = false; return; }
            var sv = U.exprVars(side); if (sv.some(function (v) { return !(v in env); })) { fine = false; return; }
            try { var v = f(env); if (!isFinite(v)) fine = false; vals.push(v); } catch (e) { fine = false; }
          });
          if (fine && vals.length >= 2) {
            res.ok = vals.every(function (v) { return Math.abs(v - vals[0]) <= 1e-6 * (1 + Math.abs(vals[0])) + 1e-9; });
            res.why = res.ok ? (Object.keys(env).length ? 'true when the solution is plugged in' : 'arithmetic checks out') : (Object.keys(env).length ? 'not true at the solution — something changed on this line' : 'the two sides are not equal');
          }
        }
      }
      if (res.ok !== null) checked++;
      if (res.ok === false && firstBad < 0) firstBad = i;
      out.push(res);
    });
    return { lines: out, firstBad: firstBad, checkedCount: checked };
  };
})(typeof window !== 'undefined' ? window : this);
