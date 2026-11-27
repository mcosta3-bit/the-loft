/* The Loft — Unit 7 (geometry: angles, Pythagorean theorem, transformations)
   and Unit 8 (measurement: composite figures, volume, surface area). Plain browser JS. */
(function () {
  var U = LOFT.util;
  var tex = U.tex, fmt = U.fmt, esc = U.esc;
  var ri = U.randInt, pick = U.pick, chance = U.chance;

  /* ================= small SVG kit (viewBox 0 0 260 180) ================= */
  var AXIS = 'var(--fig-axis,#555)', ACC = 'var(--fig-accent,#4f6df5)', TXT = 'var(--fig-text,#666)', PT = 'var(--fig-point,#e0457b)';
  function r1(v) { return Math.round(v * 10) / 10; }
  function svgOpen(label) {
    return '<svg class="fig" viewBox="0 0 260 180" width="260" height="180" role="img" aria-label="' + esc(label) + '">' +
      '<rect x="0" y="0" width="260" height="180" fill="var(--fig-bg,#fff)" rx="10"/>';
  }
  function ln(x1, y1, x2, y2, o) {
    o = o || {};
    return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.color || AXIS) +
      '" stroke-width="' + (o.w || 2) + '"' + (o.dash ? ' stroke-dasharray="5 4"' : '') + ' stroke-linecap="round"/>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    var size = o.size || 11, out = '';
    if (o.bg) {
      var w = String(s).length * size * 0.6 + 6, hh = size + 4;
      var bx = o.anchor === 'start' ? x - 3 : o.anchor === 'end' ? x - w + 3 : x - w / 2;
      out += '<rect x="' + r1(bx) + '" y="' + r1(y - hh + 3) + '" width="' + r1(w) + '" height="' + hh + '" fill="var(--fig-bg,#fff)" rx="3"/>';
    }
    return out + '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + size + '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || TXT) + '"' +
      (o.bold ? ' font-weight="700"' : '') + ' font-family="system-ui, sans-serif">' + esc(s) + '</text>';
  }
  function poly(pts, o) {
    o = o || {};
    return '<polygon points="' + pts.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '" fill="' + (o.color || ACC) +
      '" fill-opacity="' + (o.opacity == null ? 0.15 : o.opacity) + '" stroke="' + (o.color || ACC) + '" stroke-width="2" stroke-linejoin="round"/>';
  }
  function pathEl(d, o) {
    o = o || {};
    return '<path d="' + d + '" fill="' + (o.fill || ACC) + '" fill-opacity="' + (o.opacity == null ? 0.15 : o.opacity) + '" stroke="' + (o.color || ACC) + '" stroke-width="2" stroke-linejoin="round"/>';
  }
  // right-angle square at corner (cx,cy); (ux,uy),(vx,vy) unit vectors along the two legs (screen coords)
  function rightMark(cx, cy, ux, uy, vx, vy) {
    var s = 11;
    return '<path d="M' + r1(cx + ux * s) + ' ' + r1(cy + uy * s) + ' L' + r1(cx + (ux + vx) * s) + ' ' + r1(cy + (uy + vy) * s) +
      ' L' + r1(cx + vx * s) + ' ' + r1(cy + vy * s) + '" fill="none" stroke="' + AXIS + '" stroke-width="1.5"/>';
  }
  function polar(cx, cy, r, a) { var t = a * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; }
  // arc from math-angle a1 to a2 (degrees, counter-clockwise, y up)
  function arc(cx, cy, r, a1, a2, color) {
    var p1 = polar(cx, cy, r, a1), p2 = polar(cx, cy, r, a2);
    var large = ((a2 - a1) % 360 + 360) % 360 > 180 ? 1 : 0;
    return '<path d="M' + r1(p1[0]) + ' ' + r1(p1[1]) + ' A' + r + ' ' + r + ' 0 ' + large + ' 0 ' + r1(p2[0]) + ' ' + r1(p2[1]) + '" fill="none" stroke="' + (color || ACC) + '" stroke-width="1.8"/>';
  }

  /* ================= trap hygiene ================= */
  function numTraps(answer, list) {
    var tol = answer.tolerance != null ? answer.tolerance : (Number.isInteger(answer.value) ? 1e-9 : 0.011);
    var loose = tol >= 0.05;
    var out = [], seen = [];
    list.forEach(function (t) {
      if (!t || typeof t.match !== 'number' || !isFinite(t.match)) return;
      var m = loose ? U.round(t.match, 1) : t.match;
      if (m <= 0) return;                                                  // lengths, angles, areas are positive
      if (!loose && Math.abs(m * 100 - Math.round(m * 100)) > 1e-6) return; // only values she would actually type
      if (Math.abs(m - answer.value) <= Math.max(tol * 1.5, 1e-9)) return;
      for (var i = 0; i < seen.length; i++) if (Math.abs(seen[i] - m) <= Math.max(tol * 1.5, 1e-9)) return;
      seen.push(m); out.push({ match: U.round(m, 2), tag: t.tag, note: t.note });
    });
    return out.slice(0, 4);
  }
  function ptTraps(answer, list) {
    var out = [];
    list.forEach(function (t) {
      var m = t.match;
      if (Math.abs(m[0] - answer.value[0]) < 1e-9 && Math.abs(m[1] - answer.value[1]) < 1e-9) return;
      for (var i = 0; i < out.length; i++) if (out[i].match[0] === m[0] && out[i].match[1] === m[1]) return;
      out.push(t);
    });
    return out.slice(0, 4);
  }

  /* ================= units ================= */
  var UNIT_WORD = { cm: 'centimeters', in: 'inches', ft: 'feet', m: 'meters', mm: 'millimeters', yd: 'yards' };
  function sq(u) { return u + '²'; }
  function cu(u) { return u + '³'; }
  function lenPhrase(u) { return UNIT_WORD[u] + ' (' + u + ')'; }
  function sqPhrase(u) { return 'square ' + UNIT_WORD[u] + ' (' + sq(u) + ')'; }
  function cuPhrase(u) { return 'cubic ' + UNIT_WORD[u] + ' (' + cu(u) + ')'; }
  function deg(v) { return tex(fmt(v) + '^\\circ'); }
  function sqr(n) { return n * n; }

  /* ======================================================================
     geo.angles — vertical, adjacent, complementary, supplementary
     ====================================================================== */
  // kind: 'vertical' | 'linear' | 'right'. v = measure of region A (holds labA). labB sits in region B.
  function angleFig(kind, v, labA, labB, opt) {
    opt = opt || {};
    var s = svgOpen('angle figure'), C, regions;
    var labelR = function (ang, label) { return (kind === 'right' ? 64 : 48) + (ang < 60 ? (60 - ang) * 0.75 : 0) + (String(label).length > 4 ? Math.min(18, String(label).length * 1.6) : 0); };
    if (kind === 'vertical') {
      C = [130, 92]; var t1 = opt.tilt || 12, t2 = t1 + v;
      [[t1, t1 + 180], [t2, t2 + 180]].forEach(function (L) {
        var p = polar(C[0], C[1], 86, L[0]), q = polar(C[0], C[1], 86, L[1]); s += ln(p[0], p[1], q[0], q[1]);
      });
      regions = [[t1, t2], opt.adjacent ? [t2, t1 + 180] : [t1 + 180, t2 + 180]];
    } else if (kind === 'linear') {
      C = [130, 130]; var a = opt.mirror ? 180 - v : v;
      s += ln(18, C[1], 242, C[1]);
      var tip = polar(C[0], C[1], 100, a); s += ln(C[0], C[1], tip[0], tip[1]);
      regions = opt.mirror ? [[a, 180], [0, a]] : [[0, a], [a, 180]];
    } else {
      C = [64, 142]; var b = opt.mirror ? 90 - v : v;
      s += ln(C[0], C[1], 240, C[1]); s += ln(C[0], C[1], C[0], 18);
      s += rightMark(C[0], C[1], 1, 0, 0, -1);
      var tp = polar(C[0], C[1], 122, b); s += ln(C[0], C[1], tp[0], tp[1]);
      regions = opt.mirror ? [[b, 90], [0, b]] : [[0, b], [b, 90]];
    }
    var labs = [labA, labB], cols = [ACC, PT];
    regions.forEach(function (reg, i) {
      var ang = reg[1] - reg[0], mid = (reg[0] + reg[1]) / 2;
      s += arc(C[0], C[1], i === 0 ? 20 : 27, reg[0], reg[1], cols[i]);
      var p = polar(C[0], C[1], labelR(ang, labs[i]), mid);
      s += txt(p[0], p[1] + 4, labs[i], { bold: true, size: 12, fill: cols[i], bg: true });
    });
    s += '<circle cx="' + C[0] + '" cy="' + C[1] + '" r="2.5" fill="' + AXIS + '"/>';
    return s + '</svg>';
  }

  function anglesD1(rng) {
    var kind = pick(rng, ['vertical', 'vertical', 'adjacent', 'linear', 'linear', 'right', 'right', 'compword', 'suppword']);
    var v = ri(rng, 25, 155);
    if (kind === 'right' || kind === 'compword') v = ri(rng, 12, 78);
    if (chance(rng, 0.4)) v = Math.round(v / 5) * 5;
    if (v === 90) v = 85;
    var A = { type: 'numeric', value: 0, unit: '°' }, fig, prompt, hints, steps, check, raw;
    var addBack = function (total, ans) { return 'Add back: does ' + fmt(ans) + ' + ' + v + ' make ' + total + '?'; };
    if (kind === 'vertical') {
      A.value = v;
      fig = angleFig('vertical', v, v + '°', '?', { tilt: ri(rng, 3, 28) });
      prompt = pick(rng, ['Two straight lines cross. One angle measures ' + deg(v) + '. What is the measure of the angle marked <b>?</b>, directly across from it? Answer in degrees.',
        'In the figure, one of the four angles formed by the crossing lines is ' + deg(v) + '. Find the angle marked <b>?</b> (the one across the X from it), in degrees.']);
      hints = ['Angles directly across from each other where two lines cross form a special pair. What do you know about that pair?',
        'They are <b>vertical angles</b>, and vertical angles are always congruent (equal).',
        'The ? angle is vertical to the ' + v + '° angle, so it has the same measure.'];
      steps = ['The ? angle and the ' + v + '° angle are across the X from each other: they are <b>vertical angles</b>.',
        'Vertical angles are equal, so no arithmetic is needed.', 'The angle marked ? measures ' + deg(v) + '.'];
      check = 'Vertical angles match: is your answer exactly the same number as the angle across from it?';
      raw = [{ match: 180 - v, tag: 'formula', note: 'You subtracted from 180, which is the rule for two angles that share a side on a straight line. The two angles here sit across the X from each other: vertical angles are simply equal.' },
        { match: 90 - v, tag: 'formula', note: 'That is 90 − ' + v + ', the complement. There is no right angle in this figure, and angles across an X are always equal.' }];
    } else if (kind === 'adjacent') {
      A.value = 180 - v;
      fig = angleFig('vertical', v, v + '°', '?', { tilt: ri(rng, 3, 28), adjacent: true });
      prompt = 'Two straight lines cross. One angle measures ' + deg(v) + '. What is the measure of the angle marked <b>?</b>, which sits next to it along one of the lines? Answer in degrees.';
      hints = ['The ? angle and the given angle share a side and together fill a straight line. What do angles on a straight line add up to?',
        'A straight line is 180°, so ? + ' + v + ' = 180.', 'Subtract: 180 − ' + v + '.'];
      steps = ['The ? angle and the ' + v + '° angle are <b>adjacent</b> and together make a straight line (a linear pair), so they add to 180°.',
        tex('? = 180 - ' + v + ' = ' + (180 - v)), 'The angle marked ? measures ' + deg(180 - v) + '.'];
      check = addBack(180, 180 - v);
      raw = [{ match: v, tag: 'formula', note: 'You matched it to the ' + v + '° angle as if they were vertical angles. The ? angle is next to the given one along a straight line, so the two add to 180° instead.' },
        { match: 90 - v, tag: 'formula', note: 'Looks like you subtracted from 90. These two angles fill a straight line, which is 180°, not a right angle.' },
        { match: 190 - v, tag: 'arithmetic', note: 'Check the subtraction 180 − ' + v + '. A quick way: ' + v + ' + ? should land exactly on 180.' }];
    } else if (kind === 'linear' || kind === 'suppword') {
      A.value = 180 - v;
      fig = angleFig('linear', v, v + '°', '?', { mirror: chance(rng, 0.5) });
      prompt = kind === 'linear'
        ? 'The two angles in the figure form a linear pair: together they make a straight line. One of them measures ' + deg(v) + '. Find the angle marked <b>?</b>, in degrees.'
        : 'An angle measures ' + deg(v) + '. What is the measure of its <b>supplement</b>? Answer in degrees.';
      hints = ['Two angles that make a straight line (supplementary angles) have a fixed total. What is it?',
        'Supplementary angles add to 180°, so ? + ' + v + ' = 180.', 'Subtract ' + v + ' from 180.'];
      steps = ['Supplementary angles (a linear pair) add to 180°: ' + tex('? + ' + v + ' = 180'), tex('? = 180 - ' + v + ' = ' + (180 - v)),
        'The missing angle measures ' + deg(180 - v) + '.'];
      check = addBack(180, 180 - v);
      raw = [{ match: 90 - v, tag: 'formula', note: 'You subtracted from 90, which is for complementary angles (a right angle). Supplementary angles make a straight line: 180°.' },
        { match: v, tag: 'misread', note: 'That is the angle you were given. The question asks for the other angle, the one that finishes the straight line.' },
        { match: 190 - v, tag: 'arithmetic', note: 'Check the subtraction 180 − ' + v + ': does your answer + ' + v + ' really make 180?' }];
    } else {
      A.value = 90 - v;
      fig = angleFig('right', v, v + '°', '?', { mirror: chance(rng, 0.5) });
      prompt = kind === 'right'
        ? 'The two angles in the figure fit together to make the right angle shown. One of them measures ' + deg(v) + '. Find the angle marked <b>?</b>, in degrees.'
        : 'An angle measures ' + deg(v) + '. What is the measure of its <b>complement</b>? Answer in degrees.';
      hints = ['Two angles that fit together into a right angle (complementary angles) have a fixed total. What is it?',
        'Complementary angles add to 90°, so ? + ' + v + ' = 90.', 'Subtract ' + v + ' from 90.'];
      steps = ['Complementary angles add to 90°: ' + tex('? + ' + v + ' = 90'), tex('? = 90 - ' + v + ' = ' + (90 - v)),
        'The missing angle measures ' + deg(90 - v) + '.'];
      check = addBack(90, 90 - v);
      raw = [{ match: 180 - v, tag: 'formula', note: 'You subtracted from 180, which is for a straight line. The little square in the corner says these two angles fill a right angle: 90°.' },
        { match: v, tag: 'misread', note: 'That is the angle you were given. The question asks for the other piece of the right angle.' },
        { match: 100 - v, tag: 'arithmetic', note: 'Check the subtraction 90 − ' + v + ': does your answer + ' + v + ' land on 90?' }];
    }
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function anglesD2(rng) {
    var rel = pick(rng, ['vertical', 'linear', 'linear', 'right']);
    var L = pick(rng, ['x', 'n', 't', 'm', 'y', 'k']);
    var a, x, b, angle, guard = 0;
    do {
      a = ri(rng, 2, 6); x = ri(rng, 4, 25); b = ri(rng, -20, 30); if (b === 0) b = 5;
      angle = a * x + b;
    } while (guard++ < 80 && !(rel === 'right' ? (angle >= 15 && angle <= 75) : (angle >= 20 && angle <= 160 && angle !== 90)));
    if (guard >= 80) { a = 3; x = 10; b = 10; angle = 40; }
    var total = rel === 'vertical' ? 0 : (rel === 'right' ? 90 : 180);
    var given = rel === 'vertical' ? angle : total - angle;
    var askX = rel === 'vertical' ? true : chance(rng, 0.5);
    var expr = U.linear(a, b, L), exprT = tex('(' + expr + ')^\\circ'), lab = '(' + expr + ')°';
    var fig = rel === 'vertical' ? angleFig('vertical', angle, lab, given + '°', { tilt: ri(rng, 3, 28) })
      : angleFig(rel, angle, lab, given + '°', { mirror: chance(rng, 0.5) });
    var A = askX ? { type: 'numeric', value: x, label: L + ' =' } : { type: 'numeric', value: angle, unit: '°' };
    var relWord = rel === 'vertical' ? 'vertical angles' : (rel === 'right' ? 'complementary' : 'a linear pair');
    var prompt, hints, steps, check, raw;
    var ask = askX ? 'Solve for ' + tex(L) + '.' : 'Find the measure of the ' + exprT + ' angle, in degrees.';
    if (rel === 'vertical') {
      prompt = 'Two lines cross. The angle labeled ' + exprT + ' is vertical to the ' + deg(given) + ' angle. ' + ask;
      hints = ['Vertical angles are congruent. Set the expression equal to the angle across from it.',
        tex(expr + ' = ' + given) + ' — now undo the ' + (b < 0 ? 'subtraction' : 'addition') + ' first.',
        tex(U.coef(a, L) + ' = ' + (given - b)) + ', so divide both sides by ' + a + '.'];
      steps = ['Vertical angles are equal: ' + tex(expr + ' = ' + given),
        (b < 0 ? 'Add ' + (-b) : 'Subtract ' + b) + ' on both sides: ' + tex(U.coef(a, L) + ' = ' + (given - b)),
        'Divide by ' + a + ': ' + tex(L + ' = ' + x)];
      check = 'Substitute back: does ' + a + '(' + x + ') ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + ' equal ' + given + '?';
      raw = [{ match: (given + b) / a, tag: 'sign', note: 'When the ' + fmt(b) + ' crossed the equals sign it kept its sign. Moving a term flips it: ' + U.coef(a, L) + ' = ' + given + ' ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + '.' },
        { match: (180 - given - b) / a, tag: 'formula', note: 'You set the two angles to add to 180. These angles are across the X from each other (vertical), so they are equal instead.' },
        { match: given, tag: 'misread', note: 'That is the angle measure. The question asks for the value of ' + L + ' that makes the expression equal to it.' }];
    } else {
      var T = total, fact = rel === 'right' ? 'Complementary angles add to 90°' : 'A linear pair adds to 180°';
      var wrongT = rel === 'right' ? 180 : 90;
      prompt = rel === 'right'
        ? 'The angles ' + exprT + ' and ' + deg(given) + ' are complementary: together they make the right angle in the figure. ' + ask
        : 'The angles ' + exprT + ' and ' + deg(given) + ' form a linear pair (a straight line). ' + ask;
      var c2 = b + given;
      hints = [fact.replace(' add to', ' add to') + '. Write an equation: expression + ' + given + ' = ' + T + '.',
        tex(expr + ' + ' + given + ' = ' + T) + ' → combine the plain numbers: ' + tex(U.linear(a, c2, L) + ' = ' + T),
        tex(U.coef(a, L) + ' = ' + (T - c2)) + ', so ' + tex(L + ' = ' + x) + (askX ? '.' : '. Now put that back into ' + tex(expr) + '.')];
      steps = [fact + ': ' + tex(expr + ' + ' + given + ' = ' + T),
        'Combine the numbers: ' + tex(U.linear(a, c2, L) + ' = ' + T),
        (c2 < 0 ? 'Add ' + (-c2) : 'Subtract ' + c2) + ' on both sides: ' + tex(U.coef(a, L) + ' = ' + (T - c2)),
        'Divide by ' + a + ': ' + tex(L + ' = ' + x)];
      if (!askX) steps.push('Substitute: ' + tex(a + '(' + x + ') ' + (b < 0 ? '- ' + (-b) : '+ ' + b) + ' = ' + angle) + ', so the angle measures ' + deg(angle) + '.');
      else steps.push('So ' + tex(L + ' = ' + x) + ' (and the angle is ' + angle + '°, which checks: ' + angle + ' + ' + given + ' = ' + T + ').');
      check = askX ? 'Plug ' + L + ' = ' + x + ' back in: does ' + a + '(' + x + ') ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + ' + ' + given + ' make ' + T + '?'
        : 'Do the two angles add to ' + T + '? ' + angle + ' + ' + given + ' = ' + T + '?';
      var xWrongT = (wrongT - given - b) / a, xSign = (T - given + b) / a, xVert = (given - b) / a;
      raw = askX
        ? [{ match: xWrongT, tag: 'formula', note: 'You used ' + wrongT + ' as the total. ' + fact + ', so the equation is ' + expr + ' + ' + given + ' = ' + T + '.' },
          { match: xSign, tag: 'sign', note: 'When you moved the ' + fmt(c2) + ' across the equals sign it should have flipped sign: ' + U.coef(a, L) + ' = ' + T + ' ' + (c2 < 0 ? '+ ' + (-c2) : '− ' + c2) + '.' },
          { match: xVert, tag: 'formula', note: 'You set the expression equal to ' + given + ', as if the angles were vertical. These two angles are side by side and add to ' + T + '.' },
          { match: angle, tag: 'misread', note: 'That is the angle measure. The question asks for ' + L + ' itself, the number that makes the expression work.' }]
        : [{ match: x, tag: 'misread', note: 'You solved for ' + L + ' = ' + x + ', which is the first half. The question asks for the angle: put ' + x + ' back into ' + expr + '.' },
          { match: a * xWrongT + b, tag: 'formula', note: 'You used ' + wrongT + ' as the total. ' + fact + '.' },
          { match: given, tag: 'formula', note: 'You set the expression equal to ' + given + ', as if the angles were vertical. These two are side by side and add to ' + T + '.' },
          { match: a * xSign + b, tag: 'sign', note: 'When the ' + fmt(c2) + ' moved across the equals sign it should have flipped sign. Re-solve with ' + U.coef(a, L) + ' = ' + T + ' ' + (c2 < 0 ? '+ ' + (-c2) : '− ' + c2) + '.' }];
    }
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function anglesD3(rng) {
    var rel = pick(rng, ['linear', 'linear', 'linear', 'right', 'vertical']);
    var L = pick(rng, ['x', 'n', 't', 'm', 'y', 'k']);
    var a, c, b, e, x, ang1, ang2, guard = 0, T = rel === 'right' ? 90 : 180;
    if (rel === 'vertical') {
      do {
        a = ri(rng, 2, 7); c = ri(rng, 1, 6); x = ri(rng, 3, 20); b = ri(rng, -15, 25);
        e = (a - c) * x + b; ang1 = a * x + b; ang2 = c * x + e;
      } while (guard++ < 100 && !(a !== c && b !== 0 && e !== 0 && b !== e && ang1 >= 20 && ang1 <= 160 && ang1 !== 90));
      if (guard >= 100) { a = 4; c = 2; x = 10; b = 5; e = 25; ang1 = 45; ang2 = 45; }
    } else {
      do {
        a = ri(rng, 1, 6); c = ri(rng, 1, 6); x = ri(rng, 3, rel === 'right' ? 12 : 20); b = ri(rng, -15, 30);
        e = T - (a + c) * x - b; ang1 = a * x + b; ang2 = c * x + e;
      } while (guard++ < 200 && !(b !== 0 && e !== 0 && Math.abs(e) <= 50 && ang1 >= 10 && ang2 >= 10 && ang1 !== ang2));
      if (guard >= 200) { a = 2; c = 3; x = 20; b = 10; e = 70; ang1 = 50; ang2 = 130; T = 180; rel = 'linear'; }
    }
    var ex1 = U.linear(a, b, L), ex2 = U.linear(c, e, L);
    var fig = rel === 'vertical' ? angleFig('vertical', ang1, '(' + ex1 + ')°', '(' + ex2 + ')°', { tilt: ri(rng, 3, 28) })
      : angleFig(rel, ang1, '(' + ex1 + ')°', '(' + ex2 + ')°', { mirror: chance(rng, 0.5) });
    var A = { type: 'numeric', value: 0, unit: '°' }, prompt, hints, steps, check, raw;
    if (rel === 'vertical') {
      A.value = ang1;
      prompt = 'The angles ' + tex('(' + ex1 + ')^\\circ') + ' and ' + tex('(' + ex2 + ')^\\circ') + ' are vertical angles. What is the measure of each angle, in degrees?';
      var d1 = a - c, rhs = e - b;
      hints = ['Vertical angles are equal, so set the two expressions equal to each other.',
        tex(ex1 + ' = ' + ex2) + ' — collect the ' + L + ' terms on one side and the numbers on the other.',
        tex(U.coef(d1, L) + ' = ' + rhs) + ' gives ' + tex(L + ' = ' + x) + '. Now substitute into either expression.'];
      steps = ['Vertical angles are congruent: ' + tex(ex1 + ' = ' + ex2),
        'Subtract ' + U.coef(c, L) + ' from both sides: ' + tex(U.linear(d1, b, L) + ' = ' + fmt(e)),
        (b < 0 ? 'Add ' + (-b) : 'Subtract ' + b) + ': ' + tex(U.coef(d1, L) + ' = ' + rhs) + ', so ' + tex(L + ' = ' + x),
        'Substitute: ' + tex(a + '(' + x + ') ' + (b < 0 ? '- ' + (-b) : '+ ' + b) + ' = ' + ang1) + '. Each angle measures ' + deg(ang1) + '.'];
      check = 'Both expressions must give the same number: does ' + c + '(' + x + ') ' + (e < 0 ? '− ' + (-e) : '+ ' + e) + ' also equal ' + ang1 + '?';
      var xs = (e + b) / d1, xsup = (180 - b - e) / (a + c);
      raw = [{ match: x, tag: 'misread', note: 'That is ' + L + ', not the angle. Put ' + x + ' back into ' + ex1 + ' to get the measure.' },
        { match: a * xs + b, tag: 'sign', note: 'A sign slipped when the numbers crossed the equals sign. From ' + ex1 + ' = ' + ex2 + ', moving ' + fmt(b) + ' over gives ' + U.coef(d1, L) + ' = ' + fmt(e) + ' ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + '.' },
        { match: a * xsup + b, tag: 'formula', note: 'You added the two expressions to 180. These angles are across the X from each other, so they are equal, not supplementary.' }];
    } else {
      var larger = Math.max(ang1, ang2), smaller = Math.min(ang1, ang2);
      var askLarger = chance(rng, 0.5);
      A.value = askLarger ? larger : smaller;
      var ansIsFirst = (A.value === ang1), pa = ansIsFirst ? a : c, pb = ansIsFirst ? b : e;
      var fact = rel === 'right' ? 'complementary (together they make the right angle shown)' : 'supplementary (together they make a straight line)';
      var fact2 = rel === 'right' ? 'Complementary angles add to 90°' : 'Supplementary angles add to 180°';
      prompt = 'The two angles in the figure, ' + tex('(' + ex1 + ')^\\circ') + ' and ' + tex('(' + ex2 + ')^\\circ') + ', are ' + fact + '. Find the measure of the <b>' + (askLarger ? 'larger' : 'smaller') + '</b> angle, in degrees.';
      var sumC = a + c, sumK = b + e;
      hints = [fact2 + '. Add the two expressions and set the sum equal to that total.',
        tex(U.linear(sumC, sumK, L) + ' = ' + T) + ' after combining like terms. Solve for ' + L + '.',
        tex(L + ' = ' + x) + '. Substitute into both expressions and pick the ' + (askLarger ? 'larger' : 'smaller') + ' result.'];
      steps = [fact2 + ': ' + tex('(' + ex1 + ') + (' + ex2 + ') = ' + T),
        'Combine like terms: ' + tex(U.linear(sumC, sumK, L) + ' = ' + T),
        (sumK < 0 ? 'Add ' + (-sumK) : 'Subtract ' + sumK) + ', then divide by ' + sumC + ': ' + tex(U.coef(sumC, L) + ' = ' + (T - sumK)) + ', ' + tex(L + ' = ' + x),
        'Substitute: ' + tex(ex1.replace(L, '(' + x + ')') + ' = ' + ang1) + ' and ' + tex(ex2.replace(L, '(' + x + ')') + ' = ' + ang2),
        'The ' + (askLarger ? 'larger' : 'smaller') + ' angle measures ' + deg(A.value) + '.'];
      check = 'Do your two angles add to ' + T + '? ' + ang1 + ' + ' + ang2 + ' = ' + T + '? And is the one you reported the ' + (askLarger ? 'larger' : 'smaller') + '?';
      var wrongT = rel === 'right' ? 180 : 90;
      var xw = (wrongT - sumK) / sumC, xsg = (T + sumK) / sumC;
      raw = [{ match: x, tag: 'misread', note: 'That is ' + L + ', the first half of the job. Put ' + x + ' back into the expressions to find the angle measures.' },
        { match: askLarger ? smaller : larger, tag: 'misread', note: 'That is the ' + (askLarger ? 'smaller' : 'larger') + ' of the two angles. The question asks for the ' + (askLarger ? 'larger' : 'smaller') + ' one.' },
        { match: pa * xw + pb, tag: 'formula', note: 'You used ' + wrongT + ' as the total. ' + fact2 + '.' },
        { match: pa * xsg + pb, tag: 'sign', note: 'When the ' + fmt(sumK) + ' moved across the equals sign it should have changed sign: ' + U.coef(sumC, L) + ' = ' + T + ' ' + (sumK < 0 ? '+ ' + (-sumK) : '− ' + sumK) + '.' }];
    }
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  LOFT.registerSkill({
    id: 'geo.angles', unit: 7, name: 'Angle pairs', sol: '8.MG.3',
    blurb: '(3x + 10)° and 70° are vertical angles — find x',
    tags: ['formula', 'misread', 'sign', 'arithmetic'],
    gen: function (d, rng) { return d === 1 ? anglesD1(rng) : d === 2 ? anglesD2(rng) : anglesD3(rng); }
  });

  /* ======================================================================
     geo.pythag — Pythagorean theorem and its converse
     ====================================================================== */
  // right triangle; a = horizontal leg, b = vertical leg (relative lengths), orient 0..3
  function triFig(a, b, labA, labB, labC, orient, note) {
    var ratio = a / b, clamped = false;
    if (ratio > 2.4) { ratio = 2.4; clamped = true; } if (ratio < 0.42) { ratio = 0.42; clamped = true; }
    var W = 150, H = 110, px = W, py = W / ratio; if (py > H) { py = H; px = H * ratio; }
    var x0 = (260 - px) / 2, y0 = (176 - py) / 2;
    var right = orient === 1 || orient === 3, top = orient === 2 || orient === 3;
    var cx = right ? x0 + px : x0, cy = top ? y0 : y0 + py;
    var hx = right ? x0 : x0 + px, hy = cy, vx = cx, vy = top ? y0 + py : y0;
    var s = svgOpen('right triangle');
    s += poly([[cx, cy], [hx, hy], [vx, vy]]);
    s += rightMark(cx, cy, right ? -1 : 1, 0, 0, top ? 1 : -1);
    s += txt((cx + hx) / 2, top ? cy - 7 : cy + 15, labA, { bold: true });
    s += txt(right ? cx + 6 : cx - 6, (cy + vy) / 2 + 4, labB, { anchor: right ? 'start' : 'end', bold: true });
    var mx = (hx + vx) / 2, my = (hy + vy) / 2, dx = mx - cx, dy = my - cy, Lm = Math.sqrt(dx * dx + dy * dy);
    s += txt(mx + dx / Lm * 14, my + dy / Lm * 14 + 4, labC, { anchor: dx > 0 ? 'start' : 'end', bold: true });
    if (clamped || note) s += txt(130, 174, note || 'not drawn to scale', { size: 8 });
    return s + '</svg>';
  }
  // generic triangle with sides a, b, c (c on the bottom); labels given per side
  function scaleneFig(a, b, c, unit) {
    var k = 190 / c, cosA = (b * b + c * c - a * a) / (2 * b * c);
    cosA = Math.max(-0.95, Math.min(0.95, cosA));
    var sinA = Math.sqrt(1 - cosA * cosA);
    var hpx = b * k * sinA; if (hpx > 112) { k *= 112 / hpx; }
    var cw = c * k, x0 = (260 - cw) / 2, yb = 150;
    var Px = x0 + b * k * cosA, Py = yb - b * k * sinA;
    var s = svgOpen('triangle');
    s += poly([[x0, yb], [x0 + cw, yb], [Px, Py]]);
    s += txt(x0 + cw / 2, yb + 15, fmt(c) + ' ' + unit, { bold: true });
    s += txt((x0 + Px) / 2 - 8, (yb + Py) / 2, fmt(b) + ' ' + unit, { anchor: 'end', bold: true });
    s += txt((x0 + cw + Px) / 2 + 8, (yb + Py) / 2, fmt(a) + ' ' + unit, { anchor: 'start', bold: true });
    return s + '</svg>';
  }

  var CLASSIC = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  var MORE_TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [6, 8, 10], [9, 12, 15], [12, 16, 20], [10, 24, 26], [15, 20, 25], [12, 35, 37]];
  function scaledTriple(rng, d) {
    var t = pick(rng, CLASSIC), kmax = t[2] <= 5 ? 8 : (t[2] <= 13 ? 3 : 2);
    var k = ri(rng, 1, kmax);
    if (d === 2 && t[2] <= 5 && k === 1) k = ri(rng, 2, 8);
    return [t[0] * k, t[1] * k, t[2] * k];
  }
  var PY_UNITS = ['cm', 'in', 'ft', 'm', 'mm', 'yd'];

  function pythHyp(rng, legs, unit, ctx) {
    var a = legs[0], b = legs[1], c = legs[2];
    var swap = chance(rng, 0.5); var h = swap ? b : a, v = swap ? a : b;
    var A = { type: 'numeric', value: c, unit: unit };
    var fig = triFig(h, v, h + ' ' + unit, v + ' ' + unit, '?', ri(rng, 0, 3));
    var prompt = pick(rng, ['A right triangle has legs of ' + a + ' ' + unit + ' and ' + b + ' ' + unit + '. How long is the hypotenuse? Answer in ' + lenPhrase(unit) + '.',
      'The two legs of the right triangle measure ' + a + ' ' + unit + ' and ' + b + ' ' + unit + '. Find the length of the side marked <b>?</b>, in ' + lenPhrase(unit) + '.',
      'In the right triangle shown, the legs are ' + a + ' ' + unit + ' and ' + b + ' ' + unit + '. What is the length of the hypotenuse (the side across from the right angle)? Answer in ' + lenPhrase(unit) + '.']);
    var hints = ['The side across from the right angle is the hypotenuse. Which formula connects the two legs to it?',
      tex('a^2 + b^2 = c^2') + ': square each leg and add. ' + tex(a + '^2 + ' + b + '^2 = ' + sqr(a) + ' + ' + sqr(b)),
      tex('c^2 = ' + (sqr(a) + sqr(b))) + '. Take the square root to find ' + tex('c') + '.'];
    var steps = ['The unknown side is across from the right angle, so it is the hypotenuse ' + tex('c') + '. Use ' + tex('a^2 + b^2 = c^2') + '.',
      tex(a + '^2 + ' + b + '^2 = c^2') + ' → ' + tex(sqr(a) + ' + ' + sqr(b) + ' = c^2') + ' → ' + tex('c^2 = ' + (sqr(a) + sqr(b))),
      tex('c = \\sqrt{' + (sqr(a) + sqr(b)) + '} = ' + c) + '. The hypotenuse is ' + c + ' ' + unit + '.'];
    var check = 'The hypotenuse must be the longest side: is ' + c + ' bigger than both ' + a + ' and ' + b + '? And does ' + sqr(a) + ' + ' + sqr(b) + ' = ' + sqr(c) + '?';
    var raw = [{ match: a + b, tag: 'formula', note: 'You added the two legs. The Pythagorean theorem adds their <b>squares</b>: ' + a + '² + ' + b + '², and then you take a square root.' },
      { match: sqr(a) + sqr(b), tag: 'formula', note: 'That is c², the sum of the squares. One more step: take the square root to get c itself.' },
      { match: Math.sqrt(Math.abs(sqr(b) - sqr(a))), tag: 'formula', note: 'You subtracted the squares. Subtracting is for finding a leg; for the hypotenuse the squares are added.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function pythLeg(rng, tri, unit) {
    var known = pick(rng, [tri[0], tri[1]]), c = tri[2], miss = known === tri[0] ? tri[1] : tri[0];
    var A = { type: 'numeric', value: miss, unit: unit };
    var swap = chance(rng, 0.5);
    var fig = swap ? triFig(miss, known, '?', known + ' ' + unit, c + ' ' + unit, ri(rng, 0, 3)) : triFig(known, miss, known + ' ' + unit, '?', c + ' ' + unit, ri(rng, 0, 3));
    var prompt = pick(rng, ['The hypotenuse of a right triangle is ' + c + ' ' + unit + ' and one leg is ' + known + ' ' + unit + '. Find the other leg, in ' + lenPhrase(unit) + '.',
      'In the right triangle shown, the longest side is ' + c + ' ' + unit + ' and one leg is ' + known + ' ' + unit + '. How long is the side marked <b>?</b>, in ' + unit + '?',
      'A right triangle has a hypotenuse of ' + c + ' ' + unit + '. One of its legs is ' + known + ' ' + unit + '. What is the length of the missing leg? Answer in ' + lenPhrase(unit) + '.']);
    var hints = ['This time the hypotenuse is known and a leg is missing. In ' + tex('a^2 + b^2 = c^2') + ', which letter is the ' + c + '?',
      tex(known + '^2 + b^2 = ' + c + '^2') + ' → ' + tex(sqr(known) + ' + b^2 = ' + sqr(c)) + '. Get ' + tex('b^2') + ' alone.',
      tex('b^2 = ' + sqr(c) + ' - ' + sqr(known) + ' = ' + (sqr(c) - sqr(known))) + '. Take the square root.'];
    var steps = ['The ' + c + ' is across from the right angle, so it is ' + tex('c') + '. The missing side is a leg.',
      tex(known + '^2 + b^2 = ' + c + '^2') + ' → ' + tex(sqr(known) + ' + b^2 = ' + sqr(c)),
      'Subtract ' + sqr(known) + ' from both sides: ' + tex('b^2 = ' + (sqr(c) - sqr(known))),
      tex('b = \\sqrt{' + (sqr(c) - sqr(known)) + '} = ' + miss) + '. The missing leg is ' + miss + ' ' + unit + '.'];
    var check = 'A leg must be shorter than the hypotenuse: is ' + miss + ' < ' + c + '? Does ' + sqr(known) + ' + ' + sqr(miss) + ' = ' + sqr(c) + '?';
    var raw = [{ match: U.round(Math.sqrt(sqr(c) + sqr(known)), 1), tag: 'formula', note: 'You added the squares, which finds a hypotenuse. Here the hypotenuse (' + c + ') is already known, so subtract: ' + c + '² − ' + known + '².' },
      { match: sqr(c) - sqr(known), tag: 'formula', note: 'That is b², not b. Take the square root of ' + (sqr(c) - sqr(known)) + ' to finish.' },
      { match: c - known, tag: 'formula', note: 'You subtracted the side lengths. The theorem works with squares: ' + c + '² − ' + known + '², then a square root.' },
      { match: c + known, tag: 'formula', note: 'You added the two given sides. A leg comes from ' + c + '² − ' + known + '² and then a square root.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function isSquare(n) { var r = Math.round(Math.sqrt(n)); return Math.abs(r * r - n) < 1e-9; }
  function roundTraps(exact, answer, label) {
    var out = [];
    var whole = Math.round(exact), down = Math.floor(exact * 10) / 10, up = Math.ceil(exact * 10) / 10;
    out.push({ match: whole, tag: 'arithmetic', note: 'You rounded to a whole number. The question asks for the nearest tenth, so keep one decimal place: ' + fmt(answer) + '.' });
    var off = Math.abs(down - answer) > 0.001 ? down : up;
    out.push({ match: off, tag: 'arithmetic', note: 'Close: the exact value is about ' + fmt(U.round(exact, 3)) + '. Look at the hundredths digit to decide which way the tenths round.' });
    return out;
  }

  function pythReal(rng) {
    var ctx = pick(rng, ['ladder', 'ladder', 'tv', 'park', 'parkSave', 'phone', 'ramp']);
    var a, b, c, unit, prompt, fig, A, hints, steps, check, raw, guard = 0;
    if (ctx === 'ladder' || ctx === 'ramp') {
      do { c = pick(rng, [10, 12, 14, 15, 16, 18, 20, 24]); a = ri(rng, 3, Math.min(9, c - 2)); } while (guard++ < 40 && isSquare(c * c - a * a));
      unit = 'ft'; var exact = Math.sqrt(c * c - a * a), ans = U.round(exact, 1);
      A = { type: 'numeric', value: ans, tolerance: 0.05, unit: unit };
      var name = U.name(rng);
      if (ctx === 'ladder') {
        fig = triFig(a, exact, a + ' ft', '?', c + ' ft', pick(rng, [0, 1]), 'ladder against a wall');
        prompt = name + ' leans a ' + c + '-foot ladder against a wall. The bottom of the ladder is ' + a + ' ft from the base of the wall. How high up the wall does the ladder reach? Round to the nearest tenth of a foot.';
        steps = ['The ladder is the hypotenuse (' + c + '), the ground distance ' + a + ' is a leg, and the height is the other leg.'];
      } else {
        fig = triFig(exact, a, '?', a + ' ft', c + ' ft', pick(rng, [0, 1]), 'ramp');
        prompt = 'A skate ramp is ' + c + ' ft long along its slanted surface and rises ' + a + ' ft at the high end. How far along the ground does the ramp stretch? Round to the nearest tenth of a foot.';
        steps = ['The slanted surface is the hypotenuse (' + c + '), the rise ' + a + ' is a leg, and the ground distance is the other leg.'];
      }
      steps.push(tex(a + '^2 + b^2 = ' + c + '^2') + ' → ' + tex(sqr(a) + ' + b^2 = ' + sqr(c)) + ' → ' + tex('b^2 = ' + (sqr(c) - sqr(a))));
      steps.push(tex('b = \\sqrt{' + (sqr(c) - sqr(a)) + '} \\approx ' + fmt(U.round(exact, 3))) + ', which rounds to ' + fmt(ans) + ' ft.');
      hints = ['Sketch it: the ' + (ctx === 'ladder' ? 'ladder' : 'ramp surface') + ' is the slanted side. Is the missing side the hypotenuse or a leg?',
        'The ' + c + ' is the hypotenuse, so subtract: ' + tex('b^2 = ' + c + '^2 - ' + a + '^2 = ' + (sqr(c) - sqr(a))),
        tex('b = \\sqrt{' + (sqr(c) - sqr(a)) + '}') + ' — it is between ' + Math.floor(exact) + ' and ' + Math.ceil(exact) + '. Round to one decimal.'];
      check = 'The answer must be shorter than the ' + c + '-ft hypotenuse. Is ' + fmt(ans) + ' < ' + c + '? Does ' + fmt(ans) + '² + ' + a + '² come close to ' + sqr(c) + '?';
      raw = [{ match: U.round(Math.sqrt(c * c + a * a), 1), tag: 'formula', note: 'You added the squares. The ' + c + ' is the longest side (the hypotenuse), so its square is the total: subtract ' + a + '² from ' + c + '².' },
        { match: sqr(c) - sqr(a), tag: 'formula', note: 'That is b². Take the square root to get the length.' },
        { match: c - a, tag: 'formula', note: 'You subtracted the lengths themselves. Subtract the squares (' + c + '² − ' + a + '²) and then take a square root.' }].concat(roundTraps(exact, ans));
    } else if (ctx === 'tv' || ctx === 'phone') {
      unit = 'in';
      if (ctx === 'tv') { do { a = ri(rng, 28, 60); b = ri(rng, 16, Math.round(a * 0.75)); } while (guard++ < 40 && isSquare(a * a + b * b)); }
      else { do { a = ri(rng, 25, 32) / 10; b = ri(rng, 52, 68) / 10; } while (guard++ < 40 && isSquare(U.round(a * a + b * b, 2))); }
      var ex2 = Math.sqrt(a * a + b * b), ans2 = U.round(ex2, 1), sumSq = U.round(a * a + b * b, 2);
      A = { type: 'numeric', value: ans2, tolerance: 0.05, unit: unit };
      fig = triFig(a, b, fmt(a) + ' in', fmt(b) + ' in', '?', pick(rng, [0, 1, 2, 3]), ctx === 'tv' ? 'TV screen diagonal' : 'phone screen diagonal');
      prompt = ctx === 'tv'
        ? 'A TV screen is ' + a + ' inches wide and ' + b + ' inches tall. Screens are sold by their diagonal length. What is the diagonal, to the nearest tenth of an inch?'
        : 'A phone screen measures ' + fmt(a) + ' in wide and ' + fmt(b) + ' in tall. What is the length of its diagonal, to the nearest tenth of an inch?';
      hints = ['The diagonal cuts the rectangle into two right triangles. Which side of those triangles is the diagonal?',
        'The diagonal is the hypotenuse: ' + tex(fmt(a) + '^2 + ' + fmt(b) + '^2 = c^2') + ' → ' + tex('c^2 = ' + fmt(sumSq)),
        tex('c = \\sqrt{' + fmt(sumSq) + '}') + ' — between ' + Math.floor(ex2) + ' and ' + Math.ceil(ex2) + '. Round to one decimal.'];
      steps = ['The width and height are the legs; the diagonal is the hypotenuse.',
        tex(fmt(a) + '^2 + ' + fmt(b) + '^2 = c^2') + ' → ' + tex(fmt(U.round(a * a, 2)) + ' + ' + fmt(U.round(b * b, 2)) + ' = c^2') + ' → ' + tex('c^2 = ' + fmt(sumSq)),
        tex('c = \\sqrt{' + fmt(sumSq) + '} \\approx ' + fmt(U.round(ex2, 3))) + ', so the diagonal is about ' + fmt(ans2) + ' in.'];
      check = 'The diagonal must be longer than both ' + fmt(a) + ' and ' + fmt(b) + ' but shorter than their sum ' + fmt(U.round(a + b, 2)) + '. Is ' + fmt(ans2) + ' in that range?';
      raw = [{ match: U.round(a + b, 1), tag: 'formula', note: 'You added the two sides. The diagonal comes from adding their squares and taking a square root.' },
        { match: sumSq, tag: 'formula', note: 'That is c², the sum of the squares. Take the square root to get the diagonal.' }].concat(roundTraps(ex2, ans2));
    } else {
      unit = 'm';
      do { a = ri(rng, 4, 12) * 10; b = ri(rng, 3, 9) * 10; } while (guard++ < 40 && (a === b || isSquare(a * a + b * b)));
      var ex3 = Math.sqrt(a * a + b * b), diag = U.round(ex3, 1);
      fig = triFig(a, b, a + ' m', b + ' m', '?', pick(rng, [0, 1, 2, 3]), 'diagonal path across the park');
      if (ctx === 'park') {
        A = { type: 'numeric', value: diag, tolerance: 0.05, unit: unit };
        prompt = 'A rectangular park is ' + a + ' m long and ' + b + ' m wide. ' + U.name(rng) + ' cuts straight across the park from one corner to the opposite corner. How long is that diagonal path, to the nearest tenth of a meter?';
        hints = ['The diagonal path and the two sides of the park form a right triangle. Which side is the path?',
          'The path is the hypotenuse: ' + tex(a + '^2 + ' + b + '^2 = c^2') + ' → ' + tex('c^2 = ' + (a * a + b * b)),
          tex('c = \\sqrt{' + (a * a + b * b) + '}') + ' — between ' + Math.floor(ex3) + ' and ' + Math.ceil(ex3) + '. Round to one decimal.'];
        steps = ['The two sides of the park are the legs; the diagonal is the hypotenuse.',
          tex(a + '^2 + ' + b + '^2 = c^2') + ' → ' + tex('c^2 = ' + (a * a + b * b)),
          tex('c = \\sqrt{' + (a * a + b * b) + '} \\approx ' + fmt(U.round(ex3, 3))) + ', so the path is about ' + fmt(diag) + ' m.'];
        check = 'The diagonal must be longer than ' + Math.max(a, b) + ' but shorter than ' + (a + b) + '. Is ' + fmt(diag) + ' in between?';
        raw = [{ match: a + b, tag: 'formula', note: 'You added the two sides, which is the walk <i>around</i> the corner. The diagonal uses squares: ' + a + '² + ' + b + '², then a square root.' },
          { match: a * a + b * b, tag: 'formula', note: 'That is c². Take the square root to get the distance.' }].concat(roundTraps(ex3, diag));
      } else {
        var save = U.round(a + b - ex3, 1);
        A = { type: 'numeric', value: save, tolerance: 0.05, unit: unit };
        prompt = 'A rectangular park is ' + a + ' m by ' + b + ' m. Walking along two sides from one corner to the opposite corner is ' + (a + b) + ' m. How many meters are <b>saved</b> by cutting straight across the diagonal instead? Round to the nearest tenth.';
        hints = ['First find the diagonal (it is the hypotenuse of a right triangle with legs ' + a + ' and ' + b + '). Then compare it to the walk around.',
          tex('c = \\sqrt{' + a + '^2 + ' + b + '^2} = \\sqrt{' + (a * a + b * b) + '} \\approx ' + fmt(diag)),
          'Saved = around − diagonal = ' + (a + b) + ' − ' + fmt(diag) + '.'];
        steps = ['Diagonal: ' + tex('c^2 = ' + a + '^2 + ' + b + '^2 = ' + (a * a + b * b)) + ', so ' + tex('c \\approx ' + fmt(U.round(ex3, 2))) + ' m.',
          'Walking around the corner is ' + a + ' + ' + b + ' = ' + (a + b) + ' m.',
          'Saved: ' + (a + b) + ' − ' + fmt(U.round(ex3, 2)) + ' ≈ ' + fmt(save) + ' m.'];
        check = 'The savings must be positive and smaller than the shorter side (' + Math.min(a, b) + ' m). Is ' + fmt(save) + ' in that range?';
        raw = [{ match: diag, tag: 'misread', note: 'That is the length of the diagonal. The question asks how much is <b>saved</b>: subtract the diagonal from the ' + (a + b) + ' m walk around.' },
          { match: a + b, tag: 'misread', note: 'That is the walk around the two sides. The question asks for the difference between that and the diagonal.' },
          { match: U.round(a + b - (a * a + b * b), 1) > 0 ? 0 : -1, tag: 'formula', note: '' },
          { match: Math.round(a + b - ex3), tag: 'arithmetic', note: 'You rounded to a whole number. Keep one decimal place, as the question asks.' }];
      }
    }
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function pythConverse(rng) {
    var t = pick(rng, MORE_TRIPLES), k = t[2] > 20 ? 1 : ri(rng, 1, 2);
    var a = t[0] * k, b = t[1] * k, c = t[2] * k, isRight = chance(rng, 0.5);
    if (!isRight) { var which = ri(rng, 0, 2), bump = pick(rng, [-2, -1, 1, 2]); if (which === 0) a += bump; else if (which === 1) b += bump; else c += bump; if (a <= 0 || b <= 0) a += 3; }
    var sides = [a, b, c].sort(function (p, q) { return p - q; }); a = sides[0]; b = sides[1]; c = sides[2];
    if (a + b <= c) c = a + b - 1;
    var unit = pick(rng, PY_UNITS), sum = a * a + b * b, cc = c * c, really = (sum === cc);
    var options = ['Yes, it is a right triangle', 'No, it is not a right triangle', 'Not enough information'];
    var A = { type: 'choice', options: options, correct: really ? 0 : 1, shuffle: false };
    var fig = scaleneFig(a, b, c, unit);
    var prompt = pick(rng, ['A triangle has sides of ' + a + ' ' + unit + ', ' + b + ' ' + unit + ', and ' + c + ' ' + unit + '. Is it a right triangle?',
      'Can a triangle with side lengths ' + a + ', ' + b + ', and ' + c + ' (all in ' + unit + ') be a right triangle?']);
    var hints = ['The converse of the Pythagorean theorem: a triangle is right exactly when the two shorter sides squared add to the longest side squared.',
      'Longest side is ' + c + '. Compare ' + tex(a + '^2 + ' + b + '^2') + ' with ' + tex(c + '^2') + '.',
      tex(a + '^2 + ' + b + '^2 = ' + sum) + ' and ' + tex(c + '^2 = ' + cc) + '. Are they equal?'];
    var steps = ['The longest side, ' + c + ', plays the role of ' + tex('c') + '.',
      tex(a + '^2 + ' + b + '^2 = ' + (a * a) + ' + ' + (b * b) + ' = ' + sum) + ' and ' + tex(c + '^2 = ' + cc),
      really ? 'They are equal, so by the converse of the Pythagorean theorem the triangle <b>is</b> a right triangle.'
        : sum + ' ≠ ' + cc + ', so the triangle is <b>not</b> a right triangle (close, but the converse needs an exact match).'];
    var check = 'Did you square the LONGEST side by itself and the two shorter sides together? Re-add ' + (a * a) + ' + ' + (b * b) + '.';
    var traps = really
      ? [{ match: 1, tag: 'arithmetic', note: 'Recheck the squares: ' + a + '² + ' + b + '² = ' + sum + ' and ' + c + '² = ' + cc + '. They match, so the triangle is right.' },
        { match: 2, tag: 'formula', note: 'Three side lengths are all you need. Test whether the two shorter sides squared add to the longest side squared.' }]
      : [{ match: 0, tag: 'formula', note: a + '² + ' + b + '² = ' + sum + ' but ' + c + '² = ' + cc + '. Close is not enough; the converse needs them to be exactly equal.' },
        { match: 2, tag: 'formula', note: 'Three side lengths are all you need. Test whether the two shorter sides squared add to the longest side squared.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: traps, hints: hints, steps: steps, check: check };
  }

  LOFT.registerSkill({
    id: 'geo.pythag', unit: 7, name: 'Pythagorean theorem', sol: '8.MG.4',
    blurb: 'Legs 6 and 8 — how long is the hypotenuse?',
    tags: ['formula', 'arithmetic', 'misread'],
    gen: function (d, rng) {
      var unit = pick(rng, PY_UNITS);
      if (d === 1) return pythHyp(rng, scaledTriple(rng, 1), unit);
      if (d === 2) return chance(rng, 0.8) ? pythLeg(rng, scaledTriple(rng, 2), unit) : pythHyp(rng, scaledTriple(rng, 2), unit);
      return chance(rng, 0.3) ? pythConverse(rng) : pythReal(rng);
    }
  });

  /* ======================================================================
     geo.transform — translations and reflections on the coordinate plane
     ====================================================================== */
  function pt(name, p) { return tex(name + '(' + fmt(p[0]) + ',\\ ' + fmt(p[1]) + ')'); }
  function moveWords(dx, dy) {
    var parts = [];
    if (dx) parts.push(Math.abs(dx) + ' unit' + (Math.abs(dx) === 1 ? '' : 's') + (dx > 0 ? ' right' : ' left'));
    if (dy) parts.push(Math.abs(dy) + ' unit' + (Math.abs(dy) === 1 ? '' : 's') + (dy > 0 ? ' up' : ' down'));
    return parts.join(' and ');
  }
  function ruleTex(dx, dy) {
    var sx = dx === 0 ? 'x' : U.linear(1, dx, 'x'), sy = dy === 0 ? 'y' : U.linear(1, dy, 'y');
    return tex('(x,\\ y) \\to (' + sx + ',\\ ' + sy + ')');
  }
  function describeShift(rng, dx, dy) {
    var form = pick(rng, ['words', 'words', 'rule', 'vector']);
    if (form === 'words') return 'translated ' + moveWords(dx, dy);
    if (form === 'rule') return 'translated by the rule ' + ruleTex(dx, dy);
    return 'translated by the vector ' + tex('\\langle ' + fmt(dx) + ',\\ ' + fmt(dy) + ' \\rangle') + ' (that is, ' + moveWords(dx, dy) + ')';
  }
  var PNAMES = ['P', 'Q', 'A', 'B', 'M', 'K'];

  function transD1(rng) {
    var x, y, dx, dy, guard = 0;
    do { x = ri(rng, -6, 6); y = ri(rng, -6, 6); dx = U.randIntNZ(rng, -5, 5); dy = U.randIntNZ(rng, -5, 5); }
    while (guard++ < 50 && (Math.abs(x + dx) > 7 || Math.abs(y + dy) > 7 || (x === 0 && y === 0)));
    var N = pick(rng, PNAMES), img = [x + dx, y + dy];
    var A = { type: 'point', value: img };
    var fig = U.svgGrid({ min: -8, max: 8, points: [{ x: x, y: y, label: N }] });
    var prompt = 'Point ' + pt(N, [x, y]) + ' is ' + describeShift(rng, dx, dy) + '. What are the coordinates of the image ' + tex(N + "'") + '? Write it as ' + tex('(x,\\ y)') + '.';
    var hints = ['A translation slides every point the same way. Left/right changes the x-coordinate; up/down changes the y-coordinate.',
      'x-coordinate: ' + fmt(x) + ' ' + (dx > 0 ? '+ ' + dx : '− ' + (-dx)) + ' = ' + fmt(x + dx) + '. Now do the same kind of thing for y.',
      'y-coordinate: ' + fmt(y) + ' ' + (dy > 0 ? '+ ' + dy : '− ' + (-dy)) + ' = ' + fmt(y + dy) + '. Put them together.'];
    var steps = ['Translation rule: ' + ruleTex(dx, dy) + ' (' + moveWords(dx, dy) + ').',
      'New x: ' + tex(fmt(x) + (dx > 0 ? ' + ' + dx : ' - ' + (-dx)) + ' = ' + fmt(x + dx)) + '. New y: ' + tex(fmt(y) + (dy > 0 ? ' + ' + dy : ' - ' + (-dy)) + ' = ' + fmt(y + dy)),
      pt(N + "'", img)];
    var check = 'Start at ' + N + ' on the grid and count ' + moveWords(dx, dy) + ' with your finger. Do you land on your answer?';
    var partial = chance(rng, 0.5) ? [x - dx, y + dy] : [x + dx, y - dy];
    var raw = [{ match: [x - dx, y - dy], tag: 'sign', note: 'Both moves went the opposite way. Right and up are positive changes; left and down are negative.' },
      { match: partial, tag: 'sign', note: 'One of the two moves went the opposite direction. Right/up add, left/down subtract.' },
      { match: [x + dy, y + dx], tag: 'misread', note: 'The horizontal move changes x (the first coordinate) and the vertical move changes y. They got swapped.' },
      { match: [dx, dy], tag: 'misread', note: 'That is the amount of the move, not where the point ends up. Add the move to the original coordinates.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: ptTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function transD2(rng) {
    var axis = pick(rng, ['x', 'y']);
    var x = U.randIntNZ(rng, -7, 7), y = U.randIntNZ(rng, -7, 7);
    var N = pick(rng, PNAMES), img = axis === 'x' ? [x, -y] : [-x, y];
    var A = { type: 'point', value: img };
    var useTri = chance(rng, 0.4), fig, prompt;
    if (useTri) {
      var p2, p3, g = 0;
      do { p2 = [ri(rng, -6, 6), ri(rng, -6, 6)]; p3 = [ri(rng, -6, 6), ri(rng, -6, 6)]; }
      while (g++ < 40 && ((p2[0] - x) * (p3[1] - y) - (p3[0] - x) * (p2[1] - y) === 0));
      var names = pick(rng, [['A', 'B', 'C'], ['D', 'E', 'F'], ['P', 'Q', 'R']]); N = names[0];
      fig = U.svgGrid({ min: -8, max: 8, polygons: [{ pts: [[x, y], p2, p3], labels: names }] });
      prompt = 'Triangle ' + names.join('') + ' is reflected over the ' + tex(axis) + '-axis. Vertex ' + pt(N, [x, y]) + ' is shown. What are the coordinates of its image ' + tex(N + "'") + '? Write it as ' + tex('(x,\\ y)') + '.';
    } else {
      fig = U.svgGrid({ min: -8, max: 8, points: [{ x: x, y: y, label: N }] });
      prompt = 'Point ' + pt(N, [x, y]) + ' is reflected ' + pick(rng, ['over', 'across']) + ' the ' + tex(axis) + '-axis. What are the coordinates of ' + tex(N + "'") + '? Write it as ' + tex('(x,\\ y)') + '.';
    }
    var keep = axis === 'x' ? 'x' : 'y', flip = axis === 'x' ? 'y' : 'x';
    var hints = ['A reflection is a mirror flip. The mirror here is the ' + axis + '-axis: the point lands the same distance on the other side of that line.',
      'Flipping over the ' + axis + '-axis keeps the ' + keep + '-coordinate and changes the sign of the ' + flip + '-coordinate.',
      'Keep ' + keep + ' = ' + fmt(axis === 'x' ? x : y) + ' and change ' + flip + ' = ' + fmt(axis === 'x' ? y : x) + ' to ' + fmt(axis === 'x' ? -y : -x) + '.'];
    var steps = ['Reflecting over the ' + axis + '-axis: ' + tex(axis === 'x' ? '(x,\\ y) \\to (x,\\ -y)' : '(x,\\ y) \\to (-x,\\ y)') + '. The ' + keep + '-coordinate stays; the ' + flip + '-coordinate flips sign.',
      pt(N, [x, y]) + ' → ' + pt(N + "'", img)];
    var check = 'The mirror line is the ' + axis + '-axis. Is your image the same distance from that axis as ' + N + ', on the opposite side? Did the ' + keep + '-coordinate stay the same?';
    var raw = [{ match: axis === 'x' ? [-x, y] : [x, -y], tag: 'misread', note: 'That is a reflection over the ' + flip + '-axis. Over the ' + axis + '-axis, the ' + keep + '-coordinate stays and the ' + flip + '-coordinate flips.' },
      { match: [-x, -y], tag: 'sign', note: 'Both signs flipped, which is a reflection through the origin (a half-turn). Over one axis only one coordinate changes sign.' },
      { match: [y, x], tag: 'misread', note: 'Swapping the coordinates is a reflection over the line y = x. Over the ' + axis + '-axis, keep the order and flip one sign.' },
      { match: [x, y], tag: 'misread', note: 'That is the original point. A reflection moves it to the other side of the ' + axis + '-axis.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: ptTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function transD3(rng) {
    var axis = pick(rng, ['x', 'y']), first = pick(rng, ['translate', 'reflect']);
    var pts, dx, dy, g = 0, names = pick(rng, [['A', 'B', 'C'], ['D', 'E', 'F'], ['P', 'Q', 'R'], ['J', 'K', 'L']]);
    var refl = function (p) { return axis === 'x' ? [p[0], -p[1]] : [-p[0], p[1]]; };
    var shift = function (p, sx, sy) { return [p[0] + sx, p[1] + sy]; };
    var inRange = function (p) { return Math.abs(p[0]) <= 8 && Math.abs(p[1]) <= 8; };
    var ok = false;
    do {
      pts = [[ri(rng, -5, 5), ri(rng, -5, 5)], [ri(rng, -5, 5), ri(rng, -5, 5)], [ri(rng, -5, 5), ri(rng, -5, 5)]];
      dx = U.randIntNZ(rng, -4, 4); dy = U.randIntNZ(rng, -4, 4);
      var area2 = (pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) - (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1]);
      ok = Math.abs(area2) >= 6 && pts.every(function (p) { return p[0] !== 0 && p[1] !== 0 && inRange(shift(p, dx, dy)) && inRange(refl(shift(p, dx, dy))) && inRange(shift(refl(p), dx, dy)); });
    } while (g++ < 80 && !ok);
    var vi = ri(rng, 0, 2), N = names[vi], P = pts[vi];
    var step1 = first === 'translate' ? shift(P, dx, dy) : refl(P);
    var img = first === 'translate' ? refl(step1) : shift(step1, dx, dy);
    var other = first === 'translate' ? shift(refl(P), dx, dy) : refl(shift(P, dx, dy));
    var A = { type: 'point', value: img };
    var fig = U.svgGrid({ min: -8, max: 8, polygons: [{ pts: pts, labels: names }] });
    var tWords = describeShift(rng, dx, dy), rWords = 'reflected over the ' + tex(axis) + '-axis';
    var prompt = 'Triangle ' + names.join('') + ' is ' + (first === 'translate' ? tWords + ', and then the image is ' + rWords : rWords + ', and then the image is ' + tWords) +
      '. What are the coordinates of ' + tex(N + "'") + ', the final image of ' + pt(N, P) + '? Write it as ' + tex('(x,\\ y)') + '.';
    var firstDesc = first === 'translate' ? 'translation (' + moveWords(dx, dy) + ')' : 'reflection over the ' + axis + '-axis';
    var secondDesc = first === 'translate' ? 'reflection over the ' + axis + '-axis' : 'translation (' + moveWords(dx, dy) + ')';
    var hints = ['Do the two moves one at a time, in the order the problem states. Write down the in-between point before the second move.',
      'After the ' + firstDesc + ': ' + pt(N, P) + ' → ' + tex('(' + fmt(step1[0]) + ',\\ ' + fmt(step1[1]) + ')') + '.',
      'Now apply the ' + secondDesc + ' to ' + tex('(' + fmt(step1[0]) + ',\\ ' + fmt(step1[1]) + ')') + ': ' + (first === 'translate' ? 'flip the sign of the ' + (axis === 'x' ? 'y' : 'x') + '-coordinate.' : 'add ' + fmt(dx) + ' to x and ' + fmt(dy) + ' to y.')];
    var steps = ['Step 1, ' + firstDesc + ': ' + pt(N, P) + ' → ' + tex('(' + fmt(step1[0]) + ',\\ ' + fmt(step1[1]) + ')'),
      'Step 2, ' + secondDesc + ': ' + tex('(' + fmt(step1[0]) + ',\\ ' + fmt(step1[1]) + ')') + ' → ' + tex('(' + fmt(img[0]) + ',\\ ' + fmt(img[1]) + ')'),
      pt(N + "'", img)];
    var check = 'Reread the order: which move came first? Your in-between point should be ' + N + ' after only that first move.';
    var raw = [{ match: other, tag: 'order-ops', note: 'The two moves were applied in the opposite order. The problem says ' + (first === 'translate' ? 'translate first, then reflect' : 'reflect first, then translate') + ', and with a translation involved the order changes the result.' },
      { match: first === 'translate' ? (axis === 'x' ? [-step1[0], step1[1]] : [step1[0], -step1[1]]) : shift(axis === 'x' ? [-P[0], P[1]] : [P[0], -P[1]], dx, dy), tag: 'misread', note: 'The reflection went over the ' + (axis === 'x' ? 'y' : 'x') + '-axis. Over the ' + axis + '-axis, the ' + axis + '-coordinate stays and the other one flips sign.' },
      { match: first === 'translate' ? refl(shift(P, -dx, -dy)) : shift(refl(P), -dx, -dy), tag: 'sign', note: 'The translation went the opposite direction. Right and up add; left and down subtract.' },
      { match: step1, tag: 'misread', note: 'That is the point after only the first move. The question asks for the final image after both.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: ptTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  LOFT.registerSkill({
    id: 'geo.transform', unit: 7, name: 'Translations & reflections', sol: '8.MG.5',
    blurb: 'Translate A(2, −3) left 4 and up 1, then reflect over the x-axis',
    tags: ['sign', 'misread', 'order-ops'],
    gen: function (d, rng) { return d === 1 ? transD1(rng) : d === 2 ? transD2(rng) : transD3(rng); }
  });

  /* ======================================================================
     meas.composite — area & perimeter of composite figures (π ≈ 3.14)
     ====================================================================== */
  var PI = 3.14;
  var AREA_UNITS = ['cm', 'in', 'ft', 'm', 'yd'];
  function lab(n, u) { return fmt(n) + ' ' + u; }

  // house: rectangle w×h with a triangle of height t on top; s = slant (may be null)
  function houseFig(w, h, t, s, u, showS) {
    var k = Math.min(180 / w, 112 / (h + t)), pw = w * k, ph = h * k, ptp = t * k;
    var x0 = (260 - pw) / 2, yb = 92 + (ph + ptp) / 2 + 4, yt = yb - ph, ya = yt - ptp;
    var g = svgOpen('house-shaped figure');
    g += poly([[x0, yb], [x0 + pw, yb], [x0 + pw, yt], [x0 + pw / 2, ya], [x0, yt]]);
    g += ln(x0, yt, x0 + pw, yt, { color: ACC, w: 1, dash: true });
    g += ln(x0 + pw / 2, ya, x0 + pw / 2, yt, { color: AXIS, w: 1, dash: true });
    g += txt(x0 + pw / 2, yb + 14, lab(w, u), { bold: true });
    g += txt(x0 - 6, (yb + yt) / 2 + 4, lab(h, u), { anchor: 'end', bold: true });
    g += txt(x0 + pw / 2 + 5, (ya + yt) / 2 + 4, lab(t, u), { anchor: 'start', bold: true, size: 10 });
    if (showS && s) g += txt((x0 + pw * 0.75) + 8, (ya + yt) / 2 - 4, lab(s, u), { anchor: 'start', bold: true, size: 10 });
    return g + '</svg>';
  }
  // rectangle w×h with a half circle (diameter w) on top
  function windowFig(w, h, u) {
    var r = w / 2, k = Math.min(170 / w, 118 / (h + r)), pw = w * k, ph = h * k, pr = r * k;
    var x0 = (260 - pw) / 2, yb = 92 + (ph + pr) / 2 + 4, yt = yb - ph;
    var g = svgOpen('rectangle with half-circle top');
    g += pathEl('M' + r1(x0) + ' ' + r1(yb) + ' L' + r1(x0 + pw) + ' ' + r1(yb) + ' L' + r1(x0 + pw) + ' ' + r1(yt) + ' A' + r1(pr) + ' ' + r1(pr) + ' 0 0 0 ' + r1(x0) + ' ' + r1(yt) + ' Z');
    g += ln(x0, yt, x0 + pw, yt, { color: ACC, w: 1, dash: true });
    g += txt(x0 + pw / 2, yb + 14, lab(w, u), { bold: true });
    g += txt(x0 - 6, (yb + yt) / 2 + 4, lab(h, u), { anchor: 'end', bold: true });
    return g + '</svg>';
  }
  // rectangle L×w with half circles on both ends (track)
  function trackFig(L, w, u) {
    var r = w / 2, k = Math.min(190 / (L + w), 100 / w), pl = L * k, pr = r * k;
    var x0 = (260 - pl) / 2, yt = 90 - pr, yb = 90 + pr;
    var g = svgOpen('track shape');
    g += pathEl('M' + r1(x0) + ' ' + r1(yt) + ' L' + r1(x0 + pl) + ' ' + r1(yt) + ' A' + r1(pr) + ' ' + r1(pr) + ' 0 0 1 ' + r1(x0 + pl) + ' ' + r1(yb) + ' L' + r1(x0) + ' ' + r1(yb) + ' A' + r1(pr) + ' ' + r1(pr) + ' 0 0 1 ' + r1(x0) + ' ' + r1(yt) + ' Z');
    g += ln(x0, yt, x0, yb, { color: ACC, w: 1, dash: true });
    g += ln(x0 + pl, yt, x0 + pl, yb, { color: ACC, w: 1, dash: true });
    g += txt(x0 + pl / 2, yt - 7, lab(L, u), { bold: true });
    g += txt(x0 + pl + 6, 94, lab(w, u), { anchor: 'start', bold: true, size: 10, bg: true });
    return g + '</svg>';
  }
  // L-shape: outer W×H with notch a (wide) × b (tall) removed from the top-right; labels: which sides carry numbers
  function lFig(W, H, a, b, labels, mirror, u) {
    var k = Math.min(170 / W, 118 / H), x0 = (260 - W * k) / 2, y0 = 92 - H * k / 2 + 4;
    var X = function (x) { return x0 + (mirror ? W - x : x) * k; }, Y = function (y) { return y0 + y * k; };
    var pts = [[0, 0], [W - a, 0], [W - a, b], [W, b], [W, H], [0, H]];
    var g = svgOpen('L-shaped figure');
    g += poly(pts.map(function (p) { return [X(p[0]), Y(p[1])]; }));
    var side = function (name, text) {
      if (name === 'bottom') return txt(X(W / 2), Y(H) + 14, text, { bold: true });
      if (name === 'left') return txt(X(0) + (mirror ? 6 : -6), Y(H / 2) + 4, text, { anchor: mirror ? 'start' : 'end', bold: true });
      if (name === 'top') return txt(X((W - a) / 2), Y(0) - 6, text, { bold: true });
      if (name === 'right') return txt(X(W) + (mirror ? -6 : 6), Y((b + H) / 2) + 4, text, { anchor: mirror ? 'end' : 'start', bold: true });
      if (name === 'innerV') return txt(X(W - a) + (mirror ? -5 : 5), Y(b / 2) + 4, text, { anchor: mirror ? 'end' : 'start', bold: true, size: 10, bg: true });
      return txt(X(W - a / 2), Y(b) + 13, text, { bold: true, size: 10, bg: true }); // innerH: just inside the shape, below the notch
    };
    var vals = { bottom: W, left: H, top: W - a, right: H - b, innerV: b, innerH: a };
    labels.forEach(function (n) { g += side(n, lab(vals[n], u)); });
    return g + '</svg>';
  }
  // rectangle W×H with a rectangular hole w×h
  function cutoutFig(W, H, w, h, u) {
    var k = Math.min(180 / W, 112 / H), pW = W * k, pH = H * k, pw = w * k, ph = h * k;
    var x0 = (260 - pW) / 2, y0 = 92 - pH / 2 + 2, ix = x0 + (pW - pw) / 2, iy = y0 + (pH - ph) / 2;
    var g = svgOpen('rectangle with rectangular cutout');
    g += '<path d="M' + r1(x0) + ' ' + r1(y0) + ' h' + r1(pW) + ' v' + r1(pH) + ' h' + r1(-pW) + ' Z M' + r1(ix) + ' ' + r1(iy) + ' h' + r1(pw) + ' v' + r1(ph) + ' h' + r1(-pw) + ' Z" fill="' + ACC + '" fill-opacity="0.15" fill-rule="evenodd" stroke="' + ACC + '" stroke-width="2"/>';
    g += txt(x0 + pW / 2, y0 + pH + 14, lab(W, u), { bold: true });
    g += txt(x0 - 6, y0 + pH / 2 + 4, lab(H, u), { anchor: 'end', bold: true });
    if (ph >= 40) {
      g += txt(ix + pw / 2, iy + ph / 2 - 3, lab(w, u), { bold: true, size: 10 });
      g += txt(ix + pw / 2, iy + ph / 2 + 10, 'by ' + lab(h, u), { size: 10 });
    } else g += txt(ix + pw / 2, iy + ph / 2 + 4, lab(w, u) + ' × ' + lab(h, u), { bold: true, size: 10, bg: true });
    return g + '</svg>';
  }

  var HOUSE_ROOFS = [[6, 4, 5], [12, 8, 10], [10, 12, 13], [16, 6, 10], [8, 3, 5], [18, 12, 15], [24, 5, 13], [30, 8, 17]]; // [w, t, s]

  function compHouse(rng, d, ask, ctx) {
    var roof = pick(rng, d === 1 ? HOUSE_ROOFS.slice(0, 5) : HOUSE_ROOFS), w = roof[0], t = roof[1], s = roof[2];
    var h = ri(rng, Math.max(2, Math.round(w / 4)), Math.max(4, w)), u = pick(rng, AREA_UNITS);
    var area = w * h + w * t / 2, per = w + 2 * h + 2 * s;
    var A = ask === 'area' ? { type: 'numeric', value: area, unit: sq(u) } : { type: 'numeric', value: per, unit: u };
    var fig = houseFig(w, h, t, s, u, ask === 'perimeter' || d >= 2);
    var where = ctx ? pick(rng, ['the front wall of a garden shed', 'a dollhouse front', 'the end wall of a tiny house']) : 'the figure';
    var prompt = ask === 'area'
      ? (ctx ? U.name(rng) + ' is painting ' + where + ', shaped like a rectangle with a triangle on top. ' : 'The figure is a rectangle with a triangle on top. ') +
        'The rectangle is ' + w + ' ' + u + ' wide and ' + h + ' ' + u + ' tall, and the triangle is ' + t + ' ' + u + ' tall. Find the ' + (ctx ? 'area to be painted' : 'total area') + ', in ' + sqPhrase(u) + '.'
      : (ctx ? 'Trim will run around the outside edge of ' + where + ', shaped like a rectangle with a triangle on top. ' : 'The figure is a rectangle with a triangle on top. ') +
        'The base is ' + w + ' ' + u + ', each vertical side is ' + h + ' ' + u + ', and each slanted roof edge is ' + s + ' ' + u + '. Find the perimeter in ' + lenPhrase(u) + '.';
    var hints = ask === 'area'
      ? ['Split the shape along the dashed line into a rectangle and a triangle, find each area, then add.',
        'Rectangle: ' + w + ' × ' + h + ' = ' + (w * h) + '. Triangle: ½ × base × height, and the base of the triangle is the same ' + w + '.',
        'Triangle: ½ × ' + w + ' × ' + t + ' = ' + fmt(w * t / 2) + '. Add it to ' + (w * h) + '.']
      : ['Perimeter is the distance around the OUTSIDE only. Trace the outline and list every edge you cross.',
        'Outside edges: bottom ' + w + ', two sides of ' + h + ', two roof edges of ' + s + '. The dashed line and the ' + t + ' height are inside, so they do not count.',
        w + ' + ' + h + ' + ' + h + ' + ' + s + ' + ' + s + ' = ?'];
    var steps = ask === 'area'
      ? ['Rectangle area: ' + tex(w + ' \\times ' + h + ' = ' + (w * h)), 'Triangle area: ' + tex('\\tfrac12 \\times ' + w + ' \\times ' + t + ' = ' + fmt(w * t / 2)),
        'Total: ' + tex((w * h) + ' + ' + fmt(w * t / 2) + ' = ' + fmt(area)) + ' ' + sq(u)]
      : ['The outside edges are: ' + w + ', ' + h + ', ' + h + ', ' + s + ', ' + s + ' (the dashed line and the roof height are not edges).',
        'Perimeter: ' + tex(w + ' + 2(' + h + ') + 2(' + s + ') = ' + per) + ' ' + u];
    var check = ask === 'area' ? 'The triangle part must be less than half of a ' + w + ' × ' + t + ' box (' + (w * t) + '). Did you use the ½?' : 'Count the edges you added: a house outline has exactly 5 sides.';
    var raw = ask === 'area'
      ? [{ match: w * h + w * t, tag: 'formula', note: 'The triangle got counted as a full ' + w + ' × ' + t + ' rectangle. A triangle is half of that box: ½ × ' + w + ' × ' + t + '.' },
        { match: per, tag: 'misread', note: 'That is the distance around the outside (perimeter). The question asks for area, the space inside.' },
        { match: w * h, tag: 'misread', note: 'That is only the rectangle. The triangle on top is part of the shape too.' },
        { match: w * h + w * s / 2, tag: 'formula', note: 'The slanted edge ' + s + ' is not the height of the triangle. The height is the straight-up distance ' + t + ' (the dashed line).' }]
      : [{ match: per + w, tag: 'misread', note: 'The dashed line between the rectangle and the triangle is inside the shape. Perimeter only counts the outside edges.' },
        { match: w + 2 * h + 2 * t, tag: 'formula', note: 'You used the roof height ' + t + ' as an edge. The edges you walk along are the slanted sides, ' + s + ' each.' },
        { match: area, tag: 'misread', note: 'That is the area (space inside). The question asks for the perimeter, the distance around.' },
        { match: w + 2 * h + s, tag: 'arithmetic', note: 'There are two slanted roof edges, one on each side. Count both.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function compWindow(rng, d, ask, ctx) {
    var w = pick(rng, d === 1 ? [4, 6, 8, 10] : [4, 6, 8, 10, 12, 14, 16, 20]), h = ri(rng, Math.max(3, w / 2), w + 6), u = pick(rng, AREA_UNITS), r = w / 2;
    var halfA = U.round(PI * r * r / 2, 2), arcL = U.round(PI * r, 2);
    var area = U.round(w * h + halfA, 2), per = U.round(w + 2 * h + arcL, 2);
    var A = ask === 'area' ? { type: 'numeric', value: area, tolerance: 0.1, unit: sq(u) } : { type: 'numeric', value: per, tolerance: 0.1, unit: u };
    var fig = windowFig(w, h, u);
    var thing = ctx ? pick(rng, ['a window', 'a doorway', 'a mirror', 'a garden gate']) : 'the figure';
    var prompt = (ctx ? 'An arched ' + thing.replace('a ', '') + ' is ' : 'The figure is ') + 'a rectangle with a half circle on top. The rectangle is ' + w + ' ' + u + ' wide and ' + h + ' ' + u + ' tall, and the half circle sits on the full width. ' +
      (ask === 'area' ? 'Find the total area in ' + sqPhrase(u) + '.' : (ctx ? 'Trim goes all the way around the outside edge. How much trim is needed, in ' + lenPhrase(u) + '?' : 'Find the perimeter in ' + lenPhrase(u) + '.')) + ' Use π ≈ 3.14.';
    var hints = ask === 'area'
      ? ['Split along the dashed line: a rectangle plus half of a circle. The width of the rectangle is the diameter of the circle.',
        'Rectangle: ' + w + ' × ' + h + ' = ' + (w * h) + '. For the half circle, the radius is half of ' + w + ', so r = ' + r + '.',
        'Half circle: ½ × 3.14 × ' + r + '² = ' + fmt(halfA) + '. Add to ' + (w * h) + '.']
      : ['Walk around the outside: bottom, two straight sides, and the curved top. The dashed line is inside, so skip it.',
        'Straight parts: ' + w + ' + ' + h + ' + ' + h + ' = ' + (w + 2 * h) + '. The curve is half a circumference with r = ' + r + '.',
        'Curve: ½ × 2 × 3.14 × ' + r + ' = ' + fmt(arcL) + '. Add to ' + (w + 2 * h) + '.'];
    var steps = ask === 'area'
      ? ['Rectangle: ' + tex(w + ' \\times ' + h + ' = ' + (w * h)), 'Radius: ' + tex(w + ' \\div 2 = ' + r) + '. Half circle: ' + tex('\\tfrac12 \\times 3.14 \\times ' + r + '^2 = ' + fmt(halfA)),
        'Total: ' + tex((w * h) + ' + ' + fmt(halfA) + ' = ' + fmt(area)) + ' ' + sq(u)]
      : ['Straight edges: ' + tex(w + ' + ' + h + ' + ' + h + ' = ' + (w + 2 * h)), 'Radius ' + tex(r) + '. Half circumference: ' + tex('\\tfrac12 \\times 2 \\times 3.14 \\times ' + r + ' = ' + fmt(arcL)),
        'Perimeter: ' + tex((w + 2 * h) + ' + ' + fmt(arcL) + ' = ' + fmt(per)) + ' ' + u];
    var check = ask === 'area' ? 'The half circle must be smaller than the ' + w + ' × ' + r + ' box it sits in (' + (w * r) + '). Is your curved part less than that?'
      : 'The curved top must be longer than the straight width ' + w + ' but shorter than ' + (2 * w) + '. Is your curve part in that range?';
    var raw = ask === 'area'
      ? [{ match: w * h + PI * w * w / 2, tag: 'formula', note: 'The ' + w + ' is the diameter of the half circle. The radius is half of it: r = ' + r + '.' },
        { match: w * h + PI * r * r, tag: 'formula', note: 'That counts a whole circle. Only half of it is on top of the rectangle, so take ½.' },
        { match: per, tag: 'misread', note: 'That is the perimeter (distance around). The question asks for the area inside.' },
        { match: w * h, tag: 'misread', note: 'That is just the rectangle. The half circle on top is part of the shape.' }]
      : [{ match: w + 2 * h + PI * w, tag: 'formula', note: 'The curved top is half of a circle with diameter ' + w + ', so its length is ½ × π × ' + w + ' = ' + fmt(arcL) + '. It looks like you used the whole circumference or used ' + w + ' as the radius.' },
        { match: 2 * w + 2 * h + arcL, tag: 'misread', note: 'The dashed line where the half circle meets the rectangle is inside the shape, so it is not part of the perimeter.' },
        { match: area, tag: 'misread', note: 'That is the area. The question asks for the perimeter, the distance around the outside.' },
        { match: 2 * w + 2 * h, tag: 'misread', note: 'That is the perimeter of a plain rectangle. The top edge is a curve, not the straight ' + w + '.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function compTrack(rng, d, ask) {
    var w = pick(rng, [4, 6, 8, 10, 12, 20, 30, 40]), L = ri(rng, w, w * 3), u = pick(rng, ['m', 'ft', 'yd']), r = w / 2;
    var circA = U.round(PI * r * r, 2), circ = U.round(PI * w, 2);
    var area = U.round(L * w + circA, 2), per = U.round(2 * L + circ, 2);
    var A = ask === 'area' ? { type: 'numeric', value: area, tolerance: 0.1, unit: sq(u) } : { type: 'numeric', value: per, tolerance: 0.1, unit: u };
    var fig = trackFig(L, w, u);
    var thing = pick(rng, ['running track', 'swimming pool', 'skating rink', 'dog park']);
    var prompt = 'A ' + thing + ' is shaped like a rectangle with a half circle on each end. The rectangle is ' + L + ' ' + u + ' long and ' + w + ' ' + u + ' wide. ' +
      (ask === 'area' ? 'Find the total area in ' + sqPhrase(u) + '.' : 'Find the distance all the way around the outside, in ' + lenPhrase(u) + '.') + ' Use π ≈ 3.14.';
    var hints = ask === 'area'
      ? ['The two half circles together make one whole circle. Its diameter is the width of the rectangle.',
        'Rectangle: ' + L + ' × ' + w + ' = ' + (L * w) + '. Circle radius: ' + w + ' ÷ 2 = ' + r + '.',
        'Circle: 3.14 × ' + r + '² = ' + fmt(circA) + '. Add to ' + (L * w) + '.']
      : ['Going around, you walk the two long straight sides plus two half circles, which together make one full circumference.',
        'Straight parts: 2 × ' + L + ' = ' + (2 * L) + '. Circumference: π × diameter, and the diameter is ' + w + '.',
        'Curves: 3.14 × ' + w + ' = ' + fmt(circ) + '. Add to ' + (2 * L) + '.'];
    var steps = ask === 'area'
      ? ['Rectangle: ' + tex(L + ' \\times ' + w + ' = ' + (L * w)), 'Two half circles = one circle with ' + tex('r = ' + r) + ': ' + tex('3.14 \\times ' + r + '^2 = ' + fmt(circA)),
        'Total: ' + tex((L * w) + ' + ' + fmt(circA) + ' = ' + fmt(area)) + ' ' + sq(u)]
      : ['Straight sides: ' + tex('2 \\times ' + L + ' = ' + (2 * L)), 'Two half circles = one circumference: ' + tex('3.14 \\times ' + w + ' = ' + fmt(circ)),
        'Perimeter: ' + tex((2 * L) + ' + ' + fmt(circ) + ' = ' + fmt(per)) + ' ' + u];
    var check = ask === 'area' ? 'The round ends together are one circle, which must be less than a ' + w + ' × ' + w + ' square (' + (w * w) + '). Is your circle part under that?'
      : 'The dashed lines are inside, not edges. Did you add exactly two straight sides and one full circumference?';
    var raw = ask === 'area'
      ? [{ match: L * w + PI * w * w, tag: 'formula', note: 'The width ' + w + ' is the diameter of the round ends. Radius is half: r = ' + r + '.' },
        { match: L * w + PI * r * r / 2, tag: 'formula', note: 'There are two half circles, one at each end. Together they make a whole circle, so no ½ here.' },
        { match: per, tag: 'misread', note: 'That is the distance around (perimeter). The question asks for area.' },
        { match: L * w, tag: 'misread', note: 'That is only the rectangle. The rounded ends are part of the shape too.' }]
      : [{ match: 2 * L + 2 * w + circ, tag: 'misread', note: 'The two dashed lines are inside the shape, so they are not part of the distance around.' },
        { match: 2 * L + 2 * PI * w, tag: 'formula', note: 'Circumference is π × diameter (or 2π × radius). The diameter here is ' + w + ', so the curves total 3.14 × ' + w + '.' },
        { match: 2 * L + PI * r, tag: 'formula', note: 'Two half circles make one full circle, so the curved part is a whole circumference: π × ' + w + '.' },
        { match: area, tag: 'misread', note: 'That is the area. The question asks for the distance around the outside.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function compL(rng, d, ask, ctx) {
    var W = ri(rng, d === 1 ? 6 : 8, d === 1 ? 12 : 24), H = ri(rng, d === 1 ? 5 : 6, d === 1 ? 10 : 20);
    var a = ri(rng, 2, W - 3), b = ri(rng, 2, H - 3), u = pick(rng, AREA_UNITS);
    var labelSet = pick(rng, d === 1 ? [['bottom', 'left', 'innerV', 'innerH']] : [['bottom', 'left', 'innerV', 'innerH'], ['bottom', 'left', 'top', 'right'], ['top', 'innerV', 'innerH', 'right']]);
    var vals = { bottom: W, left: H, top: W - a, right: H - b, innerV: b, innerH: a };
    var given = labelSet.map(function (n) { return vals[n]; }), givenSum = given.reduce(function (p, q) { return p + q; }, 0);
    var area = W * H - a * b, per = 2 * (W + H);
    var A = ask === 'area' ? { type: 'numeric', value: area, unit: sq(u) } : { type: 'numeric', value: per, unit: u };
    var fig = lFig(W, H, a, b, labelSet, chance(rng, 0.5), u);
    var thing = ctx ? pick(rng, ['an L-shaped patio', 'an L-shaped bedroom', 'an L-shaped garden bed', 'an L-shaped counter top']) : 'the L-shaped figure';
    var descr = labelSet.join() === 'bottom,left,innerV,innerH' ? 'The outer width is ' + W + ' ' + u + ' and the outer height is ' + H + ' ' + u + '; the notch is ' + a + ' ' + u + ' wide and ' + b + ' ' + u + ' deep.'
      : labelSet.join() === 'bottom,left,top,right' ? 'The bottom is ' + W + ' ' + u + ', the left side is ' + H + ' ' + u + ', the top edge is ' + (W - a) + ' ' + u + ', and the right side is ' + (H - b) + ' ' + u + '.'
        : 'The top edge is ' + (W - a) + ' ' + u + ', the right side is ' + (H - b) + ' ' + u + ', and the notch is ' + a + ' ' + u + ' wide and ' + b + ' ' + u + ' deep.';
    var prompt = (ctx ? U.name(rng) + (ask === 'area' ? ' is tiling ' : ' is putting a border around ') + thing + '. ' : 'Use ' + thing + '. ') + descr + ' ' +
      (ask === 'area' ? 'Find the area in ' + sqPhrase(u) + '.' : 'Find the perimeter in ' + lenPhrase(u) + '.');
    var hints = ask === 'area'
      ? ['Think of the L as a big rectangle with a corner notch removed, or split it into two rectangles. First figure out any side lengths that are not labeled.',
        'Full rectangle: ' + W + ' × ' + H + ' = ' + (W * H) + '. The missing notch is ' + a + ' × ' + b + '.',
        (W * H) + ' − ' + (a * b) + ' = ?']
      : ['An L has six sides. Two are not labeled: find them by comparing with the sides across from them.',
        'The unlabeled sides are ' + (labelSet.indexOf('top') < 0 ? (W - a) + ' and ' + (H - b) : (labelSet.indexOf('bottom') < 0 ? W + ' and ' + H : a + ' and ' + b)) + '. Now add all six sides.',
        'Shortcut: the perimeter of an L equals the perimeter of its outer rectangle, 2(' + W + ' + ' + H + ').'];
    var steps = ask === 'area'
      ? ['Outer rectangle: ' + tex(W + ' \\times ' + H + ' = ' + (W * H)), 'Notch removed: ' + tex(a + ' \\times ' + b + ' = ' + (a * b)),
        'Area: ' + tex((W * H) + ' - ' + (a * b) + ' = ' + area) + ' ' + sq(u)]
      : ['The six sides are ' + W + ', ' + H + ', ' + (W - a) + ', ' + (H - b) + ', ' + a + ', and ' + b + ' (the two unlabeled ones come from ' + W + ' − ' + a + ' and ' + H + ' − ' + b + ', or the reverse).',
        'Perimeter: ' + tex(W + ' + ' + H + ' + ' + (W - a) + ' + ' + (H - b) + ' + ' + a + ' + ' + b + ' = ' + per) + ' ' + u,
        'Check: that is the same as the outer rectangle, ' + tex('2(' + W + ' + ' + H + ') = ' + per) + '.'];
    var check = ask === 'area' ? 'The L must be smaller than the full ' + W + ' × ' + H + ' rectangle (' + (W * H) + '). Is your answer less than that?' : 'Did you add six side lengths? An L-shape always has six sides.';
    var raw = ask === 'area'
      ? [{ match: W * H, tag: 'formula', note: 'That is the full ' + W + ' × ' + H + ' rectangle. The notch (' + a + ' × ' + b + ') is not part of the shape, so subtract it.' },
        { match: per, tag: 'misread', note: 'That is the perimeter. The question asks for area, the space inside.' },
        { match: (W - a) * (H - b), tag: 'formula', note: 'Subtracting the side lengths first gives a smaller rectangle that is not the L. Subtract the notch AREA from the full rectangle AREA instead.' },
        { match: W * H - a * b - a * b, tag: 'arithmetic', note: 'The notch got subtracted twice. Take it away once.' }]
      : [{ match: givenSum, tag: 'misread', note: 'Only the four labeled sides got added. An L has six sides; the two unlabeled ones still count.' },
        { match: per + Math.min(W - a, H - b), tag: 'misread', note: 'A line drawn inside to split the shape is not part of the outline. Only outside edges count.' },
        { match: area, tag: 'misread', note: 'That is the area. The question asks for perimeter, the distance around.' },
        { match: 2 * (W + H) - a - b, tag: 'arithmetic', note: 'The notch sides are part of the outline too. Walking around the L you still travel along both edges of the notch.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function compCutout(rng, d, ctx) {
    var W = ri(rng, d === 1 ? 8 : 10, d === 1 ? 14 : 30), H = ri(rng, d === 1 ? 6 : 8, d === 1 ? 10 : 20);
    var w = ri(rng, 3, W - 4), h = ri(rng, 3, H - 4), u = pick(rng, AREA_UNITS);
    var area = W * H - w * h;
    var A = { type: 'numeric', value: area, unit: sq(u) };
    var fig = cutoutFig(W, H, w, h, u);
    var scene = pick(rng, [['a pool deck', 'the deck surrounds a rectangular pool', 'deck'], ['a picture mat', 'the mat has a rectangular window cut out for the photo', 'mat'], ['a rug with a rectangular hole cut for a fire pit', 'the hole', 'rug'], ['a garden path around a rectangular flower bed', 'the flower bed is not paved', 'path']]);
    var prompt = ctx
      ? 'The figure shows ' + scene[0] + ': ' + scene[1] + '. The outer rectangle is ' + W + ' ' + u + ' by ' + H + ' ' + u + ' and the cutout is ' + w + ' ' + u + ' by ' + h + ' ' + u + '. Find the area of the ' + scene[2] + ' (the shaded part) in ' + sqPhrase(u) + '.'
      : 'The figure is a ' + W + ' ' + u + ' by ' + H + ' ' + u + ' rectangle with a ' + w + ' ' + u + ' by ' + h + ' ' + u + ' rectangle cut out of it. Find the area of the shaded part in ' + sqPhrase(u) + '.';
    var hints = ['The shaded part is a big rectangle with a smaller rectangle missing. Find both areas.',
      'Outer: ' + W + ' × ' + H + ' = ' + (W * H) + '. Inner: ' + w + ' × ' + h + ' = ' + (w * h) + '.',
      'Shaded = outer − inner = ' + (W * H) + ' − ' + (w * h) + '.'];
    var steps = ['Outer rectangle: ' + tex(W + ' \\times ' + H + ' = ' + (W * H)), 'Cutout: ' + tex(w + ' \\times ' + h + ' = ' + (w * h)),
      'Shaded area: ' + tex((W * H) + ' - ' + (w * h) + ' = ' + area) + ' ' + sq(u)];
    var check = 'The shaded area must be less than the full rectangle (' + (W * H) + ') but more than zero. Is yours?';
    var raw = [{ match: W * H + w * h, tag: 'sign', note: 'The cutout got added instead of taken away. It is a hole, so subtract its area.' },
      { match: W * H, tag: 'misread', note: 'That is the whole outer rectangle. The ' + w + ' × ' + h + ' piece is cut out, so subtract it.' },
      { match: (W - w) * (H - h), tag: 'formula', note: 'Subtracting the side lengths and then multiplying gives a different, smaller rectangle. Subtract the two AREAS instead: ' + (W * H) + ' − ' + (w * h) + '.' },
      { match: 2 * (W + H), tag: 'misread', note: 'That is the outer perimeter. The question asks for area.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  LOFT.registerSkill({
    id: 'meas.composite', unit: 8, name: 'Composite area & perimeter', sol: '8.MG.1',
    blurb: 'Area of a rectangle with a half circle on top (π ≈ 3.14)',
    tags: ['formula', 'misread', 'sign', 'arithmetic'],
    gen: function (d, rng) {
      if (d === 1) {
        var k1 = pick(rng, ['house', 'L', 'cutout', 'window']);
        return k1 === 'house' ? compHouse(rng, 1, 'area', false) : k1 === 'L' ? compL(rng, 1, 'area', false) : k1 === 'cutout' ? compCutout(rng, 1, false) : compWindow(rng, 1, 'area', false);
      }
      if (d === 2) {
        var k2 = pick(rng, ['houseP', 'LP', 'LA', 'windowP', 'windowA', 'cutout', 'trackA']);
        if (k2 === 'houseP') return compHouse(rng, 2, 'perimeter', false);
        if (k2 === 'LP') return compL(rng, 2, 'perimeter', false);
        if (k2 === 'LA') return compL(rng, 2, 'area', false);
        if (k2 === 'windowP') return compWindow(rng, 2, 'perimeter', false);
        if (k2 === 'windowA') return compWindow(rng, 2, 'area', false);
        if (k2 === 'cutout') return compCutout(rng, 2, false);
        return compTrack(rng, 2, 'area');
      }
      var k3 = pick(rng, ['houseA', 'houseP', 'LP', 'LA', 'windowP', 'windowA', 'cutout', 'trackP', 'trackA']);
      if (k3 === 'houseA') return compHouse(rng, 3, 'area', true);
      if (k3 === 'houseP') return compHouse(rng, 3, 'perimeter', true);
      if (k3 === 'LP') return compL(rng, 3, 'perimeter', true);
      if (k3 === 'LA') return compL(rng, 3, 'area', true);
      if (k3 === 'windowP') return compWindow(rng, 3, 'perimeter', true);
      if (k3 === 'windowA') return compWindow(rng, 3, 'area', true);
      if (k3 === 'cutout') return compCutout(rng, 3, true);
      return compTrack(rng, 3, k3 === 'trackP' ? 'perimeter' : 'area');
    }
  });

  /* ======================================================================
     3-D figures shared by meas.volume and meas.surface
     ====================================================================== */
  // labels: {r, d, h, l} strings (or undefined)
  function coneFig(labels) {
    var ax = 130, ay = 26, by = 138, rx = 62, ry = 15;
    var g = svgOpen('cone');
    g += '<ellipse cx="' + ax + '" cy="' + by + '" rx="' + rx + '" ry="' + ry + '" fill="' + ACC + '" fill-opacity="0.15" stroke="' + ACC + '" stroke-width="2"/>';
    g += poly([[ax, ay], [ax - rx, by], [ax + rx, by]], { opacity: 0.1 });
    g += ln(ax, ay, ax, by, { dash: true, w: 1.5 });
    if (labels.h) g += txt(ax - 6, 88, labels.h, { anchor: 'end', bold: true, bg: true });
    if (labels.l) g += txt(ax + rx / 2 + 10, 78, labels.l, { anchor: 'start', bold: true, bg: true });
    if (labels.r) { g += ln(ax, by, ax + rx, by, { w: 1.5 }); g += txt(ax + rx / 2, by + 13, labels.r, { bold: true, size: 10, bg: true }); }
    if (labels.d) { g += ln(ax - rx, by, ax + rx, by, { w: 1.5 }); g += txt(ax, by + 13, labels.d, { bold: true, size: 10, bg: true }); }
    g += '<circle cx="' + ax + '" cy="' + by + '" r="2" fill="' + AXIS + '"/>';
    return g + '</svg>';
  }
  // labels: {s, h, l}
  function pyramidFig(labels) {
    var FL = [48, 152], FR = [168, 152], BR = [214, 120], BL = [94, 120], AP = [131, 28], CTR = [131, 136];
    var g = svgOpen('square pyramid');
    g += poly([FL, FR, BR, BL], { opacity: 0.08 });
    g += ln(BL[0], BL[1], BR[0], BR[1], { color: ACC, dash: true, w: 1.5 }); g += ln(BL[0], BL[1], FL[0], FL[1], { color: ACC, dash: true, w: 1.5 });
    g += poly([AP, FL, FR], { opacity: 0.18 });
    g += ln(AP[0], AP[1], BR[0], BR[1], { color: ACC }); g += ln(AP[0], AP[1], BL[0], BL[1], { color: ACC, dash: true, w: 1.5 });
    g += ln(FR[0], FR[1], BR[0], BR[1], { color: ACC });
    if (labels.h) { g += ln(AP[0], AP[1], CTR[0], CTR[1], { dash: true, w: 1.5 }); g += rightMark(CTR[0], CTR[1], 0, -1, 1, -0.6); g += txt(AP[0] + 6, 100, labels.h, { anchor: 'start', bold: true, bg: true }); }
    if (labels.l) { var M = [(FL[0] + FR[0]) / 2, FR[1]]; g += ln(AP[0], AP[1], M[0], M[1], { color: PT, dash: true, w: 1.5 }); g += rightMark(M[0], M[1], 0, -1, 1, 0); g += txt(M[0] - 10, 122, labels.l, { anchor: 'end', bold: true, fill: PT, bg: true }); }
    if (labels.s) g += txt((FL[0] + FR[0]) / 2, FR[1] + 15, labels.s, { bold: true });
    if (labels.s2) g += txt((FR[0] + BR[0]) / 2 + 8, (FR[1] + BR[1]) / 2 + 4, labels.s2, { anchor: 'start', bold: true, size: 10 });
    return g + '</svg>';
  }
  // cylinder and cone side by side with the same r and h
  function cylConeFig(rLab, hLab) {
    var g = svgOpen('cylinder and cone with the same base and height');
    var cx = 70, rx = 36, ry = 9, top = 42, bot = 140;
    g += '<path d="M' + (cx - rx) + ' ' + top + ' V' + bot + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + bot + ' V' + top + '" fill="' + ACC + '" fill-opacity="0.15" stroke="' + ACC + '" stroke-width="2"/>';
    g += '<ellipse cx="' + cx + '" cy="' + top + '" rx="' + rx + '" ry="' + ry + '" fill="' + ACC + '" fill-opacity="0.25" stroke="' + ACC + '" stroke-width="2"/>';
    g += ln(cx, top, cx + rx, top, { w: 1.5 }); g += txt(cx + rx / 2, top - 5, rLab, { size: 10, bold: true });
    g += ln(cx + rx + 8, top, cx + rx + 8, bot, { dash: true, w: 1.5 }); g += txt(cx + rx + 12, 94, hLab, { anchor: 'start', size: 10, bold: true });
    var ax = 190, ay = top, by = bot;
    g += '<ellipse cx="' + ax + '" cy="' + by + '" rx="' + rx + '" ry="' + ry + '" fill="' + ACC + '" fill-opacity="0.15" stroke="' + ACC + '" stroke-width="2"/>';
    g += poly([[ax, ay], [ax - rx, by], [ax + rx, by]], { opacity: 0.1 });
    g += ln(ax, ay, ax, by, { dash: true, w: 1.5 }); g += txt(ax - 5, 94, hLab, { anchor: 'end', size: 10, bold: true, bg: true });
    g += ln(ax, by, ax + rx, by, { w: 1.5 }); g += txt(ax + rx / 2, by + 13, rLab, { size: 10, bold: true, bg: true });
    g += txt(cx, 165, 'cylinder', { size: 9 }); g += txt(ax, 165, 'cone', { size: 9 });
    return g + '</svg>';
  }
  var CONE_TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 5, 13], [15, 8, 17], [4, 3, 5]];   // [r, h, l]
  var PYR_TRIPLES = [[6, 4, 5], [12, 8, 10], [10, 12, 13], [16, 6, 10], [8, 3, 5], [18, 12, 15], [24, 5, 13], [30, 8, 17], [14, 24, 25], [20, 24, 26]]; // [s, h, l]
  var VOL_UNITS = ['cm', 'in', 'ft', 'm'];

  /* ======================================================================
     meas.volume — cones and square pyramids
     ====================================================================== */
  function volCone(rng, d, ctx) {
    var r, h, l = null, giveD = false;
    var scene = ctx ? pick(rng, [['An ice-cream cone', 'How much ice cream fits inside the cone, filled level with the top?', ['cm', 'in']], ['A paper water cup shaped like a cone', 'How much water does it hold when full?', ['cm', 'in']], ['A cone-shaped party hat', 'What is the volume of space inside the hat?', ['cm', 'in']], ['A funnel shaped like a cone', 'What is its volume?', ['cm', 'in']], ['A pile of sand is shaped like a cone', 'How much sand is in the pile?', ['ft', 'm']], ['A cone-shaped tent for a cat', 'What is the volume inside the tent?', ['in', 'cm']]])
      : pick(rng, [['A cone', 'What is its volume?', VOL_UNITS], ['The cone shown', 'Find its volume.', VOL_UNITS]]);
    var u = pick(rng, scene[2]);
    if (d === 1) { r = pick(rng, [2, 3, 4, 5, 6]); h = pick(rng, [3, 6, 9, 12]); if (chance(rng, 0.5)) { r = pick(rng, [3, 6]); h = ri(rng, 4, 12); } }
    else if (chance(rng, 0.6)) { var t = pick(rng, CONE_TRIPLES); r = t[0]; h = t[1]; l = t[2]; giveD = chance(rng, 0.55); }
    else { r = ri(rng, 2, 10); h = ri(rng, 3, 15); giveD = chance(rng, 0.6); }
    var cylV = U.round(PI * r * r * h, 2), V = U.round(PI * r * r * h / 3, 2);
    var A = { type: 'numeric', value: V, tolerance: 0.1, unit: cu(u) };
    var labels = { h: 'h = ' + h + ' ' + u }; if (giveD) labels.d = 'd = ' + (2 * r) + ' ' + u; else labels.r = 'r = ' + r + ' ' + u; if (l && d >= 2) labels.l = 'ℓ = ' + l + ' ' + u;
    var fig = coneFig(labels);
    var sizeText = (giveD ? 'a diameter of ' + (2 * r) : 'a radius of ' + r) + ' ' + u + ' and a height of ' + h + ' ' + u + (l && d >= 2 ? ' (its slant height is ' + l + ' ' + u + ')' : '');
    var prompt = scene[0] + ' has ' + sizeText + '. ' + scene[1] + ' Use π ≈ 3.14 and answer in ' + cuPhrase(u) + '. Round to the nearest tenth if needed.';
    var hints = ['Volume of a cone: ' + tex('V = \\tfrac13 \\pi r^2 h') + '. Which number is the radius, and which is the height (straight up through the middle)?',
      (giveD ? 'The ' + (2 * r) + ' is the diameter, so r = ' + r + '. ' : 'r = ' + r + '. ') + 'Base area: ' + tex('\\pi r^2 \\approx 3.14 \\times ' + (r * r) + ' = ' + fmt(U.round(PI * r * r, 2))),
      'Multiply by the height ' + h + ' to get ' + fmt(cylV) + ', then take one third.'];
    var steps = [(giveD ? 'Radius: ' + tex((2 * r) + ' \\div 2 = ' + r) + '. ' : '') + 'Formula: ' + tex('V = \\tfrac13 \\pi r^2 h'),
      tex('V = \\tfrac13 \\times 3.14 \\times ' + r + '^2 \\times ' + h + ' = \\tfrac13 \\times 3.14 \\times ' + (r * r) + ' \\times ' + h),
      tex('V = \\tfrac13 \\times ' + fmt(cylV) + ' \\approx ' + fmt(V)) + ' ' + cu(u)];
    var check = 'A cone is one third of the cylinder around it. Is your answer about a third of ' + fmt(cylV) + '?';
    var raw = [{ match: cylV, tag: 'formula', note: 'That is the volume of the whole cylinder. A cone holds one third of that: divide by 3.' },
      { match: PI * (2 * r) * (2 * r) * h / 3, tag: 'formula', note: 'The ' + (2 * r) + ' is the diameter. The formula needs the radius, which is half: r = ' + r + '.' },
      { match: l ? PI * r * r * l / 3 : -1, tag: 'formula', note: 'The slant height ' + (l || '') + ' runs along the outside. Volume uses the straight-up height h = ' + h + '.' },
      { match: PI * r * h * h / 3, tag: 'order-ops', note: 'The radius is what gets squared in πr²h, not the height. Compute ' + r + '² = ' + (r * r) + ' and multiply by h = ' + h + '.' },
      { match: PI * 2 * r * h / 3, tag: 'order-ops', note: 'r² means r × r, not 2 × r. Square the radius: ' + r + ' × ' + r + ' = ' + (r * r) + '.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function volPyramid(rng, d, ctx) {
    var s, h, l = null;
    var scene = ctx ? pick(rng, [['A camping tent is shaped like a square pyramid with', 'How much air space is inside the tent?', ['ft', 'm']], ['A candle is shaped like a square pyramid with', 'How much wax is in the candle?', ['cm', 'in']], ['A glass paperweight is a square pyramid with', 'What is its volume?', ['cm', 'in']], ['A pyramid-shaped gift box has', 'What is the volume of the box?', ['cm', 'in']], ['A museum model of an ancient pyramid has', 'What is the volume of the model?', ['cm', 'in']]])
      : pick(rng, [['A square pyramid has', 'What is its volume?', VOL_UNITS], ['The square pyramid shown has', 'Find its volume.', VOL_UNITS]]);
    var u = pick(rng, scene[2]);
    if (d === 1) { s = pick(rng, [3, 6, 9, 12]); h = ri(rng, 2, 10); if (chance(rng, 0.5)) { s = ri(rng, 2, 10); h = pick(rng, [3, 6, 9]); } }
    else if (chance(rng, 0.65)) { var t = pick(rng, PYR_TRIPLES); s = t[0]; h = t[1]; l = t[2]; }
    else { s = ri(rng, 3, 15); h = ri(rng, 3, 15); }
    var prism = s * s * h, V = U.round(prism / 3, 2);
    var A = { type: 'numeric', value: V, tolerance: 0.1, unit: cu(u) };
    var labels = { s: s + ' ' + u, h: 'h = ' + h + ' ' + u }; if (l && d >= 2) labels.l = 'ℓ = ' + l + ' ' + u;
    var fig = pyramidFig(labels);
    var sizeText = 'a square base with edges of ' + s + ' ' + u + ' and a height of ' + h + ' ' + u + (l && d >= 2 ? ' (slant height ' + l + ' ' + u + ')' : '');
    var prompt = scene[0] + ' ' + sizeText + '. ' + scene[1] + ' Answer in ' + cuPhrase(u) + '. Round to the nearest tenth if needed.';
    var hints = ['Volume of a pyramid: ' + tex('V = \\tfrac13 B h') + ', where B is the area of the base. The base here is a square.',
      'Base area: ' + tex('B = ' + s + '^2 = ' + (s * s)) + '. Multiply by the height h = ' + h + ' (the straight-up distance, not the slant).',
      tex((s * s) + ' \\times ' + h + ' = ' + prism) + ', then take one third.'];
    var steps = ['Base area: ' + tex('B = ' + s + ' \\times ' + s + ' = ' + (s * s)),
      tex('V = \\tfrac13 B h = \\tfrac13 \\times ' + (s * s) + ' \\times ' + h + ' = \\tfrac13 \\times ' + prism),
      tex('V = ' + fmt(V)) + ' ' + cu(u)];
    var check = 'A pyramid is one third of the box (prism) around it. Is your answer about a third of ' + prism + '?';
    var raw = [{ match: prism, tag: 'formula', note: 'That is the volume of the box (prism) around the pyramid. The pyramid is one third of it: divide by 3.' },
      { match: l ? s * s * l / 3 : -1, tag: 'formula', note: 'The slant height ' + (l || '') + ' runs along a face. Volume needs the straight-up height h = ' + h + '.' },
      { match: s * h * h / 3, tag: 'order-ops', note: 'The base edge is what gets squared (B = s²), not the height. Base area is ' + s + ' × ' + s + ' = ' + (s * s) + '.' },
      { match: s * h / 3, tag: 'formula', note: 'B is the AREA of the square base, ' + s + ' × ' + s + ' = ' + (s * s) + ', not the edge length.' },
      { match: 4 * s * h / 3, tag: 'formula', note: '4s is the perimeter of the base. B is its area: ' + s + '² = ' + (s * s) + '.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function volCompare(rng, d) {
    var kind = pick(rng, d === 3 ? ['times', 'cylToCone', 'coneToCyl', 'cylToCone'] : ['times', 'times', 'cylToCone', 'coneToCyl']);
    var u = pick(rng, VOL_UNITS), r = ri(rng, 2, 6), h = ri(rng, 4, 12);
    var fig = cylConeFig('r', 'h');
    if (kind === 'times') {
      var A = { type: 'numeric', value: 3 };
      var scene = pick(rng, ['A cylinder and a cone have the same radius and the same height.', 'A cylinder-shaped cup and a cone-shaped cup have the same base and the same height.', 'Two containers, one a cylinder and one a cone, have equal radii and equal heights.']);
      var prompt = scene + ' How many times larger is the volume of the cylinder than the volume of the cone?';
      var hints = ['Compare the two formulas: cylinder ' + tex('V = \\pi r^2 h') + ' and cone ' + tex('V = \\tfrac13 \\pi r^2 h') + '.',
        'The cone formula is the cylinder formula with a ⅓ in front. So the cone is one third of the cylinder.',
        'If the cone is ⅓ of the cylinder, the cylinder is how many cones?'];
      var steps = ['Cylinder: ' + tex('V = \\pi r^2 h') + '. Cone with the same r and h: ' + tex('V = \\tfrac13 \\pi r^2 h'),
        'The cone is one third of the cylinder, so the cylinder is 3 times the cone.', 'Answer: 3 times larger.'];
      var check = 'Picture pouring: it takes exactly three cones of water to fill the cylinder. Does your number match?';
      var traps = [{ match: 1 / 3, tag: 'inverse', note: 'One third is the cone compared to the cylinder. The question asks the other way around: the cylinder compared to the cone.' },
        { match: 2, tag: 'formula', note: 'Look at the cone formula: it has a ⅓ in front of πr²h, so three cones fill one cylinder.' },
        { match: 3.14, tag: 'formula', note: 'The π is in both formulas, so it cancels. The only difference between them is the ⅓.' }];
      return { prompt: prompt, figure: fig, answer: A, traps: traps, hints: hints, steps: steps, check: check };
    }
    var coneV = pick(rng, [8, 12, 15, 18, 20, 24, 25, 30, 36, 40, 45, 50, 60, 75, 90, 120]);
    var cylV = coneV * 3;
    if (kind === 'cylToCone') {
      var A2 = { type: 'numeric', value: coneV, unit: cu(u) };
      var prompt2 = 'A cylinder has a volume of ' + cylV + ' ' + cu(u) + '. A cone has the same radius and the same height as the cylinder. What is the volume of the cone, in ' + cuPhrase(u) + '?';
      var hints2 = ['With the same base and height, how do a cone and a cylinder compare?', 'The cone is one third of the cylinder.', cylV + ' ÷ 3 = ?'];
      var steps2 = ['Same base and height: cone volume = ⅓ × cylinder volume.', tex('\\tfrac13 \\times ' + cylV + ' = ' + coneV) + ' ' + cu(u)];
      var check2 = 'Three cones should fill the cylinder: does 3 × your answer give ' + cylV + '?';
      var traps2 = [{ match: cylV * 3, tag: 'inverse', note: 'You multiplied by 3, which goes from cone to cylinder. The cone is the smaller one: divide ' + cylV + ' by 3.' },
        { match: cylV, tag: 'misread', note: 'That is the cylinder\'s volume. The question asks for the cone, which holds one third as much.' },
        { match: cylV / 2, tag: 'formula', note: 'A cone is not half of its cylinder. The ⅓ in the cone formula means it is one third.' }];
      return { prompt: prompt2, figure: fig, answer: A2, traps: traps2, hints: hints2, steps: steps2, check: check2 };
    }
    var A3 = { type: 'numeric', value: cylV, unit: cu(u) };
    var prompt3 = 'A cone has a volume of ' + coneV + ' ' + cu(u) + '. A cylinder has the same radius and the same height as the cone. What is the volume of the cylinder, in ' + cuPhrase(u) + '?';
    var hints3 = ['With the same base and height, how do a cone and a cylinder compare?', 'The cylinder is three times the cone.', coneV + ' × 3 = ?'];
    var steps3 = ['Same base and height: cylinder volume = 3 × cone volume.', tex('3 \\times ' + coneV + ' = ' + cylV) + ' ' + cu(u)];
    var check3 = 'The cylinder must be bigger than the cone. Is your answer three times ' + coneV + '?';
    var traps3 = [{ match: coneV / 3, tag: 'inverse', note: 'You divided by 3, which goes from cylinder to cone. The cylinder is the bigger one: multiply ' + coneV + ' by 3.' },
      { match: coneV, tag: 'misread', note: 'That is the cone\'s volume. The question asks for the cylinder, which holds three times as much.' },
      { match: coneV * 2, tag: 'formula', note: 'A cylinder is three cones, not two: the cone formula has a ⅓ in it.' }];
    return { prompt: prompt3, figure: fig, answer: A3, traps: numTraps(A3, traps3), hints: hints3, steps: steps3, check: check3 };
  }

  LOFT.registerSkill({
    id: 'meas.volume', unit: 8, name: 'Volume of cones & pyramids', sol: '8.MG.2',
    blurb: 'Cone with r = 3 cm, h = 4 cm — V = ⅓πr²h',
    tags: ['formula', 'order-ops', 'inverse', 'misread'],
    gen: function (d, rng) {
      var roll = rng.next();
      if (d === 1) return roll < 0.5 ? volCone(rng, 1, false) : volPyramid(rng, 1, false);
      if (d === 2) return roll < 0.38 ? volCone(rng, 2, false) : roll < 0.76 ? volPyramid(rng, 2, false) : volCompare(rng, 2);
      return roll < 0.4 ? volCone(rng, 3, true) : roll < 0.8 ? volPyramid(rng, 3, true) : volCompare(rng, 3);
    }
  });

  /* ======================================================================
     meas.surface — surface area of a square pyramid
     ====================================================================== */
  var SA_UNITS = ['cm', 'in', 'ft', 'm'];
  function surfTotal(rng, d, ctx) {
    var s, h, l, u = pick(rng, SA_UNITS);
    if (d === 1) { s = ri(rng, 3, 14); l = ri(rng, Math.ceil(s / 2) + 1, 16); h = 0; }
    else { var t = pick(rng, PYR_TRIPLES); s = t[0]; h = t[1]; l = t[2]; }
    var base = s * s, tri = s * l / 2, lat = 4 * tri, SA = base + lat;
    var A = { type: 'numeric', value: SA, unit: sq(u) };
    var labels = { s: s + ' ' + u, l: 'ℓ = ' + l + ' ' + u }; if (d >= 2) labels.h = 'h = ' + h + ' ' + u;
    var fig = pyramidFig(labels);
    var dims = 'a square base ' + s + ' ' + u + ' on each side and a slant height of ' + l + ' ' + u + (d >= 2 ? ' (its height is ' + h + ' ' + u + ')' : '');
    var scene = ctx ? pick(rng, [[U.name(rng) + ' is sewing a pyramid-shaped play tent, including a floor, with', 'How much fabric is needed for all five faces?'],
      ['A gift box is shaped like a square pyramid with', 'How much wrapping paper covers all five faces exactly?'],
      ['A garden sculpture is a square pyramid with', 'Every face, including the bottom, gets painted. How much area gets painted?'],
      ['A cardboard model of a pyramid has', 'How much cardboard is used for all five faces?']])
      : pick(rng, [['A square pyramid has', 'Find its total surface area.'], ['The square pyramid shown has', 'What is its surface area (all five faces)?'], ['A pyramid-shaped paperweight has', 'Find its total surface area (the square base plus the four triangles).']]);
    var prompt = scene[0] + ' ' + dims + '. ' + scene[1] + ' Answer in ' + sqPhrase(u) + '.';
    var hints = ['Surface area = every face added up. A square pyramid has a square base and four identical triangles. The triangles\' height is the slant height.',
      'Base: ' + s + ' × ' + s + ' = ' + base + '. One triangle: ½ × ' + s + ' × ' + l + ' = ' + fmt(tri) + '.',
      'Four triangles: 4 × ' + fmt(tri) + ' = ' + fmt(lat) + '. Add the base.'];
    var steps = ['Base (square): ' + tex(s + '^2 = ' + base),
      'One triangular face: ' + tex('\\tfrac12 \\times ' + s + ' \\times ' + l + ' = ' + fmt(tri)) + ' (the slant height is the height of the triangle)',
      'Four faces: ' + tex('4 \\times ' + fmt(tri) + ' = ' + fmt(lat)),
      'Total surface area: ' + tex(base + ' + ' + fmt(lat) + ' = ' + fmt(SA)) + ' ' + sq(u)];
    var check = 'Count the faces in your sum: 1 square + 4 triangles = 5 pieces. Did you use the slant height ' + l + ', not ' + (d >= 2 ? 'the height ' + h : 'the base edge') + ', for the triangles?';
    var raw = [{ match: h ? base + 2 * s * h : -1, tag: 'formula', note: 'The triangles were computed with the height ' + h + ' (straight up through the inside). Their actual height is the slant height ' + l + ', measured along the face.' },
      { match: lat, tag: 'misread', note: 'The four triangles are there, but the square base is a face too. Add ' + base + '.' },
      { match: base + 4 * s * l, tag: 'formula', note: 'Each triangle is ½ × base × slant height. The ½ went missing.' },
      { match: base + tri, tag: 'arithmetic', note: 'Only one triangle was counted. A square pyramid has four triangular faces.' },
      { match: base + 2 * tri, tag: 'arithmetic', note: 'Only two triangles were counted. A square pyramid has four triangular faces.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function surfLateral(rng) {
    var t = pick(rng, PYR_TRIPLES), s = t[0], h = t[1], l = t[2], u = pick(rng, SA_UNITS);
    var base = s * s, tri = s * l / 2, lat = 4 * tri;
    var A = { type: 'numeric', value: lat, unit: sq(u) };
    var fig = pyramidFig({ s: s + ' ' + u, l: 'ℓ = ' + l + ' ' + u, h: 'h = ' + h + ' ' + u });
    var scene = pick(rng, [['A gazebo roof is a square pyramid', 'How many ' + sqPhrase(u) + ' of shingles cover the roof? (The roof has no bottom face.)'],
      ['A tent is shaped like a square pyramid and has no floor', 'How much fabric is needed for the four sides, in ' + sqPhrase(u) + '?'],
      ['A decorative pyramid sits on a table, so its bottom is not painted', 'How much area gets painted, in ' + sqPhrase(u) + '?']]);
    var prompt = scene[0] + ', with a square base ' + s + ' ' + u + ' on each side, slant height ' + l + ' ' + u + ', and height ' + h + ' ' + u + '. ' + scene[1];
    var hints = ['Only the four triangular faces count here (that is the lateral area). Which measurement is the height of each triangle?',
      'One triangle: ½ × ' + s + ' × ' + l + ' = ' + fmt(tri) + '.', 'There are four of them: 4 × ' + fmt(tri) + '.'];
    var steps = ['Lateral area = the four triangles only, no base.', 'One face: ' + tex('\\tfrac12 \\times ' + s + ' \\times ' + l + ' = ' + fmt(tri)),
      'Four faces: ' + tex('4 \\times ' + fmt(tri) + ' = ' + fmt(lat)) + ' ' + sq(u)];
    var check = 'No bottom face here. Is your answer exactly 4 × (½ × ' + s + ' × ' + l + ')?';
    var raw = [{ match: base + lat, tag: 'misread', note: 'The base got included. This question only covers the four triangular faces, not the bottom.' },
      { match: 2 * s * h, tag: 'formula', note: 'The triangles were computed with the height ' + h + '. Along each face, the triangle\'s height is the slant height ' + l + '.' },
      { match: 4 * s * l, tag: 'formula', note: 'Each triangle is ½ × ' + s + ' × ' + l + '. The ½ went missing.' },
      { match: tri, tag: 'arithmetic', note: 'That is one triangle. The pyramid has four of them.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  function surfSlant(rng) {
    var s = pick(rng, [4, 5, 6, 8, 10, 12]), l = ri(rng, 3, 15), u = pick(rng, SA_UNITS);
    var base = s * s, lat = 2 * s * l, SA = base + lat;
    var A = { type: 'numeric', value: l, unit: u, label: 'ℓ =' };
    var fig = pyramidFig({ s: s + ' ' + u, l: 'ℓ = ?' });
    var prompt = pick(rng, ['A square pyramid has a total surface area of ' + SA + ' ' + sq(u) + '. Its base edges are ' + s + ' ' + u + '. What is its slant height, in ' + lenPhrase(u) + '?',
      'The surface area of a square pyramid is ' + SA + ' ' + sq(u) + ', and each base edge is ' + s + ' ' + u + '. Find the slant height ' + tex('\\ell') + ' in ' + lenPhrase(u) + '.']);
    var hints = ['Work backwards: SA = base + 4 triangles. Take away the base first to see how much the four triangles cover.',
      'Base: ' + s + '² = ' + base + '. Triangles total: ' + SA + ' − ' + base + ' = ' + lat + '. Each triangle is ½ × ' + s + ' × ℓ, so four of them are 2 × ' + s + ' × ℓ.',
      tex((2 * s) + '\\ell = ' + lat) + '. Divide.'];
    var steps = ['Base area: ' + tex(s + '^2 = ' + base) + '. The four triangles cover ' + tex(SA + ' - ' + base + ' = ' + lat),
      'Four triangles: ' + tex('4 \\times \\tfrac12 \\times ' + s + ' \\times \\ell = ' + (2 * s) + '\\ell'),
      tex((2 * s) + '\\ell = ' + lat) + ', so ' + tex('\\ell = ' + lat + ' \\div ' + (2 * s) + ' = ' + l) + ' ' + u];
    var check = 'Rebuild it: ' + base + ' + 4 × (½ × ' + s + ' × ' + l + ') should give ' + SA + '. Does it?';
    var raw = [{ match: SA / (2 * s), tag: 'misread', note: 'The base was never taken out. The ' + SA + ' includes the square base (' + base + '); subtract it before dividing.' },
      { match: lat / (4 * s), tag: 'formula', note: 'Four triangles of ½ × ' + s + ' × ℓ make 2 × ' + s + ' × ℓ, not 4 × ' + s + ' × ℓ. The ½ went missing.' },
      { match: lat / s, tag: 'arithmetic', note: 'You divided by ' + s + ' only. The four triangles together are 2 × ' + s + ' × ℓ = ' + (2 * s) + 'ℓ.' },
      { match: (SA + base) / (2 * s), tag: 'sign', note: 'The base should be subtracted from the surface area, not added, before dividing.' }];
    return { prompt: prompt, figure: fig, answer: A, traps: numTraps(A, raw), hints: hints, steps: steps, check: check };
  }

  LOFT.registerSkill({
    id: 'meas.surface', unit: 8, name: 'Surface area of a square pyramid', sol: '8.MG.2',
    blurb: 'Base 6 cm, slant height 5 cm — SA = base + 4 triangles',
    tags: ['formula', 'misread', 'arithmetic', 'sign'],
    gen: function (d, rng) {
      if (d === 1) return surfTotal(rng, 1, false);
      if (d === 2) return surfTotal(rng, 2, true);
      return chance(rng, 0.5) ? surfLateral(rng) : surfSlant(rng);
    }
  });
})();
