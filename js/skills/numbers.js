/* The Loft — Units 1–3: boxplots, real numbers, percents, probability. Plain browser JS. */
(function () {
  var U = LOFT.util;
  var tex = U.tex, fmt = U.fmt, frac = U.frac, money = U.money, pick = U.pick, ri = U.randInt;

  /* ---------- shared helpers ---------- */
  function stripText(s) { return String(s).replace(/<[^>]*>/g, '').replace(/\s+/g, ''); }
  // Build a shuffled 'choice' answer from a correct option and candidate wrong options [{html, tag, note}].
  // Wrong options that duplicate the correct one (or each other) are dropped.
  function mkChoice(rng, correctHtml, wrongs, maxOpts) {
    maxOpts = maxOpts || 4;
    var seen = {}; seen[stripText(correctHtml)] = 1;
    var kept = [];
    wrongs.forEach(function (w) {
      if (!w || !w.html) return;
      var k = stripText(w.html); if (seen[k]) return; seen[k] = 1;
      if (kept.length < maxOpts - 1) kept.push(w);
    });
    var items = [{ html: correctHtml, ok: true }].concat(kept);
    items = U.shuffle(rng, items);
    var answer = { type: 'choice', options: items.map(function (i) { return i.html; }), correct: 0, shuffle: false };
    var traps = [];
    items.forEach(function (it, idx) {
      if (it.ok) answer.correct = idx;
      else traps.push({ match: idx, tag: it.tag, note: it.note });
    });
    return { answer: answer, traps: traps };
  }
  // numeric traps: drop ones equal to (or within tolerance of) the answer, dedupe, cap at 4
  function numTraps(answerValue, list, tol) {
    tol = tol == null ? 0.011 : tol;
    var out = [], seen = [];
    list.forEach(function (t) {
      if (!t || typeof t.match !== 'number' || !isFinite(t.match)) return;
      if (Math.abs(t.match - answerValue) <= tol + 1e-9) return;
      for (var i = 0; i < seen.length; i++) if (Math.abs(seen[i] - t.match) <= tol) return;
      if (out.length >= 4) return;
      seen.push(t.match); out.push(t);
    });
    return out;
  }
  function reduce(n, d) { var g = U.gcd(n, d); return [n / g, d / g]; }
  function sum(arr) { return arr.reduce(function (a, b) { return a + b; }, 0); }
  function median(sorted) { var n = sorted.length; return n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2; }
  function fiveNumber(data) {
    var s = data.slice().sort(function (a, b) { return a - b; }); var n = s.length;
    var lower = s.slice(0, Math.floor(n / 2)), upper = s.slice(Math.ceil(n / 2));
    return { min: s[0], q1: median(lower), med: median(s), q3: median(upper), max: s[n - 1], sorted: s, n: n };
  }
  function listNums(arr) { return arr.map(fmt).join(', '); }
  function joinAnd(arr) { return arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1]; }

  // Horizontal boxplot(s) on a shared axis. sets: [{label, f:{min,q1,med,q3,max}, color}]
  function svgBoxplot(sets, axisMin, axisMax, step) {
    var w = 360, pad = 24, rowH = 46, h = 30 + rowH * sets.length;
    var X = function (x) { return pad + (x - axisMin) / (axisMax - axisMin) * (w - 2 * pad); };
    var s = '<svg class="fig boxplot" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="box plot">';
    s += '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="var(--fig-bg,#fff)" rx="10"/>';
    var ay = h - 20;
    s += '<line x1="' + X(axisMin) + '" y1="' + ay + '" x2="' + X(axisMax) + '" y2="' + ay + '" stroke="var(--fig-axis,#555)" stroke-width="1.5"/>';
    for (var v = axisMin; v <= axisMax + 1e-9; v += step) {
      s += '<line x1="' + X(v) + '" y1="' + (ay - 4) + '" x2="' + X(v) + '" y2="' + (ay + 4) + '" stroke="var(--fig-axis,#555)" stroke-width="1.2"/>';
      s += '<text x="' + X(v) + '" y="' + (ay + 15) + '" font-size="9" text-anchor="middle" fill="var(--fig-text,#666)">' + fmt(v) + '</text>';
    }
    sets.forEach(function (st, i) {
      var c = st.color || (i === 0 ? 'var(--fig-accent,#4f6df5)' : 'var(--fig-point,#e0457b)');
      var cy = 14 + rowH * i + 16, bh = 22, f = st.f;
      s += '<line x1="' + X(f.min) + '" y1="' + cy + '" x2="' + X(f.q1) + '" y2="' + cy + '" stroke="' + c + '" stroke-width="2"/>';
      s += '<line x1="' + X(f.q3) + '" y1="' + cy + '" x2="' + X(f.max) + '" y2="' + cy + '" stroke="' + c + '" stroke-width="2"/>';
      s += '<line x1="' + X(f.min) + '" y1="' + (cy - 7) + '" x2="' + X(f.min) + '" y2="' + (cy + 7) + '" stroke="' + c + '" stroke-width="2"/>';
      s += '<line x1="' + X(f.max) + '" y1="' + (cy - 7) + '" x2="' + X(f.max) + '" y2="' + (cy + 7) + '" stroke="' + c + '" stroke-width="2"/>';
      s += '<rect x="' + X(f.q1) + '" y="' + (cy - bh / 2) + '" width="' + (X(f.q3) - X(f.q1)) + '" height="' + bh + '" fill="' + c + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="2"/>';
      s += '<line x1="' + X(f.med) + '" y1="' + (cy - bh / 2) + '" x2="' + X(f.med) + '" y2="' + (cy + bh / 2) + '" stroke="' + c + '" stroke-width="2.5"/>';
      if (st.label) s += '<text x="' + (pad - 4) + '" y="' + (cy - bh / 2 - 3) + '" font-size="10" font-weight="700" fill="' + c + '">' + U.esc(st.label) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  /* ================= 1. data.boxplot ================= */
  var DATA_CTX = [
    { what: 'minutes {N} spent on homework each night this week', unit: 'minutes', lo: 15, hi: 90, step: 5 },
    { what: 'points the school basketball team scored in its last games', unit: 'points', lo: 28, hi: 72, step: 1 },
    { what: 'songs on each of {N}\'s playlists', unit: 'songs', lo: 8, hi: 60, step: 1 },
    { what: 'texts {N} sent each day last week', unit: 'texts', lo: 5, hi: 60, step: 1 },
    { what: 'minutes {N} rode a bike on each ride this month', unit: 'minutes', lo: 10, hi: 75, step: 5 },
    { what: 'dollars {N} earned babysitting each weekend', unit: 'dollars', lo: 20, hi: 80, step: 5 },
    { what: 'hours of screen time logged by students in a survey', unit: 'hours', lo: 1, hi: 9, step: 1 },
    { what: 'quiz scores (out of 20) in {N}\'s science class', unit: 'points', lo: 8, hi: 20, step: 1 },
    { what: 'temperatures (°F) at 3 p.m. over a stretch of spring days', unit: 'degrees', lo: 48, hi: 84, step: 1 },
    { what: 'pages {N} read each night', unit: 'pages', lo: 6, hi: 45, step: 1 },
    { what: 'laps swum at each practice', unit: 'laps', lo: 10, hi: 40, step: 2 },
    { what: 'push-ups done by each student in gym class', unit: 'push-ups', lo: 5, hi: 45, step: 1 }
  ];
  function ctxText(c, rng) { return c.what.replace('{N}', U.name(rng)); }
  // generate a spread-out data set with no repeats
  function genData(rng, n, c) {
    var vals = {}, out = [], guard = 0;
    while (out.length < n && guard++ < 400) {
      var v = c.lo + c.step * ri(rng, 0, Math.floor((c.hi - c.lo) / c.step));
      if (!vals[v]) { vals[v] = 1; out.push(v); }
    }
    return U.shuffle(rng, out);
  }
  function boxTrapsFor(ask, data, f) {
    var sorted = f.sorted, mean = sum(data) / data.length, range = f.max - f.min, iqr = f.q3 - f.q1;
    var unorderedMed = median(data); // "median" of the list as written
    var T = [];
    if (ask === 'median') {
      T.push({ match: U.round(mean, 2), tag: 'misread', note: 'That is the mean (the average). The median is the middle value once the data are in order.' });
      T.push({ match: unorderedMed, tag: 'arithmetic', note: 'Looks like you took the middle of the list as written. Put the numbers in order first, then find the middle.' });
      T.push({ match: f.q1, tag: 'misread', note: 'That is the lower quartile, the middle of the lower half. The median is the middle of the whole ordered set.' });
    } else if (ask === 'q1') {
      T.push({ match: f.q3, tag: 'misread', note: 'That is the upper quartile (Q3). The lower quartile is the median of the lower half.' });
      T.push({ match: f.med, tag: 'misread', note: 'That is the median of the whole set. Q1 is the median of just the lower half.' });
      T.push({ match: median(data.slice(0, Math.floor(data.length / 2))), tag: 'arithmetic', note: 'Order the data first. The lower half is the smallest values, not the first values listed.' });
      T.push({ match: f.min, tag: 'misread', note: 'That is the minimum. Q1 is the middle of the lower half, not its smallest value.' });
    } else if (ask === 'q3') {
      T.push({ match: f.q1, tag: 'misread', note: 'That is the lower quartile (Q1). The upper quartile is the median of the upper half.' });
      T.push({ match: f.med, tag: 'misread', note: 'That is the median of the whole set. Q3 is the median of just the upper half.' });
      T.push({ match: median(data.slice(Math.ceil(data.length / 2))), tag: 'arithmetic', note: 'Order the data first. The upper half is the largest values, not the last values listed.' });
      T.push({ match: f.max, tag: 'misread', note: 'That is the maximum. Q3 is the middle of the upper half, not its largest value.' });
    } else if (ask === 'range') {
      T.push({ match: iqr, tag: 'misread', note: 'That is the IQR (Q3 − Q1). The range is max − min, the whole spread.' });
      T.push({ match: Math.abs(data[data.length - 1] - data[0]), tag: 'arithmetic', note: 'Looks like you subtracted the last value from the first as listed. Range uses the largest and smallest values.' });
      T.push({ match: f.max, tag: 'misread', note: 'That is just the maximum. Range is maximum minus minimum.' });
    } else if (ask === 'iqr') {
      T.push({ match: range, tag: 'misread', note: 'That is the range (max − min). The IQR is Q3 − Q1, the spread of the middle half.' });
      T.push({ match: f.q3 - f.min, tag: 'arithmetic', note: 'Looks like you subtracted the minimum instead of Q1. IQR = Q3 − Q1.' });
      T.push({ match: f.max - f.q1, tag: 'arithmetic', note: 'Looks like you used the maximum instead of Q3. IQR = Q3 − Q1.' });
      T.push({ match: f.q3 - f.med, tag: 'misread', note: 'That is Q3 minus the median, only a quarter of the data. IQR = Q3 − Q1.' });
    }
    return T;
  }
  var ASK_WORD = { median: 'median', q1: 'lower quartile (Q1)', q3: 'upper quartile (Q3)', range: 'range', iqr: 'interquartile range (IQR)' };
  function boxStepsFor(ask, data, f) {
    var S = ['Order the data: ' + tex(listNums(f.sorted)) + '.'];
    var n = f.n, lowerN = Math.floor(n / 2);
    var lowerTxt = listNums(f.sorted.slice(0, lowerN)), upperTxt = listNums(f.sorted.slice(Math.ceil(n / 2)));
    var medLine = n % 2 ? 'There are ' + n + ' values, so the median is the ' + U.ordinal((n + 1) / 2) + ' value: ' + tex(fmt(f.med)) + '.'
      : 'There are ' + n + ' values, so the median is the average of the two middle values: ' + tex('\\frac{' + fmt(f.sorted[n / 2 - 1]) + ' + ' + fmt(f.sorted[n / 2]) + '}{2} = ' + fmt(f.med)) + '.';
    if (ask === 'median') { S.push(medLine); S.push('Median = ' + tex(fmt(f.med)) + '.'); }
    else if (ask === 'range') { S.push('Smallest value ' + tex(fmt(f.min)) + ', largest value ' + tex(fmt(f.max)) + '.'); S.push('Range = ' + tex(fmt(f.max) + ' - ' + fmt(f.min) + ' = ' + fmt(f.max - f.min)) + '.'); }
    else {
      S.push(medLine + (n % 2 ? ' Leave the median out of both halves.' : ''));
      S.push('Lower half: ' + tex(lowerTxt) + ' → Q1 = ' + tex(fmt(f.q1)) + '. Upper half: ' + tex(upperTxt) + ' → Q3 = ' + tex(fmt(f.q3)) + '.');
      if (ask === 'q1') S.push('Lower quartile = ' + tex(fmt(f.q1)) + '.');
      else if (ask === 'q3') S.push('Upper quartile = ' + tex(fmt(f.q3)) + '.');
      else S.push('IQR = Q3 − Q1 = ' + tex(fmt(f.q3) + ' - ' + fmt(f.q1) + ' = ' + fmt(f.q3 - f.q1)) + '.');
    }
    return S;
  }
  function boxHintsFor(ask) {
    var h1 = 'Rewrite the data from least to greatest before you do anything else. Count the values so you know whether the middle is one number or two.';
    if (ask === 'median') return [h1, 'Cross off the smallest and largest, then the next pair, and keep going. What is left in the middle?', 'If one value is left, that is the median. If two are left, average them.'];
    if (ask === 'range') return ['Range measures the whole spread: how far apart are the two most extreme values?', 'Find the largest value and the smallest value in the set.', 'Subtract: largest − smallest.'];
    if (ask === 'iqr') return [h1 + ' The IQR describes the middle half, so you will need both quartiles.', 'Find the median, then split the data into a lower half and an upper half (leave the median out if it is a single value). Q1 and Q3 are the medians of those halves.', 'IQR = Q3 − Q1. Subtract the lower quartile from the upper quartile.'];
    var which = ask === 'q1' ? 'lower' : 'upper';
    return [h1 + ' A quartile is the median of one half of the data.', 'Find the median first, then look only at the ' + which + ' half (leave the median out if it is a single value).', 'The ' + which + ' quartile is the middle value of that ' + which + ' half (or the average of its two middle values).'];
  }
  function genBoxBasic(d, rng) {
    var c = pick(rng, DATA_CTX);
    var n = d === 1 ? pick(rng, [7, 9, 11]) : pick(rng, [7, 8, 9, 10, 11]);
    var data = genData(rng, n, c), f = fiveNumber(data);
    var asks = d === 1 ? ['median', 'range', 'median', 'q1', 'q3'] : ['q1', 'q3', 'iqr', 'iqr', 'median', 'range'];
    var ask = pick(rng, asks);
    var val = { median: f.med, q1: f.q1, q3: f.q3, range: f.max - f.min, iqr: f.q3 - f.q1 }[ask];
    var prompt = 'Here are the ' + ctxText(c, rng) + ':<br>' + tex(listNums(data)) + '<br>What is the <b>' + ASK_WORD[ask] + '</b> of the data?';
    var check = ask === 'median' ? 'Count how many values are below your median and how many are above. The counts should match.'
      : ask === 'range' ? 'Is your range at least as big as the gap between any two values in the set?'
      : ask === 'iqr' ? 'Your IQR must be smaller than the range (max − min). Is it?'
      : 'About a quarter of the values should sit ' + (ask === 'q1' ? 'below' : 'above') + ' your answer. Count them.';
    return {
      prompt: prompt,
      answer: { type: 'numeric', value: val, unit: c.unit },
      traps: numTraps(val, boxTrapsFor(ask, data, f)),
      hints: boxHintsFor(ask),
      steps: boxStepsFor(ask, data, f),
      check: check
    };
  }
  // d=3 variants
  function genBoxOutlier(rng) {
    var c = pick(rng, DATA_CTX);
    // tight cluster + one far value
    var n = pick(rng, [7, 8, 9]), base = c.lo + c.step * ri(rng, 0, 3);
    var cluster = {}, data = [], guard = 0;
    while (data.length < n - 1 && guard++ < 300) { var v = base + c.step * ri(rng, 0, 6); if (!cluster[v]) { cluster[v] = 1; data.push(v); } }
    var f0 = fiveNumber(data), iqr0 = f0.q3 - f0.q1 || c.step;
    var high = U.chance(rng, 0.65);
    var out = high ? f0.max + Math.max(2 * iqr0, 3 * c.step) + c.step * ri(rng, 2, 5) : f0.min - Math.max(2 * iqr0, 3 * c.step) - c.step * ri(rng, 2, 5);
    if (!high && out <= 0) { high = true; out = f0.max + Math.max(2 * iqr0, 3 * c.step) + c.step * ri(rng, 2, 5); }
    data.push(out); data = U.shuffle(rng, data);
    var f = fiveNumber(data), iqr = f.q3 - f.q1;
    var fenceLo = f.q1 - 1.5 * iqr, fenceHi = f.q3 + 1.5 * iqr;
    var outside = data.filter(function (v) { return v < fenceLo || v > fenceHi; });
    if (outside.length !== 1) return genBoxOutlier(rng); // regenerate until exactly one outlier
    var mode = pick(rng, ['which', 'range', 'range']);
    var ctx = ctxText(c, rng);
    var oldRange = f.max - f.min, newRange = high ? f0.max - f0.min : f0.max - f0.min;
    var steps = [
      'Order the data: ' + tex(listNums(f.sorted)) + '.',
      'Q1 = ' + tex(fmt(f.q1)) + ', Q3 = ' + tex(fmt(f.q3)) + ', so IQR = ' + tex(fmt(iqr)) + ' and ' + tex('1.5 \\times ' + fmt(iqr) + ' = ' + fmt(1.5 * iqr)) + '.',
      'Fences: ' + tex(fmt(f.q1) + ' - ' + fmt(1.5 * iqr) + ' = ' + fmt(fenceLo)) + ' and ' + tex(fmt(f.q3) + ' + ' + fmt(1.5 * iqr) + ' = ' + fmt(fenceHi)) + '. Only ' + tex(fmt(out)) + ' falls outside, so it is the outlier.'
    ];
    if (mode === 'which') {
      return {
        prompt: 'Here are the ' + ctx + ':<br>' + tex(listNums(data)) + '<br>Using the 1.5 × IQR rule, which value is an <b>outlier</b>?',
        answer: { type: 'numeric', value: out, unit: c.unit },
        traps: numTraps(out, [
          { match: high ? f.min : f.max, tag: 'misread', note: 'That is the other end of the data. Check it against its fence: it is within 1.5 × IQR of the quartile, so it is not an outlier.' },
          { match: f.med, tag: 'misread', note: 'That is the median, the very middle. An outlier is a value far outside the quartiles.' },
          { match: high ? f0.max : f0.min, tag: 'arithmetic', note: 'That value is close to the rest of the data. Compare each extreme value to the fence Q' + (high ? '3 + ' : '1 − ') + '1.5 × IQR.' }
        ]),
        hints: ['Order the data and find Q1, Q3 and the IQR. An outlier is a value more than 1.5 × IQR beyond a quartile.', 'Compute 1.5 × IQR, then the fences: Q1 − (1.5 × IQR) and Q3 + (1.5 × IQR).', 'Which value is ' + (high ? 'above the upper fence' : 'below the lower fence') + '? Only one value is.'],
        steps: steps.concat(['Outlier = ' + tex(fmt(out)) + '.']),
        check: 'Is your value far from all the others? An outlier should look like it does not belong in the cluster.'
      };
    }
    var drop = oldRange - newRange;
    return {
      prompt: 'Here are the ' + ctx + ':<br>' + tex(listNums(data)) + '<br>One value is an outlier (1.5 × IQR rule). <b>By how much does the range decrease</b> if the outlier is removed?',
      answer: { type: 'numeric', value: drop, unit: c.unit },
      traps: numTraps(drop, [
        { match: oldRange, tag: 'misread', note: 'That is the range with the outlier still in. The question asks how much the range goes down.' },
        { match: newRange, tag: 'misread', note: 'That is the new range after removing the outlier. The question asks for the change: old range − new range.' },
        { match: out, tag: 'misread', note: 'That is the outlier itself. Find the range before and after removing it, then subtract.' },
        { match: iqr, tag: 'misread', note: 'That is the IQR. The question is about the range (max − min).' }
      ]),
      hints: ['First identify the outlier with the 1.5 × IQR rule. Then think about which end of the range it affects.', 'Range before: max − min. Remove the outlier and recompute: the new ' + (high ? 'maximum' : 'minimum') + ' is the next value in.', 'Subtract: old range − new range.'],
      steps: steps.concat([
        'Range with the outlier: ' + tex(fmt(f.max) + ' - ' + fmt(f.min) + ' = ' + fmt(oldRange)) + '.',
        'Without it: ' + tex(fmt(f0.max) + ' - ' + fmt(f0.min) + ' = ' + fmt(newRange)) + '.',
        'The range decreases by ' + tex(fmt(oldRange) + ' - ' + fmt(newRange) + ' = ' + fmt(drop)) + '.'
      ]),
      check: 'Removing the outlier should shrink the range by exactly the gap between the outlier and its nearest neighbor.'
    };
  }
  function niceFive(rng, lo, step) {
    // five-number summary on a grid with strictly increasing values
    var a = lo + step * ri(rng, 0, 2), b = a + step * ri(rng, 1, 3), c = b + step * ri(rng, 1, 3), d = c + step * ri(rng, 1, 3), e = d + step * ri(rng, 1, 3);
    return { min: a, q1: b, med: c, q3: d, max: e };
  }
  function genBoxRead(rng) {
    var c = pick(rng, DATA_CTX);
    var step = c.step === 1 ? pick(rng, [1, 2]) : c.step;
    var f = niceFive(rng, c.lo, step);
    var axisMin = f.min - step, axisMax = f.max + step;
    var ask = pick(rng, ['median', 'iqr', 'range', 'q1', 'q3']);
    var val = { median: f.med, q1: f.q1, q3: f.q3, range: f.max - f.min, iqr: f.q3 - f.q1 }[ask];
    var traps = [];
    if (ask === 'median') traps = [{ match: f.q1, tag: 'misread', note: 'That is the left edge of the box, Q1. The median is the line inside the box.' }, { match: f.q3, tag: 'misread', note: 'That is the right edge of the box, Q3. The median is the line inside the box.' }, { match: U.round((f.min + f.max) / 2, 2), tag: 'formula', note: 'That is halfway between the whiskers. The median is not necessarily centered; read the line inside the box.' }];
    else if (ask === 'iqr') traps = [{ match: f.max - f.min, tag: 'misread', note: 'That is whisker to whisker, the range. The IQR is the width of the box only.' }, { match: f.q3, tag: 'misread', note: 'That is Q3 itself. The IQR is Q3 − Q1, the width of the box.' }, { match: f.q3 - f.med, tag: 'misread', note: 'That is only the right half of the box. IQR covers the whole box: Q3 − Q1.' }];
    else if (ask === 'range') traps = [{ match: f.q3 - f.q1, tag: 'misread', note: 'That is the width of the box, the IQR. Range runs from the left whisker tip to the right whisker tip.' }, { match: f.max, tag: 'misread', note: 'That is just the maximum. Range = maximum − minimum.' }];
    else if (ask === 'q1') traps = [{ match: f.q3, tag: 'misread', note: 'That is the right edge of the box, Q3. The lower quartile is the left edge.' }, { match: f.min, tag: 'misread', note: 'That is the left whisker tip, the minimum. Q1 is where the box starts.' }, { match: f.med, tag: 'misread', note: 'That is the median line inside the box. Q1 is the left edge of the box.' }];
    else traps = [{ match: f.q1, tag: 'misread', note: 'That is the left edge of the box, Q1. The upper quartile is the right edge.' }, { match: f.max, tag: 'misread', note: 'That is the right whisker tip, the maximum. Q3 is where the box ends.' }, { match: f.med, tag: 'misread', note: 'That is the median line inside the box. Q3 is the right edge of the box.' }];
    var partName = { median: 'the line inside the box', q1: 'the left edge of the box', q3: 'the right edge of the box', range: 'the two whisker tips', iqr: 'the two edges of the box' }[ask];
    return {
      prompt: 'This box plot shows the ' + ctxText(c, rng) + '. Read the <b>' + ASK_WORD[ask] + '</b> from the plot.',
      figure: svgBoxplot([{ f: f }], axisMin, axisMax, step),
      answer: { type: 'numeric', value: val, unit: c.unit },
      traps: numTraps(val, traps),
      hints: ['A box plot shows five numbers: minimum, Q1, median, Q3, maximum. Decide which of them you need.', 'You need ' + partName + '. Line each one up with the number line underneath.', ask === 'range' || ask === 'iqr' ? 'Subtract the smaller reading from the larger one.' : 'Read the value straight down on the axis; each tick is ' + fmt(step) + '.'],
      steps: [
        'Five-number summary from the plot: min ' + tex(fmt(f.min)) + ', Q1 ' + tex(fmt(f.q1)) + ', median ' + tex(fmt(f.med)) + ', Q3 ' + tex(fmt(f.q3)) + ', max ' + tex(fmt(f.max)) + '.',
        ask === 'range' ? 'Range = ' + tex(fmt(f.max) + ' - ' + fmt(f.min) + ' = ' + fmt(val)) + '.'
          : ask === 'iqr' ? 'IQR = Q3 − Q1 = ' + tex(fmt(f.q3) + ' - ' + fmt(f.q1) + ' = ' + fmt(val)) + '.'
          : ASK_WORD[ask].charAt(0).toUpperCase() + ASK_WORD[ask].slice(1) + ' = ' + tex(fmt(val)) + '.'
      ],
      check: 'Point at ' + partName + ' on the picture and trace straight down to the axis. Does the number match?'
    };
  }
  function genBoxCompare(rng) {
    var c = pick(rng, DATA_CTX.filter(function (x) { return x.what.indexOf('{N}') < 0; }));
    var step = c.step === 1 ? pick(rng, [1, 2]) : c.step;
    var A, B, guard = 0;
    do { A = niceFive(rng, c.lo, step); B = niceFive(rng, c.lo, step); guard++; }
    while (guard < 50 && (A.med === B.med || (A.q3 - A.q1) === (B.q3 - B.q1) || (A.max - A.min) === (B.max - B.min)));
    if (A.med === B.med) B.med = A.med + step; // safety
    var labels = pick(rng, [['Class A', 'Class B'], ['Team 1', 'Team 2'], ['Week 1', 'Week 2'], ['Group A', 'Group B']]);
    var axisMin = Math.min(A.min, B.min) - step, axisMax = Math.max(A.max, B.max) + step;
    var askIQR = U.chance(rng, 0.45);
    var fig = svgBoxplot([{ label: labels[0], f: A }, { label: labels[1], f: B }], axisMin, axisMax, step);
    var ctx = ctxText(c, rng);
    if (!askIQR) {
      var hiA = A.med > B.med, win = hiA ? labels[0] : labels[1], lose = hiA ? labels[1] : labels[0];
      var diff = Math.abs(A.med - B.med);
      var q3Diff = Math.abs(A.q3 - B.q3), maxDiff = Math.abs(A.max - B.max), q1Diff = Math.abs(A.q1 - B.q1);
      var ch = mkChoice(rng, win + ', by ' + fmt(diff), [
        { html: lose + ', by ' + fmt(diff), tag: 'misread', note: 'You found the right gap but picked the other group. The median is the line inside the box; whose line is farther right?' },
        q3Diff !== diff && q3Diff > 0 ? { html: (A.q3 > B.q3 ? labels[0] : labels[1]) + ', by ' + fmt(q3Diff), tag: 'misread', note: 'That compares the right edges of the boxes (Q3), not the medians. Use the line inside each box.' } : null,
        maxDiff !== diff && maxDiff !== q3Diff && maxDiff > 0 ? { html: (A.max > B.max ? labels[0] : labels[1]) + ', by ' + fmt(maxDiff), tag: 'misread', note: 'That compares the maximums (whisker tips), not the medians. Use the line inside each box.' } : null,
        q1Diff !== diff && q1Diff !== q3Diff && q1Diff !== maxDiff && q1Diff > 0 ? { html: (A.q1 > B.q1 ? labels[0] : labels[1]) + ', by ' + fmt(q1Diff), tag: 'misread', note: 'That compares the left edges of the boxes (Q1), not the medians. Use the line inside each box.' } : null,
        { html: win + ', by ' + fmt(diff + step), tag: 'arithmetic', note: 'Right group, but recount the ticks between the two median lines: each tick is ' + fmt(step) + '.' },
        { html: lose + ', by ' + fmt(diff + step), tag: 'misread', note: 'Other group, and the gap is off by one tick. Read each median line straight down to the axis.' }
      ]);
      return {
        prompt: 'The box plots compare the ' + ctx + ' for two groups. <b>Which group has the greater median, and by how much?</b>',
        figure: fig, answer: ch.answer, traps: ch.traps,
        hints: ['The median is the line drawn inside each box, not the edges and not the whiskers.', 'Read each median line against the axis: ' + labels[0] + ' and ' + labels[1] + ' each have one.', 'Subtract the smaller median from the larger one and name the group whose line is farther right.'],
        steps: ['Median of ' + labels[0] + ' = ' + tex(fmt(A.med)) + '; median of ' + labels[1] + ' = ' + tex(fmt(B.med)) + '.', 'Difference: ' + tex(fmt(Math.max(A.med, B.med)) + ' - ' + fmt(Math.min(A.med, B.med)) + ' = ' + fmt(diff)) + '.', win + ' has the greater median, by ' + fmt(diff) + ' ' + c.unit + '.'],
        check: 'Cover the whiskers with your hand and look only at the lines inside the boxes. Which one is farther right?'
      };
    }
    var iA = A.q3 - A.q1, iB = B.q3 - B.q1, rA = A.max - A.min, rB = B.max - B.min;
    var winI = iA > iB ? labels[0] : labels[1], loseI = iA > iB ? labels[1] : labels[0], bigI = Math.max(iA, iB);
    var ch2 = mkChoice(rng, winI + ', IQR = ' + fmt(bigI), [
      { html: loseI + ', IQR = ' + fmt(Math.min(iA, iB)), tag: 'misread', note: 'That is the narrower box. The group with the greater IQR has the wider box (more spread in the middle half).' },
      { html: (rA > rB ? labels[0] : labels[1]) + ', IQR = ' + fmt(Math.max(rA, rB)), tag: 'misread', note: 'That is a range (whisker tip to whisker tip), not an IQR. IQR is the width of the box only.' },
      { html: winI + ', IQR = ' + fmt(iA > iB ? rA : rB), tag: 'misread', note: 'Right group, but you measured whisker to whisker. The IQR is just the box: Q3 − Q1.' },
      { html: loseI + ', IQR = ' + fmt(bigI), tag: 'misread', note: 'That is the right width but the other group\'s label. Check which box is the wider one.' },
      { html: loseI + ', IQR = ' + fmt(iA > iB ? rB : rA), tag: 'misread', note: 'That is the other group measured whisker to whisker. Compare the widths of the boxes only.' }
    ]);
    return {
      prompt: 'The box plots compare the ' + ctx + ' for two groups. <b>Which group has the greater interquartile range (IQR), and what is that IQR?</b>',
      figure: fig, answer: ch2.answer, traps: ch2.traps,
      hints: ['IQR is the width of the box (Q3 − Q1). Ignore the whiskers for this question.', 'Read Q1 and Q3 for each group from the box edges.', 'Subtract for each group; the wider box has the greater IQR.'],
      steps: [labels[0] + ': Q3 − Q1 = ' + tex(fmt(A.q3) + ' - ' + fmt(A.q1) + ' = ' + fmt(iA)) + '.', labels[1] + ': Q3 − Q1 = ' + tex(fmt(B.q3) + ' - ' + fmt(B.q1) + ' = ' + fmt(iB)) + '.', winI + ' has the greater IQR, ' + fmt(bigI) + ' ' + c.unit + '.'],
      check: 'Does your IQR match the width of the wider box on the picture, not the whole whisker-to-whisker length?'
    };
  }
  LOFT.registerSkill({
    id: 'data.boxplot', unit: 1, name: 'Box plots & five-number summary', sol: '8.PS.1',
    blurb: 'Find the median, quartiles, IQR and outliers of a data set; read and compare box plots',
    tags: ['misread', 'arithmetic', 'formula'],
    gen: function (d, rng) {
      if (d < 3) return genBoxBasic(d, rng);
      var r = rng.next();
      if (r < 0.4) return genBoxOutlier(rng);
      if (r < 0.7) return genBoxRead(rng);
      return genBoxCompare(rng);
    }
  });

  /* ================= 2. num.sqrt ================= */
  function isSquare(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
  function nonSquare(rng, lo, hi) { var n; do { n = ri(rng, lo, hi); } while (isSquare(n)); return n; }
  function bracket(n) { var k = Math.floor(Math.sqrt(n)); return [k, k + 1]; }
  function between(a, b) { return fmt(a) + ' and ' + fmt(b); }
  function genSqrtBetween(d, rng) {
    var n = d === 1 ? nonSquare(rng, 10, 99) : nonSquare(rng, 20, 200);
    var neg = d >= 2 && U.chance(rng, 0.45);
    var k = bracket(n)[0];
    var half = Math.floor(n / 2);
    var correct = neg ? between(-(k + 1), -k) : between(k, k + 1);
    var wrongs = [
      { html: neg ? between(k, k + 1) : between(-(k + 1), -k), tag: 'sign', note: neg ? 'Those are the right two whole numbers but with the sign dropped: the question is about −√' + n + ', which is negative.' : 'Those are negative, but √' + n + ' is the positive square root.' },
      { html: neg ? between(-k, -(k - 1)) : between(k - 1, k), tag: 'arithmetic', note: 'Off by one: ' + (k - 1) + '² = ' + ((k - 1) * (k - 1)) + ' and ' + k + '² = ' + (k * k) + '. Is ' + n + ' really between those?' },
      { html: neg ? between(-(k + 2), -(k + 1)) : between(k + 1, k + 2), tag: 'arithmetic', note: 'Off by one: ' + (k + 1) + '² = ' + ((k + 1) * (k + 1)) + ' is already bigger than ' + n + ', so √' + n + ' is less than ' + (k + 1) + '.' },
      { html: neg ? between(-(half + 1), -half) : between(half, half + 1), tag: 'formula', note: 'That looks like half of ' + n + '. A square root undoes squaring, not doubling: which whole number squared is closest to ' + n + '?' }
    ];
    if (neg) wrongs = [wrongs[0], wrongs[1], wrongs[2], wrongs[3]];
    var ch = mkChoice(rng, correct, wrongs);
    var root = (neg ? '-' : '') + '\\sqrt{' + n + '}';
    return {
      prompt: tex(root) + ' lies between which two consecutive integers?',
      answer: ch.answer, traps: ch.traps,
      hints: ['Think of the perfect squares (1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225). Which two is ' + n + ' sandwiched between?' + (neg ? ' Save the negative sign for the very end.' : ''), (k * k) + ' < ' + n + ' < ' + ((k + 1) * (k + 1)) + ', and those squares are ' + k + '² and ' + (k + 1) + '². Take the square root of all three.', neg ? 'So √' + n + ' is between ' + k + ' and ' + (k + 1) + '. A negative flips the order: −' + (k + 1) + ' is less than −' + k + ', so −√' + n + ' is between −' + (k + 1) + ' and −' + k + '.' : 'Square roots keep the order, so √' + n + ' is between √' + (k * k) + ' = ' + k + ' and √' + ((k + 1) * (k + 1)) + ' = ' + (k + 1) + '.'],
      steps: [tex(k + '^2 = ' + (k * k)) + ' and ' + tex((k + 1) + '^2 = ' + ((k + 1) * (k + 1))) + ', and ' + tex((k * k) + ' < ' + n + ' < ' + ((k + 1) * (k + 1))) + '.', 'Taking square roots keeps the order: ' + tex(k + ' < \\sqrt{' + n + '} < ' + (k + 1)) + '.'].concat(neg ? ['Multiplying by −1 reverses the order: ' + tex('-' + (k + 1) + ' < -\\sqrt{' + n + '} < -' + k) + '.', tex(root) + ' is between ' + between(-(k + 1), -k) + '.'] : [tex(root) + ' is between ' + between(k, k + 1) + '.']),
      check: 'Square both of your integers. ' + n + ' must land between the two squares' + (neg ? ', and both answers must be negative' : '') + '.'
    };
  }
  function genSqrtCloser(d, rng) {
    var n, k, lo, hi, guard = 0;
    do { n = d === 1 ? nonSquare(rng, 10, 99) : nonSquare(rng, 20, 200); k = bracket(n)[0]; lo = k * k; hi = (k + 1) * (k + 1); guard++; }
    while (guard < 60 && Math.abs((n - lo) - (hi - n)) < 2); // avoid near-midpoints
    var closer = (n - lo) < (hi - n) ? k : k + 1, other = closer === k ? k + 1 : k;
    var who = U.name(rng);
    var ctxs = [
      who + ' is estimating ' + tex('\\sqrt{' + n + '}') + ' without a calculator. Which whole number is it <b>closest</b> to?',
      'A square poster has an area of ' + n + ' square inches. To the nearest whole inch, how long is each side?',
      'A square garden plot covers ' + n + ' square feet. About how many feet long is one side? Give the nearest whole number.',
      'Which whole number is closest in value to ' + tex('\\sqrt{' + n + '}') + '?'
    ];
    return {
      prompt: pick(rng, ctxs),
      answer: { type: 'numeric', value: closer },
      traps: numTraps(closer, [
        { match: other, tag: 'arithmetic', note: 'That is the other neighbor. ' + n + ' is ' + Math.abs(n - lo) + ' away from ' + lo + ' and ' + Math.abs(hi - n) + ' away from ' + hi + ', so the root is closer to ' + closer + '.' },
        { match: n / 2, tag: 'formula', note: 'That is half of ' + n + '. A square root asks "what number times itself gives ' + n + '?", not "what is half?"' },
        { match: n, tag: 'misread', note: 'That is the area itself. The side length is the square root of the area.' },
        { match: lo === n ? null : lo, tag: 'misread', note: 'That is the perfect square below ' + n + ', not its root. Take the square root of it to get ' + k + '.' }
      ]),
      hints: ['Find the two perfect squares that ' + n + ' sits between. The root is between their square roots.', lo + ' = ' + k + '² and ' + hi + ' = ' + (k + 1) + '². Which of ' + lo + ' and ' + hi + ' is ' + n + ' nearer to?', n + ' is ' + Math.abs(n - lo) + ' from ' + lo + ' and ' + Math.abs(hi - n) + ' from ' + hi + ', so the root is closer to √' + (closer * closer) + '.'],
      steps: [tex(k + '^2 = ' + lo) + ' and ' + tex((k + 1) + '^2 = ' + hi) + ', so ' + tex(k + ' < \\sqrt{' + n + '} < ' + (k + 1)) + '.', 'Distance to ' + lo + ': ' + Math.abs(n - lo) + '. Distance to ' + hi + ': ' + Math.abs(hi - n) + '.', tex('\\sqrt{' + n + '} \\approx ' + closer) + ' (actual value about ' + fmt(U.round(Math.sqrt(n), 2)) + ').'],
      check: 'Square your answer. Is it the closest perfect square to ' + n + '?'
    };
  }
  function genSqrtTenth(rng) {
    var n, r, t, guard = 0;
    do { n = nonSquare(rng, 10, 150); r = Math.sqrt(n); t = Math.round(r * 10) / 10; guard++; }
    while (guard < 80 && Math.abs(r * 10 - Math.floor(r * 10) - 0.5) < 0.15); // unambiguous rounding
    var k = Math.floor(r);
    var ch = mkChoice(rng, fmt(t), [
      { html: fmt(U.round(t + 0.1, 1)), tag: 'arithmetic', note: 'Check: ' + fmt(U.round(t + 0.1, 1)) + '² = ' + fmt(U.round((t + 0.1) * (t + 0.1), 2)) + '. That is farther from ' + n + ' than ' + fmt(t) + '² = ' + fmt(U.round(t * t, 2)) + '.' },
      { html: fmt(U.round(t - 0.1, 1)), tag: 'arithmetic', note: 'Check: ' + fmt(U.round(t - 0.1, 1)) + '² = ' + fmt(U.round((t - 0.1) * (t - 0.1), 2)) + '. That is farther from ' + n + ' than ' + fmt(t) + '² = ' + fmt(U.round(t * t, 2)) + '.' },
      { html: fmt(n / 2), tag: 'formula', note: 'That is half of ' + n + '. Square roots are not halves: ' + fmt(n / 2) + '² is way bigger than ' + n + '.' },
      { html: fmt(k), tag: 'misread', note: 'That is the whole-number estimate. The question asks for the nearest tenth, so go one decimal place further.' }
    ]);
    var lo = k * k, hi = (k + 1) * (k + 1);
    return {
      prompt: 'Which decimal is the best approximation of ' + tex('\\sqrt{' + n + '}') + ' to the <b>nearest tenth</b>?',
      answer: ch.answer, traps: ch.traps,
      hints: ['Start with the two whole numbers the root is between, then decide which tenths to test.', n + ' is between ' + lo + ' and ' + hi + ', so the root is ' + k + '-point-something. Try squaring ' + fmt(t) + ' and its neighbors.', fmt(t) + '² = ' + fmt(U.round(t * t, 2)) + ', which is the closest to ' + n + ' among the tenths.'],
      steps: [tex(k + '^2 = ' + lo + ' < ' + n + ' < ' + hi + ' = ' + (k + 1) + '^2') + ', so ' + tex('\\sqrt{' + n + '}') + ' is between ' + k + ' and ' + (k + 1) + '.', 'Test tenths: ' + tex(fmt(U.round(t - 0.1, 1)) + '^2 = ' + fmt(U.round((t - 0.1) * (t - 0.1), 2))) + ', ' + tex(fmt(t) + '^2 = ' + fmt(U.round(t * t, 2))) + ', ' + tex(fmt(U.round(t + 0.1, 1)) + '^2 = ' + fmt(U.round((t + 0.1) * (t + 0.1), 2))) + '.', tex('\\sqrt{' + n + '} \\approx ' + fmt(t)) + '.'],
      check: 'Square your decimal. It should be the closest of the three nearby tenths to ' + n + '.'
    };
  }
  function orderingHtml(items) { return items.map(function (it) { return tex(it.tex); }).join(', '); }
  function sortedBy(items, keyFn) { return items.slice().sort(function (a, b) { return keyFn(a) - keyFn(b); }); }
  function genSqrtOrder(rng) {
    // 4 numbers: two roots, one decimal, one fraction/whole, all distinct and well separated
    var items, guard = 0;
    do {
      items = [];
      var n1 = nonSquare(rng, 5, 99), n2 = nonSquare(rng, 5, 99);
      items.push({ tex: '\\sqrt{' + n1 + '}', v: Math.sqrt(n1), half: n1 / 2 });
      items.push({ tex: '\\sqrt{' + n2 + '}', v: Math.sqrt(n2), half: n2 / 2 });
      var dec = ri(rng, 15, 99) / 10; items.push({ tex: fmt(dec), v: dec, half: dec });
      if (U.chance(rng, 0.5)) { var w = ri(rng, 2, 9); items.push({ tex: String(w), v: w, half: w }); }
      else { var dn = ri(rng, 5, 39), dd = pick(rng, [2, 4, 5]); items.push({ tex: frac(dn, dd), v: dn / dd, half: dn / dd }); }
      var vs = items.map(function (i) { return i.v; }).sort(function (a, b) { return a - b; });
      var ok = true; for (var i = 1; i < vs.length; i++) if (vs[i] - vs[i - 1] < 0.3) ok = false;
      guard++;
    } while (!ok && guard < 60);
    items = U.shuffle(rng, items);
    var correct = sortedBy(items, function (i) { return i.v; });
    var byHalf = sortedBy(items, function (i) { return i.half; });
    var byRadicand = sortedBy(items, function (i) { return /sqrt/.test(i.tex) ? i.v * i.v : i.v; });
    var reversed = correct.slice().reverse();
    var swapAt = function (arr, i) { var a = arr.slice(); var t0 = a[i]; a[i] = a[i + 1]; a[i + 1] = t0; return a; };
    var swapNote = 'Two neighbors are out of order. Estimate each root to the nearest tenth and compare again.';
    var ch = mkChoice(rng, orderingHtml(correct), [
      { html: orderingHtml(byHalf), tag: 'formula', note: 'This order treats each square root as half the number under it. Estimate each root by the perfect squares around it instead.' },
      { html: orderingHtml(byRadicand), tag: 'formula', note: 'This compares the numbers under the root signs directly with the decimals. √20 is about 4.5, not 20; estimate each root first.' },
      { html: orderingHtml(reversed), tag: 'misread', note: 'That is greatest to least. The question asks for least to greatest.' },
      { html: orderingHtml(swapAt(correct, 1)), tag: 'arithmetic', note: swapNote },
      { html: orderingHtml(swapAt(correct, 0)), tag: 'arithmetic', note: swapNote },
      { html: orderingHtml(swapAt(correct, 2)), tag: 'arithmetic', note: swapNote }
    ]);
    var est = correct.map(function (i) { return tex(i.tex) + ' ≈ ' + fmt(U.round(i.v, 2)); }).join(', ');
    return {
      prompt: 'Order from <b>least to greatest</b>: ' + items.map(function (i) { return tex(i.tex); }).join(', '),
      answer: ch.answer, traps: ch.traps,
      hints: ['Turn every number into a decimal estimate. For a square root, find the two perfect squares around it.', 'Estimate each root to one decimal place (e.g., √' + n1 + ' is between ' + bracket(n1)[0] + ' and ' + bracket(n1)[1] + ').', 'Line up the decimal estimates: ' + est + '.'],
      steps: ['Estimate each value: ' + est + '.', 'Sort the estimates from least to greatest.', 'Least to greatest: ' + orderingHtml(correct) + '.'],
      check: 'Read your list left to right. Does each decimal estimate get bigger every time?'
    };
  }
  LOFT.registerSkill({
    id: 'num.sqrt', unit: 2, name: 'Estimating square roots', sol: '8.NS.1',
    blurb: '√50 is between 7 and 8, and closer to 7',
    tags: ['formula', 'arithmetic', 'sign'],
    gen: function (d, rng) {
      var r = rng.next();
      if (d === 1) return r < 0.55 ? genSqrtBetween(1, rng) : genSqrtCloser(1, rng);
      if (d === 2) return r < 0.5 ? genSqrtBetween(2, rng) : (r < 0.8 ? genSqrtCloser(2, rng) : genSqrtTenth(rng));
      return r < 0.5 ? genSqrtOrder(rng) : (r < 0.8 ? genSqrtTenth(rng) : genSqrtBetween(2, rng));
    }
  });

  /* ================= 3. num.order ================= */
  // Build a mixed real number. kind: 'frac','dec','pct','sci','sqrt','pi','int'
  function mkReal(rng, kind, allowNeg) {
    var neg = allowNeg && U.chance(rng, 0.5), sg = neg ? -1 : 1, sgt = neg ? '-' : '';
    var it = { kind: kind };
    if (kind === 'frac') { var dd = pick(rng, [2, 3, 4, 5, 8]), nn = ri(rng, 1, dd * 4); if (nn % dd === 0) nn++; it.v = sg * nn / dd; it.tex = sgt + frac(nn, dd); it.plain = fmt(U.round(it.v, 3)); }
    else if (kind === 'dec') { var dv = pick(rng, [ri(rng, 1, 99) / 10, ri(rng, 1, 499) / 100]); it.v = sg * dv; it.tex = fmt(it.v); it.digits = parseInt(String(dv).replace('.', ''), 10) * sg; }
    else if (kind === 'pct') { var pv = pick(rng, [ri(rng, 5, 95) * 5, ri(rng, 101, 499), ri(rng, 1, 99)]); if (pv > 100) { sg = 1; sgt = ''; } it.v = sg * pv / 100; it.tex = sgt + pv + '\\%'; it.digits = sg * pv; }
    else if (kind === 'sci') { var m = ri(rng, 11, 89) / 10, e = pick(rng, [-2, -1, 0, 1]); it.v = sg * m * Math.pow(10, e); it.tex = sgt + fmt(m) + ' \\times 10^{' + e + '}'; it.mant = sg * m; it.flipExp = sg * m * Math.pow(10, -e); }
    else if (kind === 'sqrt') { var n = nonSquare(rng, 2, 99); it.v = sg * Math.sqrt(n); it.tex = sgt + '\\sqrt{' + n + '}'; it.digits = sg * n; }
    else if (kind === 'pi') { var mult = pick(rng, [1, 1, 2, 0.5]); it.v = sg * mult * Math.PI; it.tex = sgt + (mult === 1 ? '\\pi' : mult === 2 ? '2\\pi' : '\\frac{\\pi}{2}'); }
    else { var iv = ri(rng, 1, 9); it.v = sg * iv; it.tex = fmt(it.v); }
    return it;
  }
  function approxTex(it) { return tex(it.tex) + ' ≈ ' + fmt(U.round(it.v, 3)); }
  function genOrderSet(d, rng) {
    var kindsD1 = ['frac', 'dec', 'pct', 'sqrt', 'int'], kindsD2 = ['frac', 'dec', 'pct', 'sqrt', 'sci', 'int'], kindsD3 = ['frac', 'dec', 'pct', 'sqrt', 'sci', 'pi'];
    var kinds = d === 1 ? kindsD1 : d === 2 ? kindsD2 : kindsD3;
    var count = d === 1 ? 4 : 5, items, guard = 0, ok;
    do {
      var ks = U.shuffle(rng, kinds).slice(0, count);
      if (d === 3 && ks.indexOf('sci') < 0) ks[0] = 'sci';
      if (d === 3 && ks.indexOf('sqrt') < 0 && ks.indexOf('pi') < 0) ks[1] = 'sqrt';
      items = ks.map(function (k) { return mkReal(rng, k, d >= 2); });
      if (d >= 2 && !items.some(function (i) { return i.v < 0; })) { var j = ri(rng, 0, items.length - 1); items[j] = mkReal(rng, items[j].kind, true); items[j].v = -Math.abs(items[j].v); items[j].tex = items[j].tex.charAt(0) === '-' ? items[j].tex : '-' + items[j].tex; if (items[j].digits != null) items[j].digits = -Math.abs(items[j].digits); if (items[j].mant != null) { items[j].mant = -Math.abs(items[j].mant); items[j].flipExp = -Math.abs(items[j].flipExp); } }
      var vs = items.map(function (i) { return i.v; }).sort(function (a, b) { return a - b; });
      ok = vs.every(function (v) { return Math.abs(v) <= 60; });
      for (var i = 1; i < vs.length; i++) if (vs[i] - vs[i - 1] < 0.1) ok = false;
      guard++;
    } while (!ok && guard < 80);
    return U.shuffle(rng, items);
  }
  function genOrder(d, rng) {
    var items = genOrderSet(d, rng);
    var correct = sortedBy(items, function (i) { return i.v; });
    var byDigits = sortedBy(items, function (i) { return i.digits != null ? i.digits : i.v; });
    var byMant = sortedBy(items, function (i) { return i.mant != null ? i.mant : i.v; });
    var byFlipExp = sortedBy(items, function (i) { return i.flipExp != null ? i.flipExp : i.v; });
    var negFlipped = sortedBy(items, function (i) { return i.v < 0 ? -1000 + Math.abs(i.v) : i.v; });
    var reversed = correct.slice().reverse();
    var swapAt = function (arr, i) { var a = arr.slice(); var t0 = a[i]; a[i] = a[i + 1]; a[i + 1] = t0; return a; };
    var hasSci = items.some(function (i) { return i.kind === 'sci'; }), hasNeg = items.some(function (i) { return i.v < 0; });
    var wrongs = [];
    if (hasNeg) wrongs.push({ html: orderingHtml(negFlipped), tag: 'sign', note: 'The negatives are flipped around. For negatives, the one with the bigger size is the smaller number: −5 is less than −2.' });
    if (hasSci) { wrongs.push({ html: orderingHtml(byFlipExp), tag: 'place-value', note: 'A sci-notation exponent seems flipped: 10 to a negative power makes the number smaller, 10 to a positive power makes it bigger.' }); wrongs.push({ html: orderingHtml(byMant), tag: 'place-value', note: 'Looks like the sci-notation number was placed by its front digits only. Multiply out the power of 10 first.' }); }
    wrongs.push({ html: orderingHtml(byDigits), tag: 'place-value', note: 'Looks like numbers were compared by their digits instead of their values (e.g., treating 0.125 as bigger than 0.3, or 45% as 45). Convert everything to a decimal first.' });
    wrongs.push({ html: orderingHtml(reversed), tag: 'misread', note: 'That is greatest to least. The question asks for least to greatest.' });
    for (var i = 0; i < correct.length - 1; i++) wrongs.push({ html: orderingHtml(swapAt(correct, i)), tag: 'arithmetic', note: 'Two neighbors are swapped. Write each as a decimal to the hundredths and compare again.' });
    var ch = mkChoice(rng, orderingHtml(correct), wrongs);
    var est = correct.map(approxTex).join(', ');
    return {
      prompt: 'Order these numbers from <b>least to greatest</b>:<br>' + items.map(function (i) { return tex(i.tex); }).join(', '),
      answer: ch.answer, traps: ch.traps,
      hints: ['Convert every number to the same form, a decimal, before comparing. Percent → divide by 100; fraction → divide; square root → estimate; π ≈ 3.14.' + (hasSci ? ' For scientific notation, move the decimal point by the exponent.' : ''), 'Decimals so far: ' + items.slice(0, 2).map(approxTex).join(', ') + '. Do the rest the same way.' + (hasNeg ? ' Remember every negative is less than every positive.' : ''), 'All of them: ' + est + '. Now read them off in order.'],
      steps: ['Write each as a decimal: ' + est + '.', hasNeg ? 'Negatives come first (the one farthest from zero is the smallest), then positives.' : 'Compare the decimals place by place, starting at the left.', 'Least to greatest: ' + orderingHtml(correct) + '.'],
      check: 'Say each value as a decimal in the order you chose. Does the list only ever go up?'
    };
  }
  LOFT.registerSkill({
    id: 'num.order', unit: 2, name: 'Ordering real numbers', sol: '8.NS.2',
    blurb: 'Order 3/8, 0.4, 35%, √2 and 1.5 × 10⁻¹ from least to greatest',
    tags: ['place-value', 'sign', 'arithmetic'],
    gen: function (d, rng) { return genOrder(d, rng); }
  });

  /* ================= 4. num.subsets ================= */
  var SETS = ['natural', 'whole', 'integer', 'rational', 'irrational', 'real'];
  function setList(cls) {
    if (cls === 'natural') return ['natural', 'whole', 'integer', 'rational', 'real'];
    if (cls === 'wholeZero') return ['whole', 'integer', 'rational', 'real'];
    if (cls === 'negInt') return ['integer', 'rational', 'real'];
    if (cls === 'rational') return ['rational', 'real'];
    return ['irrational', 'real'];
  }
  function listHtml(arr) { return arr.join(', '); }
  // produce a number of the given class with a display form and a 'why' explanation
  function mkClassified(rng, cls) {
    var out = { cls: cls };
    if (cls === 'natural') {
      var k = ri(rng, 2, 12), form = pick(rng, ['int', 'sqrt', 'frac', 'dec']);
      if (form === 'int') { out.tex = String(k); out.why = k + ' is a counting number.'; }
      else if (form === 'sqrt') { out.tex = '\\sqrt{' + (k * k) + '}'; out.why = '√' + (k * k) + ' = ' + k + ' exactly, because ' + k + '² = ' + (k * k) + '. It is a whole number in disguise.'; out.lookIrr = true; }
      else if (form === 'frac') { var dd = ri(rng, 2, 6); out.tex = frac(k * dd, dd).replace('\\frac', '\\frac'); out.tex = '\\frac{' + (k * dd) + '}{' + dd + '}'; out.why = (k * dd) + '/' + dd + ' = ' + k + ', a whole number, since ' + dd + ' divides ' + (k * dd) + ' evenly.'; out.lookFrac = true; }
      else { out.tex = k + '.0'; out.why = k + '.0 is just ' + k + ' written with a decimal point; it is a counting number.'; out.lookFrac = true; }
    } else if (cls === 'wholeZero') { out.tex = pick(rng, ['0', '\\sqrt{0}', '0.0']); out.why = 'Zero is a whole number but not a natural (counting) number.'; }
    else if (cls === 'negInt') {
      var m = ri(rng, 2, 15), f2 = pick(rng, ['int', 'int', 'sqrt', 'frac']);
      if (f2 === 'int') { out.tex = '-' + m; out.why = '−' + m + ' is a negative integer: integers include negatives, but whole and natural numbers do not.'; }
      else if (f2 === 'sqrt') { out.tex = '-\\sqrt{' + (m * m) + '}'; out.why = '−√' + (m * m) + ' = −' + m + ', a negative integer.'; out.lookIrr = true; }
      else { var d2 = ri(rng, 2, 5); out.tex = '-\\frac{' + (m * d2) + '}{' + d2 + '}'; out.why = '−' + (m * d2) + '/' + d2 + ' = −' + m + ', a negative integer.'; out.lookFrac = true; }
    } else if (cls === 'rational') {
      var f3 = pick(rng, ['frac', 'dec', 'rep', 'rep', 'pct', 'negdec', 'mixed']);
      if (f3 === 'frac') { var a = ri(rng, 1, 11), b = pick(rng, [2, 3, 4, 5, 7, 8]); if (a % b === 0) a++; out.tex = frac(a, b); out.why = 'It is a ratio of two integers, so it is rational (but not an integer because ' + b + ' does not divide ' + a + ' evenly).'; }
      else if (f3 === 'dec') { var dv = ri(rng, 1, 99) / 10; if (Number.isInteger(dv)) dv += 0.5; out.tex = fmt(dv); out.why = fmt(dv) + ' is a terminating decimal, so it can be written as a fraction: rational.'; }
      else if (f3 === 'rep') { var r1 = pick(rng, ['0.\\overline{3}', '0.\\overline{7}', '2.\\overline{18}', '0.\\overline{45}', '1.\\overline{6}', '5.\\overline{2}']); out.tex = r1; out.why = 'A repeating decimal always equals a fraction (for example 0.̅3 = 1/3), so it is rational, not irrational.'; out.lookIrr = true; }
      else if (f3 === 'pct') { var pv = pick(rng, [15, 35, 45, 65, 85, 12, 7]); out.tex = pv + '\\%'; out.why = pv + '% = ' + pv + '/100 = ' + fmt(pv / 100) + ', a ratio of integers: rational.'; }
      else if (f3 === 'negdec') { var nd = -ri(rng, 1, 99) / 10; if (Number.isInteger(nd)) nd -= 0.5; out.tex = fmt(nd); out.why = fmt(nd) + ' is a negative terminating decimal: rational, but not an integer.'; }
      else { var w = ri(rng, 1, 6), nn = ri(rng, 1, 3), ddm = pick(rng, [4, 5, 8]); out.tex = w + '\\frac{' + nn + '}{' + ddm + '}'; out.why = 'A mixed number is a fraction, so it is rational; it is not an integer.'; }
    } else {
      var f4 = pick(rng, ['sqrt', 'sqrt', 'pi', 'pattern', 'negsqrt']);
      if (f4 === 'sqrt') { var n = nonSquare(rng, 2, 99); out.tex = '\\sqrt{' + n + '}'; out.why = n + ' is not a perfect square, so √' + n + ' never terminates or repeats: irrational.'; }
      else if (f4 === 'negsqrt') { var n2 = nonSquare(rng, 2, 60); out.tex = '-\\sqrt{' + n2 + '}'; out.why = n2 + ' is not a perfect square, so −√' + n2 + ' is irrational (the negative sign does not change that).'; }
      else if (f4 === 'pi') { out.tex = pick(rng, ['\\pi', '2\\pi', '-\\pi', '\\frac{\\pi}{4}']); out.why = 'π is irrational, and multiplying or dividing it by a nonzero rational number keeps it irrational.'; }
      else { out.tex = pick(rng, ['0.1010010001\\ldots', '0.123456789101112\\ldots', '5.2122232425\\ldots']); out.why = 'The digits go on forever without a repeating block, so it cannot be written as a fraction: irrational.'; }
    }
    return out;
  }
  function genSubsetsList(d, rng) {
    var classes = d === 1 ? ['natural', 'natural', 'negInt', 'rational', 'irrational'] : d === 2 ? ['natural', 'negInt', 'wholeZero', 'rational', 'rational', 'irrational'] : ['natural', 'negInt', 'wholeZero', 'rational', 'irrational', 'irrational'];
    var cls = pick(rng, classes), it = mkClassified(rng, cls);
    var correct = listHtml(setList(cls));
    var wrongs = [];
    var add = function (list, tag, note) { wrongs.push({ html: listHtml(list), tag: tag, note: note }); };
    if (cls === 'natural' && it.lookIrr) add(setList('irrational'), 'formula', 'A square root is only irrational when the number under it is NOT a perfect square. Here it is, so the root is a whole number.');
    if (cls === 'natural') { add(setList('rational'), 'misread', 'Rational and real are true, but this number is also a counting number, so it belongs to natural, whole and integer too. The question asks for ALL the sets.'); add(setList('wholeZero'), 'misread', 'Almost: it is also a natural (counting) number, because it is a positive whole number.'); add(['natural', 'whole', 'integer', 'real'], 'formula', 'Every integer is also rational (it can be written over 1), so rational belongs on the list.'); }
    if (cls === 'wholeZero') { add(setList('natural'), 'misread', 'Zero is not a natural (counting) number; counting starts at 1. It is a whole number.'); add(setList('negInt'), 'misread', 'Zero is also a whole number: the whole numbers are 0, 1, 2, 3, …'); add(['whole', 'integer', 'real'], 'formula', 'Zero is rational too: 0 = 0/1.'); }
    if (cls === 'negInt') { add(setList('wholeZero'), 'misread', 'Negative numbers are not whole numbers. Whole numbers start at 0 and go up.'); add(setList('natural'), 'misread', 'Negatives are not natural or whole numbers; integers are the first set that includes them.'); if (it.lookIrr) add(setList('irrational'), 'formula', 'The number under the root is a perfect square, so this root is an integer, not irrational.'); add(setList('rational'), 'misread', 'True, but incomplete: it is also an integer (a negative one).'); }
    if (cls === 'rational') { if (it.lookIrr) add(setList('irrational'), 'formula', 'A repeating decimal is rational: the repeating block means it equals a fraction. Only non-repeating, non-terminating decimals are irrational.'); add(setList('negInt'), 'misread', 'It is not an integer; integers have no fractional or decimal part.'); add(setList('natural'), 'misread', 'It is not a whole number, so it cannot be natural, whole or integer. Only rational and real fit.'); add(['irrational', 'real'], 'formula', 'This number can be written as a fraction of integers, which makes it rational, not irrational.'); add(['rational'], 'formula', 'Every rational number is also a real number, so real belongs on the list.'); }
    if (cls === 'irrational') { add(setList('rational'), 'formula', 'This number cannot be written as a fraction of integers: it never terminates or repeats. That makes it irrational.'); add(['irrational'], 'formula', 'Irrational numbers are still real numbers, so real belongs on the list too.'); add(setList('natural'), 'formula', 'This value is not a whole number at all; it is an irrational real number.'); add(['rational', 'irrational', 'real'], 'formula', 'A number is either rational or irrational, never both.'); }
    var ch = mkChoice(rng, correct, wrongs);
    return {
      prompt: 'Which list names <b>all</b> the sets that ' + tex(it.tex) + ' belongs to?',
      answer: ch.answer, traps: ch.traps,
      hints: ['First simplify the number if you can (evaluate a root or a fraction). Then ask: is it a whole number? positive? a fraction? a never-ending non-repeating decimal?', it.why, 'Build the list from the inside out: natural ⊂ whole ⊂ integer ⊂ rational ⊂ real, or irrational ⊂ real. A number in an inner set is in every set outside it.'],
      steps: ['Simplify / identify: ' + it.why, 'Natural numbers are 1, 2, 3, …; whole adds 0; integers add negatives; rationals are all fractions of integers (including terminating and repeating decimals); irrationals are the non-repeating, non-terminating decimals; real covers both.', tex(it.tex) + ' belongs to: ' + correct + '.'],
      check: 'Your list should be a chain. If you said integer, you must also say rational and real. If you said irrational, nothing but real goes with it.'
    };
  }
  function genWhichIrrational(d, rng) {
    var irr = mkClassified(rng, 'irrational');
    var decoys = [];
    var k = ri(rng, 2, 12);
    decoys.push({ tex: '\\sqrt{' + (k * k) + '}', tag: 'formula', note: '√' + (k * k) + ' = ' + k + ' exactly (' + k + '² = ' + (k * k) + '). A root is only irrational when the number inside is not a perfect square.' });
    decoys.push({ tex: pick(rng, ['0.\\overline{3}', '0.\\overline{7}', '0.\\overline{12}', '2.\\overline{6}', '0.\\overline{81}']), tag: 'formula', note: 'The bar means the digits repeat forever in a block, and every repeating decimal equals a fraction, so it is rational.' });
    var a = ri(rng, 1, 9), b = pick(rng, [2, 3, 4, 5, 7, 8, 9]); if (a % b === 0) a++;
    var fracTex = pick(rng, [frac(a, b), '-' + frac(a, b), fmt(ri(rng, 1, 99) / 10 + 0.05), '\\frac{22}{7}']);
    decoys.push({ tex: fracTex, tag: 'formula', note: 'Any fraction of two integers (or a terminating decimal) is rational.' + (fracTex === '\\frac{22}{7}' ? ' 22/7 is only an approximation of π; it is still a fraction, so it is rational.' : '') });
    if (d >= 2) decoys.push({ tex: '-' + ri(rng, 2, 20), tag: 'formula', note: 'Negative integers are rational: −5 = −5/1. Being negative has nothing to do with being irrational.' });
    decoys = U.shuffle(rng, decoys).slice(0, 3);
    var ch = mkChoice(rng, tex(irr.tex), decoys.map(function (dcy) { return { html: tex(dcy.tex), tag: dcy.tag, note: dcy.note }; }));
    var shown = ch.answer.options.join(', ');
    return {
      prompt: pick(rng, [U.name(rng) + ' wrote down four numbers: ' + shown + '. Which one is <b>irrational</b>?', 'Exactly one of these is <b>irrational</b>: ' + shown + '. Which one?', 'Which of ' + shown + ' is <b>irrational</b>?']),
      answer: ch.answer, traps: ch.traps,
      hints: ['An irrational number cannot be written as a fraction of integers. Its decimal goes on forever with no repeating block.', 'Cross off anything you can turn into a fraction: terminating decimals, repeating decimals (bar on top), fractions, integers, and roots of perfect squares.', irr.why],
      steps: ['Rational candidates: ' + decoys.map(function (dcy) { return tex(dcy.tex); }).join(', ') + ' can each be written as a fraction of integers.', 'The remaining number: ' + irr.why, 'The irrational number is ' + tex(irr.tex) + '.'],
      check: 'For your pick, try to write it as a fraction or spot a repeating block. If you can do either, it is rational and you should look again.'
    };
  }
  function genNotInteger(rng) {
    // "Which of these is NOT an integer?" with sqrt / fraction disguises
    var tricky = mkClassified(rng, 'rational');
    var k1 = ri(rng, 2, 12), k2 = ri(rng, 2, 9), d3 = ri(rng, 2, 5);
    var ch = mkChoice(rng, tex(tricky.tex), [
      { html: tex('\\sqrt{' + (k1 * k1) + '}'), tag: 'formula', note: '√' + (k1 * k1) + ' = ' + k1 + ', which is an integer.' },
      { html: tex('-\\frac{' + (k2 * d3) + '}{' + d3 + '}'), tag: 'fraction', note: '−' + (k2 * d3) + '/' + d3 + ' simplifies to −' + k2 + ', an integer. Divide before you decide.' },
      { html: tex('-' + ri(rng, 1, 30)), tag: 'misread', note: 'Negative whole numbers are integers. The integers are …, −2, −1, 0, 1, 2, …' }
    ]);
    var shown2 = ch.answer.options.join(', ');
    return {
      prompt: pick(rng, ['Which of ' + shown2 + ' is <b>not</b> an integer?', 'Three of these are integers in disguise: ' + shown2 + '. Which one is <b>not</b> an integer?']),
      answer: ch.answer, traps: ch.traps,
      hints: ['Integers are the whole numbers and their negatives: no fractional or decimal part left over.', 'Simplify each option first: evaluate roots of perfect squares and divide out fractions.', tricky.why],
      steps: ['Simplify the disguised ones: ' + tex('\\sqrt{' + (k1 * k1) + '} = ' + k1) + ' and ' + tex('-\\frac{' + (k2 * d3) + '}{' + d3 + '} = -' + k2) + ' are integers; a negative whole number is an integer.', tricky.why, 'The non-integer is ' + tex(tricky.tex) + '.'],
      check: 'Can every option but one be written with no fraction and no decimal part? That one is your answer.'
    };
  }
  LOFT.registerSkill({
    id: 'num.subsets', unit: 2, name: 'Real number subsets', sol: '8.NS.2',
    blurb: 'Is √49 natural, whole, integer, rational, irrational? Which of these is irrational?',
    tags: ['formula', 'misread', 'fraction'],
    gen: function (d, rng) {
      var r = rng.next();
      if (d === 1) return r < 0.55 ? genSubsetsList(1, rng) : genWhichIrrational(1, rng);
      if (d === 2) return r < 0.5 ? genSubsetsList(2, rng) : (r < 0.8 ? genWhichIrrational(2, rng) : genNotInteger(rng));
      return r < 0.55 ? genSubsetsList(3, rng) : (r < 0.8 ? genWhichIrrational(3, rng) : genNotInteger(rng));
    }
  });

  /* ================= 5. ratio.percent ================= */
  var SHOP = [
    { item: 'a pair of sneakers', lo: 48, hi: 140, unit: 1 },
    { item: 'a hoodie', lo: 30, hi: 80, unit: 1 },
    { item: 'a phone case', lo: 12, hi: 40, unit: 1 },
    { item: 'wireless earbuds', lo: 40, hi: 160, unit: 1 },
    { item: 'a concert ticket', lo: 45, hi: 180, unit: 1 },
    { item: 'a skateboard', lo: 60, hi: 150, unit: 1 },
    { item: 'a backpack', lo: 25, hi: 90, unit: 1 },
    { item: 'a video game', lo: 20, hi: 70, unit: 1 },
    { item: 'a graphic novel set', lo: 24, hi: 60, unit: 1 },
    { item: 'a water bottle', lo: 15, hi: 45, unit: 1 }
  ];
  var FOOD = [
    { item: 'bubble tea for the group', lo: 18, hi: 48 }, { item: 'pizza', lo: 22, hi: 60 }, { item: 'a sushi order', lo: 30, hi: 70 },
    { item: 'tacos', lo: 20, hi: 45 }, { item: 'smoothies', lo: 14, hi: 36 }, { item: 'a birthday lunch', lo: 40, hi: 95 }
  ];
  var TAXES = [5, 6, 7, 8, 10], TIPS = [15, 18, 20, 25], DISCOUNTS = [10, 15, 20, 25, 30, 40, 50], MARKUPS = [10, 20, 25, 40, 50];
  // integer price that makes pct% of it a clean cents amount (always true for integer price & integer pct)
  function priceFor(rng, g, pct) { var p = ri(rng, g.lo, g.hi); if (pct && (p * pct) % 100 !== 0 && U.chance(rng, 0.6)) { var q = Math.round(p * pct / 100) * 100 / pct; if (Number.isInteger(q) && q >= g.lo && q <= g.hi) p = q; } return p; }
  function dollars(n) { return money(n); }
  function aPct(p) { return (/^(8|11|18|80|81|82|83|84|85|86|87|88|89)$/.test(String(p)) ? 'an ' : 'a ') + p + '%'; }
  var NUMWORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  function pctOf(pct, p) { return U.round(p * pct / 100, 2); }
  function genPctD1(rng) {
    var who = U.name(rng), kind = pick(rng, ['discount', 'discount', 'discountAmt', 'tax', 'tip', 'markup', 'pctOf']);
    if (kind === 'discount' || kind === 'discountAmt') {
      var g = pick(rng, SHOP), pct = pick(rng, DISCOUNTS), price = priceFor(rng, g, pct), off = pctOf(pct, price), sale = U.round(price - off, 2);
      var askSale = kind === 'discount';
      var val = askSale ? sale : off;
      return {
        prompt: who + ' finds ' + g.item + ' that normally costs ' + dollars(price) + ' on sale for ' + pct + '% off. ' + (askSale ? 'What is the <b>sale price</b>?' : 'How much <b>money does ' + who + ' save</b>?'),
        answer: { type: 'numeric', value: val, label: '\\$' },
        traps: numTraps(val, [
          askSale ? { match: off, tag: 'misread', note: 'That is the amount taken off, not the sale price. Subtract it from ' + dollars(price) + ' to get what ' + who + ' actually pays.' } : { match: sale, tag: 'misread', note: 'That is the sale price. The question asks how much is saved, which is just the discount amount.' },
          { match: U.round(price + off, 2), tag: 'sign', note: 'Looks like the discount was added on. A discount lowers the price: subtract.' },
          price - pct > 0 ? { match: U.round(price - pct, 2), tag: 'formula', note: 'Looks like ' + pct + ' dollars came off instead of ' + pct + ' percent. Find ' + pct + '% of ' + dollars(price) + ' first.' } : null,
          { match: U.round(askSale ? price - off / 10 : off / 10, 2), tag: 'place-value', note: 'The decimal slipped a place: ' + pct + '% is ' + fmt(pct / 100) + ', so ' + pct + '% of ' + dollars(price) + ' is ' + dollars(off) + '.' },
          { match: U.round(askSale ? price - off * 10 : off * 10, 2), tag: 'place-value', note: 'The decimal slipped a place: ' + pct + '% is ' + fmt(pct / 100) + ', so ' + pct + '% of ' + dollars(price) + ' is ' + dollars(off) + '.' }
        ]),
        hints: ['Percent off means "take this percent of the price away." Find the percent of the price first.', pct + '% as a decimal is ' + fmt(pct / 100) + '. Multiply: ' + fmt(pct / 100) + ' × ' + fmt(price) + ' = ' + fmt(off) + '. That is the discount.', askSale ? 'Sale price = original − discount = ' + fmt(price) + ' − ' + fmt(off) + '.' : 'The savings are exactly the discount amount you just found.'],
        steps: ['Discount = ' + tex(pct + '\\% \\times ' + fmt(price) + ' = ' + fmt(pct / 100) + ' \\times ' + fmt(price) + ' = ' + fmt(off)) + '.'].concat(askSale ? ['Sale price = ' + tex(fmt(price) + ' - ' + fmt(off) + ' = ' + fmt(sale)) + '.', who + ' pays ' + dollars(sale) + '.'] : [who + ' saves ' + dollars(off) + '.']),
        check: askSale ? 'A ' + pct + '% discount means ' + who + ' pays ' + (100 - pct) + '% of the price. Is your answer about ' + (100 - pct) + '% of ' + dollars(price) + '?' : 'Is your savings amount less than the original price, and does it feel like roughly ' + pct + ' cents of every dollar?'
      };
    }
    if (kind === 'tax' || kind === 'tip') {
      var isTax = kind === 'tax', g2 = isTax ? pick(rng, SHOP) : pick(rng, FOOD), pct2 = isTax ? pick(rng, TAXES) : pick(rng, TIPS);
      var price2 = priceFor(rng, g2, pct2), add = pctOf(pct2, price2), total = U.round(price2 + add, 2);
      var noun = isTax ? 'sales tax' : 'tip';
      return {
        prompt: isTax ? who + ' buys ' + g2.item + ' for ' + dollars(price2) + '. Sales tax is ' + pct2 + '%. What is the <b>total cost</b>?' : who + '\'s friends order ' + g2.item + ' for ' + dollars(price2) + ' and leave ' + aPct(pct2) + ' tip. What is the <b>total</b> they pay?',
        answer: { type: 'numeric', value: total, label: '\\$' },
        traps: numTraps(total, [
          { match: add, tag: 'misread', note: 'That is just the ' + noun + '. The question asks for the total: add it to ' + dollars(price2) + '.' },
          { match: U.round(price2 - add, 2), tag: 'sign', note: 'A ' + noun + ' is added on top of the price, not taken off.' },
          { match: U.round(price2 + add * 10, 2), tag: 'place-value', note: 'The decimal slipped: ' + pct2 + '% = ' + fmt(pct2 / 100) + ', so the ' + noun + ' is ' + dollars(add) + ', not ' + dollars(add * 10) + '.' },
          { match: U.round(price2 + add / 10, 2), tag: 'place-value', note: 'The decimal slipped: ' + pct2 + '% = ' + fmt(pct2 / 100) + ', so the ' + noun + ' is ' + dollars(add) + ', not ' + dollars(add / 10) + '.' },
          { match: U.round(price2 + pct2, 2), tag: 'formula', note: 'Looks like ' + pct2 + ' dollars were added instead of ' + pct2 + ' percent. Find ' + pct2 + '% of ' + dollars(price2) + ' first.' }
        ]),
        hints: ['A ' + noun + ' is extra money added to the price. Find the percent of the price, then add.', pct2 + '% of ' + fmt(price2) + ' is ' + fmt(pct2 / 100) + ' × ' + fmt(price2) + ' = ' + fmt(add) + '.', 'Total = ' + fmt(price2) + ' + ' + fmt(add) + '.'],
        steps: [noun.charAt(0).toUpperCase() + noun.slice(1) + ' = ' + tex(fmt(pct2 / 100) + ' \\times ' + fmt(price2) + ' = ' + fmt(add)) + '.', 'Total = ' + tex(fmt(price2) + ' + ' + fmt(add) + ' = ' + fmt(total)) + '.', 'Shortcut: ' + tex(fmt(1 + pct2 / 100) + ' \\times ' + fmt(price2) + ' = ' + fmt(total)) + '. Total ' + dollars(total) + '.'],
        check: 'The total must be a little more than ' + dollars(price2) + ': about ' + fmt(1 + pct2 / 100) + ' times it. Is yours?'
      };
    }
    if (kind === 'markup') {
      var g3 = pick(rng, SHOP), pct3 = pick(rng, MARKUPS), cost = priceFor(rng, g3, pct3), up = pctOf(pct3, cost), sell = U.round(cost + up, 2);
      return {
        prompt: 'A store buys ' + g3.item + ' for ' + dollars(cost) + ' and marks it up ' + pct3 + '%. What is the <b>selling price</b>?',
        answer: { type: 'numeric', value: sell, label: '\\$' },
        traps: numTraps(sell, [
          { match: up, tag: 'misread', note: 'That is the markup amount. The selling price is the cost plus the markup.' },
          { match: U.round(cost - up, 2), tag: 'sign', note: 'A markup raises the price. Add the markup to the cost.' },
          { match: U.round(cost + up / 10, 2), tag: 'place-value', note: 'The decimal slipped: ' + pct3 + '% = ' + fmt(pct3 / 100) + ', so the markup is ' + dollars(up) + '.' },
          { match: U.round(cost + pct3, 2), tag: 'formula', note: 'Looks like ' + pct3 + ' dollars were added instead of ' + pct3 + ' percent of the cost.' }
        ]),
        hints: ['Markup is a percent of the cost that the store adds on. Find it, then add.', pct3 + '% of ' + fmt(cost) + ' = ' + fmt(pct3 / 100) + ' × ' + fmt(cost) + ' = ' + fmt(up) + '.', 'Selling price = ' + fmt(cost) + ' + ' + fmt(up) + '.'],
        steps: ['Markup = ' + tex(fmt(pct3 / 100) + ' \\times ' + fmt(cost) + ' = ' + fmt(up)) + '.', 'Selling price = ' + tex(fmt(cost) + ' + ' + fmt(up) + ' = ' + fmt(sell)) + '.', 'The store sells it for ' + dollars(sell) + '.'],
        check: 'The selling price should be ' + (100 + pct3) + '% of ' + dollars(cost) + '. Multiply ' + fmt(1 + pct3 / 100) + ' × ' + fmt(cost) + ' to confirm.'
      };
    }
    // pctOf: "what percent of the class..." simple percent of a quantity in a non-money context
    var totalN = pick(rng, [20, 25, 40, 50, 60, 80, 120, 150, 200]), pct4 = pick(rng, [10, 15, 20, 25, 30, 35, 40, 45, 60, 75]);
    var part = totalN * pct4 / 100; if (!Number.isInteger(part)) { pct4 = 50; part = totalN / 2; }
    var ctx4 = pick(rng, [
      ['Of the ' + totalN + ' songs on ' + who + '\'s playlist, ' + pct4 + '% are pop.', 'How many songs are pop?', 'songs'],
      [who + '\'s phone has ' + totalN + ' GB of storage and ' + pct4 + '% is full.', 'How many GB are used?', 'GB'],
      [totalN + ' students were surveyed and ' + pct4 + '% said they bike to school.', 'How many students bike to school?', 'students'],
      [who + ' has ' + totalN + ' followers and ' + pct4 + '% of them liked the latest post.', 'How many likes was that?', 'likes']
    ]);
    return {
      prompt: ctx4[0] + ' ' + ctx4[1],
      answer: { type: 'numeric', value: part, unit: ctx4[2] },
      traps: numTraps(part, [
        { match: totalN - part, tag: 'misread', note: 'That is the part that is NOT in the ' + pct4 + '%. The question asks for the ' + pct4 + '% group itself.' },
        { match: part / 10, tag: 'place-value', note: 'The decimal slipped: ' + pct4 + '% = ' + fmt(pct4 / 100) + ', so ' + pct4 + '% of ' + totalN + ' is ' + fmt(part) + '.' },
        { match: part * 10, tag: 'place-value', note: 'The decimal slipped: ' + pct4 + '% = ' + fmt(pct4 / 100) + ', not ' + fmt(pct4 / 10) + '.' },
        { match: pct4, tag: 'formula', note: 'That is the percent itself. ' + pct4 + '% of ' + totalN + ' means ' + fmt(pct4 / 100) + ' × ' + totalN + '.' }
      ]),
      hints: ['"Percent of" means multiply: change the percent to a decimal and multiply by the total.', pct4 + '% = ' + fmt(pct4 / 100) + '. Multiply by ' + totalN + '.', fmt(pct4 / 100) + ' × ' + totalN + ' = ' + fmt(part) + '.'],
      steps: [tex(pct4 + '\\% = ' + fmt(pct4 / 100)) + '.', tex(fmt(pct4 / 100) + ' \\times ' + totalN + ' = ' + fmt(part)) + '.', fmt(part) + ' ' + ctx4[2] + '.'],
      check: pct4 + '% is ' + (pct4 < 50 ? 'less' : pct4 > 50 ? 'more' : 'exactly half') + (pct4 === 50 ? '' : ' than half') + ' of ' + totalN + '. Does your answer fit that?'
    };
  }
  function genPctD2(rng) {
    var who = U.name(rng), kind = pick(rng, ['taxOnSale', 'taxOnSale', 'change', 'tipSplit']);
    if (kind === 'taxOnSale') {
      var g = pick(rng, SHOP), pct = pick(rng, DISCOUNTS), tax = pick(rng, TAXES), price = priceFor(rng, g, pct);
      var off = pctOf(pct, price), sale = U.round(price - off, 2), taxAmt = U.round(sale * tax / 100, 2), total = U.round(sale + taxAmt, 2);
      var taxOnFull = U.round(price * tax / 100, 2);
      return {
        prompt: who + ' buys ' + g.item + ' with a regular price of ' + dollars(price) + '. It is ' + pct + '% off, and then ' + tax + '% sales tax is added to the sale price. What is the <b>final total</b>? Round to the nearest cent.',
        answer: { type: 'numeric', value: total, label: '\\$', tolerance: 0.011 },
        traps: numTraps(total, [
          { match: U.round(sale + taxOnFull, 2), tag: 'formula', note: 'The tax was figured on the full ' + dollars(price) + '. Tax applies to what is actually charged: the sale price ' + dollars(sale) + '.' },
          { match: sale, tag: 'misread', note: 'That is the sale price before tax. Add ' + tax + '% of it for the final total.' },
          { match: U.round(price - off + off * tax / 100, 2) === total ? null : U.round(price * (1 - pct / 100 + tax / 100), 2), tag: 'formula', note: 'Looks like the percents were combined into one step (−' + pct + '% + ' + tax + '%). The two percents use different bases, so do them one at a time.' },
          { match: U.round(price + off + taxAmt, 2), tag: 'sign', note: 'The discount should lower the price before tax, not raise it.' },
          { match: U.round(sale - taxAmt, 2), tag: 'sign', note: 'Tax is added, not subtracted. Sale price plus tax.' }
        ]),
        hints: ['Two steps, in order: first the discount gives the sale price, then the tax is a percent of THAT sale price.', 'Sale price: ' + fmt(price) + ' − ' + fmt(pct / 100) + ' × ' + fmt(price) + ' = ' + fmt(sale) + '.', 'Tax: ' + fmt(tax / 100) + ' × ' + fmt(sale) + ' = ' + fmt(taxAmt) + '. Add it to the sale price.'],
        steps: ['Discount: ' + tex(fmt(pct / 100) + ' \\times ' + fmt(price) + ' = ' + fmt(off)) + ', so the sale price is ' + tex(fmt(price) + ' - ' + fmt(off) + ' = ' + fmt(sale)) + '.', 'Tax on the sale price: ' + tex(fmt(tax / 100) + ' \\times ' + fmt(sale) + ' \\approx ' + fmt(taxAmt)) + '.', 'Total: ' + tex(fmt(sale) + ' + ' + fmt(taxAmt) + ' = ' + fmt(total)) + '. ' + who + ' pays ' + dollars(total) + '.'],
        check: 'The total should be a bit more than the sale price ' + dollars(sale) + ' but still less than the original ' + dollars(price) + '.'
      };
    }
    if (kind === 'change') {
      // percent increase or decrease with a whole-percent answer
      var pctC = pick(rng, [10, 20, 25, 40, 50, 60, 75, 80, 100, 150]), inc = U.chance(rng, 0.5);
      if (!inc && pctC >= 100) pctC = pick(rng, [20, 25, 40, 50, 60, 75]);
      var base = pick(rng, [20, 40, 60, 80, 100, 120, 200, 240, 300, 400, 500]);
      var newV = inc ? base * (1 + pctC / 100) : base * (1 - pctC / 100);
      var ctxC = pick(rng, [
        [who + '\'s followers went from ' + base + ' to ' + fmt(newV) + '.', 'followers'],
        ['A streaming plan went from $' + base + ' to $' + fmt(newV) + ' a year.', 'dollars'],
        ['Tickets to the school play went from ' + base + ' sold last year to ' + fmt(newV) + ' this year.', 'tickets'],
        [who + '\'s weekly screen time went from ' + base + ' minutes to ' + fmt(newV) + ' minutes.', 'minutes'],
        ['A video game\'s price went from $' + base + ' to $' + fmt(newV) + '.', 'dollars']
      ]);
      var diff = Math.abs(newV - base);
      return {
        prompt: ctxC[0] + ' What is the <b>percent ' + (inc ? 'increase' : 'decrease') + '</b>?',
        answer: { type: 'numeric', value: pctC, unit: '%' },
        traps: numTraps(pctC, [
          { match: U.round(diff / newV * 100, 2), tag: 'formula', note: 'Looks like the change was divided by the new amount. Percent change always compares to the ORIGINAL amount, ' + fmt(base) + '.' },
          { match: diff, tag: 'misread', note: 'That is the actual change in ' + ctxC[1] + ', not the percent. Divide it by the original ' + fmt(base) + ' and multiply by 100.' },
          { match: U.round(diff / base, 2), tag: 'place-value', note: 'That is the change as a decimal. Multiply by 100 to make it a percent.' },
          { match: U.round(newV / base * 100, 2), tag: 'formula', note: 'That is the new amount as a percent of the old one. The percent change is how much that is away from 100%.' }
        ]),
        hints: ['Percent change = (amount of change ÷ original amount) × 100. Find the change first.', 'Change: |' + fmt(newV) + ' − ' + base + '| = ' + fmt(diff) + '. Original: ' + base + '.', fmt(diff) + ' ÷ ' + base + ' = ' + fmt(diff / base) + '. Now make it a percent.'],
        steps: ['Change = ' + tex('|' + fmt(newV) + ' - ' + base + '| = ' + fmt(diff)) + '.', tex('\\frac{' + fmt(diff) + '}{' + base + '} = ' + fmt(diff / base) + ' = ' + pctC + '\\%') + '.', 'Percent ' + (inc ? 'increase' : 'decrease') + ' = ' + pctC + '%.'],
        check: 'Take ' + pctC + '% of the original ' + base + ' and ' + (inc ? 'add it' : 'subtract it') + '. Do you land on ' + fmt(newV) + '?'
      };
    }
    // tipSplit: total with tip, split evenly
    var f = pick(rng, FOOD), tip = pick(rng, TIPS), ppl = pick(rng, [2, 3, 4, 5]);
    var bill, each, guard = 0;
    do { bill = ri(rng, f.lo, f.hi); each = bill * (1 + tip / 100) / ppl; guard++; } while (guard < 40 && Math.abs(each * 100 - Math.round(each * 100)) > 1e-6);
    var tipAmt = U.round(bill * tip / 100, 2), tot = U.round(bill + tipAmt, 2); each = U.round(tot / ppl, 2);
    return {
      prompt: who + ' and ' + NUMWORD[ppl - 1] + ' friend' + (ppl > 2 ? 's' : '') + ' split the cost of ' + f.item + ' evenly. The bill is ' + dollars(bill) + ' and they tip ' + tip + '%. How much does <b>each person pay</b>?',
      answer: { type: 'numeric', value: each, label: '\\$', tolerance: 0.011 },
      traps: numTraps(each, [
        { match: U.round(bill / ppl, 2), tag: 'misread', note: 'That splits the bill but leaves out the tip. Add the ' + tip + '% tip before dividing.' },
        { match: tot, tag: 'misread', note: 'That is the whole total with tip. Divide by ' + ppl + ' people.' },
        { match: U.round((bill - tipAmt) / ppl, 2), tag: 'sign', note: 'The tip is added to the bill, not taken off.' },
        { match: U.round((bill + tipAmt / 10) / ppl, 2), tag: 'place-value', note: 'The tip decimal slipped: ' + tip + '% = ' + fmt(tip / 100) + ', so the tip is ' + dollars(tipAmt) + '.' }
      ]),
      hints: ['Find the total with the tip first, then share it equally.', 'Tip: ' + fmt(tip / 100) + ' × ' + fmt(bill) + ' = ' + fmt(tipAmt) + '. Total: ' + fmt(bill) + ' + ' + fmt(tipAmt) + ' = ' + fmt(tot) + '.', 'Divide ' + fmt(tot) + ' by ' + ppl + ' people.'],
      steps: ['Tip = ' + tex(fmt(tip / 100) + ' \\times ' + fmt(bill) + ' = ' + fmt(tipAmt)) + '.', 'Total = ' + tex(fmt(bill) + ' + ' + fmt(tipAmt) + ' = ' + fmt(tot)) + '.', 'Each person: ' + tex(fmt(tot) + ' \\div ' + ppl + ' = ' + fmt(each)) + ', so ' + dollars(each) + '.'],
      check: 'Multiply your answer by ' + ppl + '. You should get a little more than the ' + dollars(bill) + ' bill.'
    };
  }
  function genPctD3(rng) {
    var who = U.name(rng), kind = pick(rng, ['original', 'original', 'pctFound', 'reverseTax']);
    if (kind === 'original') {
      var g = pick(rng, SHOP), pct = pick(rng, DISCOUNTS), orig = priceFor(rng, g, pct);
      var sale = U.round(orig * (1 - pct / 100), 2);
      return {
        prompt: who + ' paid ' + dollars(sale) + ' for ' + g.item + ' after a ' + pct + '% discount. What was the <b>original price</b>?',
        answer: { type: 'numeric', value: orig, label: '\\$', tolerance: 0.011 },
        traps: numTraps(orig, [
          { match: U.round(sale * (1 + pct / 100), 2), tag: 'formula', note: 'Adding ' + pct + '% back onto the sale price does not undo the discount, because the ' + pct + '% was taken from the ORIGINAL price. Divide by ' + fmt(1 - pct / 100) + ' instead.' },
          { match: U.round(sale + pct, 2), tag: 'formula', note: 'That adds ' + pct + ' dollars, not ' + pct + ' percent. The sale price is ' + (100 - pct) + '% of the original: divide by ' + fmt(1 - pct / 100) + '.' },
          { match: U.round(sale * (1 - pct / 100), 2), tag: 'sign', note: 'That discounts the price a second time. You are going backwards here, so divide rather than multiply.' },
          { match: U.round(sale / (pct / 100), 2), tag: 'formula', note: 'Dividing by ' + fmt(pct / 100) + ' treats the sale price as ' + pct + '% of the original. It is actually ' + (100 - pct) + '%.' }
        ]),
        hints: ['After a ' + pct + '% discount, the sale price is what percent of the original? Start there.', 'Sale price = ' + (100 - pct) + '% of original, so ' + fmt(1 - pct / 100) + ' × original = ' + fmt(sale) + '.', 'Undo the multiplication: original = ' + fmt(sale) + ' ÷ ' + fmt(1 - pct / 100) + '.'],
        steps: ['A ' + pct + '% discount leaves ' + tex('100\\% - ' + pct + '\\% = ' + (100 - pct) + '\\%') + ' of the price.', tex(fmt(1 - pct / 100) + ' \\times p = ' + fmt(sale)) + ', so ' + tex('p = ' + fmt(sale) + ' \\div ' + fmt(1 - pct / 100) + ' = ' + fmt(orig)) + '.', 'Original price ' + dollars(orig) + '.'],
        check: 'Take ' + pct + '% off your original price. Do you get back to ' + dollars(sale) + '?'
      };
    }
    if (kind === 'reverseTax') {
      var g2 = pick(rng, SHOP), tax = pick(rng, [5, 6, 8, 10]), pre = priceFor(rng, g2, tax), tot = U.round(pre * (1 + tax / 100), 2);
      return {
        prompt: 'The receipt for ' + g2.item + ' shows a total of ' + dollars(tot) + ' including ' + tax + '% sales tax. What was the <b>price before tax</b>?',
        answer: { type: 'numeric', value: pre, label: '\\$', tolerance: 0.011 },
        traps: numTraps(pre, [
          { match: U.round(tot * (1 - tax / 100), 2), tag: 'formula', note: 'Taking ' + tax + '% off the total does not undo the tax, because the tax was ' + tax + '% of the smaller pre-tax price. Divide by ' + fmt(1 + tax / 100) + ' instead.' },
          { match: U.round(tot - tax, 2), tag: 'formula', note: 'That removes ' + tax + ' dollars, not ' + tax + ' percent.' },
          { match: U.round(tot * (1 + tax / 100), 2), tag: 'sign', note: 'That adds tax a second time. Going backwards means dividing by ' + fmt(1 + tax / 100) + '.' },
          { match: U.round(tot / (tax / 100), 2), tag: 'formula', note: 'Dividing by ' + fmt(tax / 100) + ' treats the total as only ' + tax + '% of the price. The total is ' + (100 + tax) + '% of the price.' }
        ]),
        hints: ['With tax, the total is more than 100% of the price. Exactly what percent?', 'Total = ' + (100 + tax) + '% of price, so ' + fmt(1 + tax / 100) + ' × price = ' + fmt(tot) + '.', 'Price = ' + fmt(tot) + ' ÷ ' + fmt(1 + tax / 100) + '.'],
        steps: ['Total = ' + tex('(100\\% + ' + tax + '\\%) \\times p = ' + fmt(1 + tax / 100) + 'p') + '.', tex(fmt(1 + tax / 100) + 'p = ' + fmt(tot)) + ' gives ' + tex('p = ' + fmt(tot) + ' \\div ' + fmt(1 + tax / 100) + ' = ' + fmt(pre)) + '.', 'Price before tax: ' + dollars(pre) + '.'],
        check: 'Add ' + tax + '% to your answer. Do you land on ' + dollars(tot) + '?'
      };
    }
    // pctFound: find the percent discount/markup from two prices (whole percent)
    var g3 = pick(rng, SHOP), pct3 = pick(rng, [10, 15, 20, 25, 30, 40, 50, 60, 75]), isUp = U.chance(rng, 0.35);
    var p0, p1, guard = 0;
    do { p0 = ri(rng, g3.lo, g3.hi); p1 = isUp ? p0 * (1 + pct3 / 100) : p0 * (1 - pct3 / 100); guard++; } while (guard < 50 && !Number.isInteger(p1));
    if (!Number.isInteger(p1)) { p0 = 80; p1 = isUp ? 80 * (1 + pct3 / 100) : 80 * (1 - pct3 / 100); }
    var change = Math.abs(p1 - p0);
    return {
      prompt: isUp ? 'A shop bought ' + g3.item + ' for ' + dollars(p0) + ' and sells it for ' + dollars(p1) + '. What <b>percent markup</b> is that?' : g3.item.charAt(0).toUpperCase() + g3.item.slice(1) + ' that cost ' + dollars(p0) + ' last month is now ' + dollars(p1) + '. What <b>percent discount</b> is that?',
      answer: { type: 'numeric', value: pct3, unit: '%' },
      traps: numTraps(pct3, [
        { match: U.round(change / p1 * 100, 1), tag: 'formula', note: 'Looks like the change was divided by the ' + (isUp ? 'selling' : 'new') + ' price. Percent change compares to the original price, ' + dollars(p0) + '.' },
        { match: change, tag: 'misread', note: 'That is the dollar change, not the percent. Divide it by the original ' + dollars(p0) + ' and multiply by 100.' },
        { match: U.round(p1 / p0 * 100, 1), tag: 'formula', note: 'That is the new price as a percent of the old. The percent ' + (isUp ? 'markup' : 'discount') + ' is how far that is from 100%.' },
        { match: U.round(change / p0, 2), tag: 'place-value', note: 'That is the ratio as a decimal. Multiply by 100 to express it as a percent.' }
      ]),
      hints: ['Percent change = change ÷ original × 100. Which price is the original?', 'Change: ' + fmt(change) + '. Original: ' + fmt(p0) + '.', fmt(change) + ' ÷ ' + fmt(p0) + ' = ' + fmt(change / p0) + '. Turn that into a percent.'],
      steps: ['Change = ' + tex('|' + fmt(p1) + ' - ' + fmt(p0) + '| = ' + fmt(change)) + '.', tex('\\frac{' + fmt(change) + '}{' + fmt(p0) + '} = ' + fmt(change / p0) + ' = ' + pct3 + '\\%') + '.', 'Percent ' + (isUp ? 'markup' : 'discount') + ' = ' + pct3 + '%.'],
      check: 'Apply ' + pct3 + '% to ' + dollars(p0) + ' and ' + (isUp ? 'add' : 'subtract') + '. You should land exactly on ' + dollars(p1) + '.'
    };
  }
  LOFT.registerSkill({
    id: 'ratio.percent', unit: 3, name: 'Percents: discount, tax, tip & change', sol: '8.CE.1',
    blurb: 'Sneakers are $80 at 25% off plus 6% tax; what is the total?',
    tags: ['misread', 'formula', 'place-value', 'sign'],
    gen: function (d, rng) { return d === 1 ? genPctD1(rng) : d === 2 ? genPctD2(rng) : genPctD3(rng); }
  });

  /* ================= 6. ratio.probability ================= */
  var BAGS = [
    { container: 'a bag of candies', thing: 'candy', things: 'candies', kinds: ['red', 'green', 'blue', 'yellow', 'orange', 'purple'], draw: 'picks', returnTxt: 'puts it back', keepTxt: 'eats it' },
    { container: 'a jar of marbles', thing: 'marble', things: 'marbles', kinds: ['red', 'blue', 'green', 'white', 'black', 'striped'], draw: 'draws', returnTxt: 'puts it back', keepTxt: 'keeps it out' },
    { container: 'a playlist on shuffle', thing: 'song', things: 'songs', kinds: ['pop', 'hip-hop', 'rock', 'K-pop', 'country', 'indie'], draw: 'plays', returnTxt: 'can repeat songs', keepTxt: 'never repeats a song' },
    { container: 'a hat of names for a raffle', thing: 'name', things: 'names', kinds: ['6th-grade', '7th-grade', '8th-grade'], draw: 'draws', returnTxt: 'puts the name back', keepTxt: 'keeps the name out' },
    { container: 'a drawer of socks', thing: 'sock', things: 'socks', kinds: ['white', 'black', 'gray', 'patterned', 'striped'], draw: 'grabs', returnTxt: 'puts it back', keepTxt: 'keeps it out' },
    { container: 'a stack of game cards', thing: 'card', things: 'cards', kinds: ['red', 'blue', 'green', 'gold'], draw: 'draws', returnTxt: 'puts it back', keepTxt: 'keeps it out' }
  ];
  function fracTex(n, d) { return frac(n, d); }
  function fracVal(n, d) { return n / d; }
  function setup(rng) {
    var B = pick(rng, BAGS), kinds = U.shuffle(rng, B.kinds).slice(0, pick(rng, [2, 3, 3])), total = 0, counts = [];
    kinds.forEach(function () { var c = ri(rng, 2, 7); counts.push(c); total += c; });
    if (total > 20) { counts = counts.map(function (c) { return Math.max(2, Math.floor(c / 2)); }); total = sum(counts); }
    var who = U.name(rng);
    var desc = B.container.charAt(0).toUpperCase() + B.container.slice(1) + ' has ' + joinAnd(counts.map(function (c, i) { return c + ' ' + kinds[i]; })) + ' ' + B.things + ' (' + total + ' in all).';
    return { B: B, kinds: kinds, counts: counts, total: total, who: who, desc: desc };
  }
  function eventPick(rng, S) {
    var i = ri(rng, 0, S.kinds.length - 1), j = U.chance(rng, 0.5) ? i : ri(rng, 0, S.kinds.length - 1);
    return { i: i, j: j, a: S.counts[i], b: S.counts[j], same: i === j };
  }
  function kindName(S, i) { var k = S.kinds[i]; if (S.B.things === 'names') return k; return k; }
  function evTxt(S, i) { var k = S.kinds[i]; return (/^(8th|[aeiou])/i.test(k) ? 'an ' : 'a ') + k + ' ' + S.B.thing; }
  function probHints(S, E, dep) {
    var secondDen = dep ? S.total - 1 : S.total, secondNum = dep ? (E.same ? E.a - 1 : E.b) : E.b;
    return [
      'Two events in a row: find the probability of each one, then multiply. First decide whether the second pick happens with the same ' + S.total + ' ' + S.B.things + ' or with one fewer.',
      'First pick: ' + tex(fracTex(E.a, S.total)) + '. ' + (dep ? 'The ' + S.B.thing + ' is not put back, so the second pick has ' + (S.total - 1) + ' ' + S.B.things + (E.same ? ' and only ' + (E.a - 1) + ' ' + S.kinds[E.i] : '') + ': ' + tex(fracTex(secondNum, secondDen)) + '.' : 'The second pick is from the full set again: ' + tex(fracTex(E.b, S.total)) + '.'),
      'Multiply: ' + tex(fracTex(E.a, S.total) + ' \\times ' + fracTex(secondNum, secondDen)) + ', then reduce.'
    ];
  }
  function probSteps(S, E, dep) {
    var secondDen = dep ? S.total - 1 : S.total, secondNum = dep ? (E.same ? E.a - 1 : E.b) : E.b;
    var num = E.a * secondNum, den = S.total * secondDen, r = reduce(num, den);
    return [
      'P(first is ' + S.kinds[E.i] + ') = ' + tex(fracTex(E.a, S.total)) + '.',
      dep ? 'Without replacement there are ' + (S.total - 1) + ' left' + (E.same ? ' and one fewer ' + S.kinds[E.i] : '') + ': P(second is ' + S.kinds[E.j] + ') = ' + tex(fracTex(secondNum, secondDen)) + '.' : 'With replacement nothing changes: P(second is ' + S.kinds[E.j] + ') = ' + tex(fracTex(E.b, S.total)) + '.',
      tex(fracTex(E.a, S.total) + ' \\times ' + fracTex(secondNum, secondDen) + ' = \\frac{' + num + '}{' + den + '}' + (r[1] !== den ? ' = ' + fracTex(r[0], r[1]) : '')) + '.'
    ];
  }
  function probTraps(S, E, dep, ansVal) {
    var T = S.total, a = E.a, b = E.b;
    var depNum = E.same ? a - 1 : b;
    var list = [];
    if (dep) {
      list.push({ match: fracVal(a * b, T * T), tag: 'formula', note: 'That treats the second pick as if the first ' + S.B.thing + ' went back in. It did not, so the second pick has only ' + (T - 1) + ' ' + S.B.things + (E.same ? ' and one fewer ' + S.kinds[E.i] : '') + '.' });
      list.push({ match: fracVal(a * depNum, T * T), tag: 'fraction', note: 'You lowered the count of ' + S.kinds[E.i] + ' ' + S.B.things + ' but not the total. After one is taken out, the total is ' + (T - 1) + ' as well.' });
      list.push({ match: fracVal(a * (T - 1) + depNum * T, T * (T - 1)), tag: 'formula', note: 'The two probabilities were added. "First AND second" means multiply; adding is for "one OR the other".' });
      if (E.same) list.push({ match: fracVal(a * a, T * (T - 1)), tag: 'formula', note: 'The total went down to ' + (T - 1) + ' but the count of ' + S.kinds[E.i] + ' should go down too: one was already taken out.' });
    } else {
      list.push({ match: fracVal(a * depNum, T * (T - 1)), tag: 'formula', note: 'That is the probability without replacement. Here the first ' + S.B.thing + ' goes back, so the second pick uses the full ' + T + ' again.' });
      list.push({ match: fracVal(a * T + b * T, T * T), tag: 'formula', note: 'The two probabilities were added. "First AND second" means multiply; adding is for "one OR the other".' });
      list.push({ match: fracVal(a * b, T), tag: 'fraction', note: 'Multiply the numerators AND the denominators: ' + a + '/' + T + ' × ' + b + '/' + T + ' has denominator ' + (T * T) + '.' });
      list.push({ match: fracVal(a, T), tag: 'misread', note: 'That is just the first pick. The question asks about both picks happening, so multiply by the second probability too.' });
    }
    return numTraps(ansVal, list.filter(function (t) { return t.match < 1; }), 0.0015);
  }
  function genProb(d, rng) {
    var S = setup(rng), E = eventPick(rng, S);
    var dep = d === 1 ? false : d === 2 ? true : U.chance(rng, 0.5);
    if (dep && E.same && E.a < 2) E.a = S.counts[E.i] = 2;
    var secondDen = dep ? S.total - 1 : S.total, secondNum = dep ? (E.same ? E.a - 1 : E.b) : E.b;
    var num = E.a * secondNum, den = S.total * secondDen, r = reduce(num, den);
    var who = S.who, B = S.B;
    var action = B.things === 'songs' ? who + '\'s playlist ' + (dep ? 'never repeats a song' : 'can repeat songs') + '. Two songs play.' : who + ' ' + B.draw + ' one ' + B.thing + ' at random, ' + (dep ? B.keepTxt : B.returnTxt) + ', and ' + B.draw + ' again.';
    var ask = 'What is the probability that the first is ' + evTxt(S, E.i) + ' <b>and</b> the second is ' + evTxt(S, E.j) + '? Give your answer as a fraction in lowest terms.';
    var prompt = S.desc + ' ' + action + ' ' + ask;
    return {
      prompt: prompt,
      answer: { type: 'numeric', value: num / den, tolerance: 0.0015, label: 'P =' },
      traps: probTraps(S, E, dep, num / den),
      hints: probHints(S, E, dep),
      steps: probSteps(S, E, dep).concat(['P = ' + tex(fracTex(r[0], r[1])) + '.']),
      check: 'Both fractions you multiplied should be less than 1, and your product must be smaller than either one of them.' + (dep ? ' Did the denominator drop to ' + (S.total - 1) + ' on the second pick?' : '')
    };
  }
  function genProbDiff(rng) {
    var S = setup(rng), i = ri(rng, 0, S.kinds.length - 1);
    var a = Math.max(2, S.counts[i]); S.counts[i] = a; S.total = sum(S.counts);
    S.desc = S.desc.replace(/\(\d+ in all\)/, '(' + S.total + ' in all)');
    var T = S.total;
    var withR = reduce(a * a, T * T), without = reduce(a * (a - 1), T * (T - 1));
    var diffN = a * a * (T - 1) - a * (a - 1) * T, diffD = T * T * (T - 1), dr = reduce(diffN, diffD);
    var who = S.who, B = S.B;
    return {
      prompt: S.desc + ' ' + who + ' ' + B.draw + ' two ' + B.things + ' at random. How much <b>greater</b> is the probability that both are ' + S.kinds[i] + ' if the first is replaced before the second pick than if it is not? Give your answer as a fraction in lowest terms.',
      answer: { type: 'numeric', value: diffN / diffD, tolerance: 0.0015 },
      traps: numTraps(diffN / diffD, [
        { match: withR[0] / withR[1], tag: 'misread', note: 'That is the with-replacement probability by itself. The question asks for the difference between the two probabilities.' },
        { match: without[0] / without[1], tag: 'misread', note: 'That is the without-replacement probability by itself. Subtract it from the with-replacement probability.' },
        { match: (withR[0] * without[1] + without[0] * withR[1]) / (withR[1] * without[1]), tag: 'formula', note: 'The two probabilities were added. "How much greater" means subtract.' },
        { match: (a * a - a * (a - 1)) / (T * T), tag: 'fraction', note: 'The denominators are different (' + (T * T) + ' and ' + (T * (T - 1)) + '), so you cannot just subtract numerators. Find a common denominator first.' }
      ].filter(function (t) { return t.match < 1 && t.match > 0; }), 0.0015),
      hints: ['Work out both probabilities separately: with replacement (independent) and without (dependent). Then subtract.', 'With replacement: ' + tex(fracTex(a, T) + ' \\times ' + fracTex(a, T) + ' = ' + fracTex(withR[0], withR[1])) + '. Without: ' + tex(fracTex(a, T) + ' \\times ' + fracTex(a - 1, T - 1) + ' = ' + fracTex(without[0], without[1])) + '.', 'Subtract with a common denominator: ' + tex(fracTex(withR[0], withR[1]) + ' - ' + fracTex(without[0], without[1])) + '.'],
      steps: ['With replacement: ' + tex(fracTex(a, T) + ' \\times ' + fracTex(a, T) + ' = ' + fracTex(withR[0], withR[1])) + '.', 'Without replacement: ' + tex(fracTex(a, T) + ' \\times ' + fracTex(a - 1, T - 1) + ' = ' + fracTex(without[0], without[1])) + '.', 'Difference: ' + tex(fracTex(withR[0], withR[1]) + ' - ' + fracTex(without[0], without[1]) + ' = ' + fracTex(dr[0], dr[1])) + '.', 'With replacement is greater by ' + tex(fracTex(dr[0], dr[1])) + '.'],
      check: 'Your difference should be positive and smaller than either probability. Replacing makes "both the same" more likely because the matching ' + B.thing + ' is still in there.'
    };
  }
  function genSpinners(rng) {
    var who = U.name(rng);
    var n1 = pick(rng, [4, 5, 6, 8]), n2 = pick(rng, [3, 4, 5, 6]), face = ri(rng, 1, 6);
    var spinner = function (n) { return { act: 'spins a spinner with ' + n + ' equal sections numbered 1–' + n, total: n }; };
    var objs = [
      (function () { var o = spinner(n1); var evs = [{ txt: 'lands on an even number', fav: Math.floor(n1 / 2) }, { txt: 'lands on a number greater than ' + (n1 - 2), fav: 2 }, { txt: 'lands on ' + n1, fav: 1 }]; var e = pick(rng, evs); o.event = e.txt; o.fav = e.fav; return o; })(),
      (function () { var o = { act: 'rolls a number cube', total: 6 }; var evs = [{ txt: 'shows a ' + face, fav: 1 }, { txt: 'shows a number less than 3', fav: 2 }, { txt: 'shows an odd number', fav: 3 }, { txt: 'shows a 5 or 6', fav: 2 }]; var e = pick(rng, evs); o.event = e.txt; o.fav = e.fav; return o; })(),
      { act: 'flips a coin', total: 2, event: pick(rng, ['shows heads', 'shows tails']), fav: 1 },
      (function () { var o = spinner(n2); o.event = 'lands on ' + ri(rng, 1, n2); o.fav = 1; return o; })()
    ];
    var two = U.shuffle(rng, objs).slice(0, 2);
    if (two[0].act === two[1].act) two[1] = objs[2];
    var a = two[0].fav, T1 = two[0].total, b = two[1].fav, T2 = two[1].total;
    var shapes = [null, null, two[0].event, two[1].event];
    var num = a * b, den = T1 * T2, r = reduce(num, den);
    return {
      prompt: who + ' ' + two[0].act + ' and ' + two[1].act + '. What is the probability that the first ' + shapes[2] + ' <b>and</b> the second ' + shapes[3] + '? Give your answer as a fraction in lowest terms.',
      answer: { type: 'numeric', value: num / den, tolerance: 0.0015, label: 'P =' },
      traps: numTraps(num / den, [
        { match: (a * T2 + b * T1) / (T1 * T2), tag: 'formula', note: 'The two probabilities were added. For "this AND that" with separate objects, multiply.' },
        { match: a / T1, tag: 'misread', note: 'That is only the first event. Multiply by the probability of the second event too.' },
        { match: b / T2, tag: 'misread', note: 'That is only the second event. Multiply by the probability of the first event too.' },
        { match: (a * b) / (T1 + T2), tag: 'fraction', note: 'Denominators multiply too: ' + T1 + ' × ' + T2 + ' = ' + (T1 * T2) + ' equally likely outcomes in all.' }
      ].filter(function (t) { return t.match < 1; }), 0.0015),
      hints: ['These two objects do not affect each other, so the events are independent: multiply the two probabilities.', 'First: ' + tex(fracTex(a, T1)) + ' (' + a + ' favorable out of ' + T1 + '). Second: ' + tex(fracTex(b, T2)) + '.', 'Multiply numerators and denominators: ' + tex(fracTex(a, T1) + ' \\times ' + fracTex(b, T2)) + ', then reduce.'],
      steps: ['P(first ' + shapes[2] + ') = ' + tex(fracTex(a, T1)) + '.', 'P(second ' + shapes[3] + ') = ' + tex(fracTex(b, T2)) + '.', 'Independent events: ' + tex(fracTex(a, T1) + ' \\times ' + fracTex(b, T2) + ' = \\frac{' + num + '}{' + den + '}' + (r[1] !== den ? ' = ' + fracTex(r[0], r[1]) : '')) + '.'],
      check: 'There are ' + (T1 * T2) + ' equally likely combined outcomes. Does your fraction equal (favorable combos) / ' + (T1 * T2) + '?'
    };
  }
  LOFT.registerSkill({
    id: 'ratio.probability', unit: 3, name: 'Compound probability', sol: '8.PS.3',
    blurb: 'Two candies drawn without replacement: P(red, then red)?',
    tags: ['formula', 'fraction', 'misread'],
    gen: function (d, rng) {
      var r = rng.next();
      if (d === 1) return r < 0.6 ? genProb(1, rng) : genSpinners(rng);
      if (d === 2) return genProb(2, rng);
      return r < 0.65 ? genProb(3, rng) : genProbDiff(rng);
    }
  });
})();
