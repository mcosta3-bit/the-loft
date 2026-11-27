/* The Loft — Unit 4 (functions & y = mx + b) and Unit 9 (scatterplots). Plain browser JS. */
(function () {
  var LOFT = window.LOFT, U = LOFT.util;
  var T = U.tex, R = U.randInt, P = U.pick, F = U.fmt, C = U.chance;

  /* ---------- small helpers ---------- */
  function pt(x, y) { return '(' + F(x) + ', ' + F(y) + ')'; }
  function ptT(x, y) { return T(pt(x, y)); }
  function $$(n) { return Number.isInteger(n) ? '$' + F(n) : U.money(n); }
  function reduce(n, d) { if (d < 0) { n = -n; d = -d; } var g = U.gcd(n, d); return [n / g, d / g]; }
  // slope as TeX / plain / coefficient for U.poly
  function mTex(n, d) { var r = reduce(n, d); return r[1] === 1 ? F(r[0]) : U.frac(r[0], r[1]); }
  function mCoef(n, d) { var r = reduce(n, d); return r[1] === 1 ? r[0] : U.frac(r[0], r[1]); }
  function eqTex(n, d, b, v) { return 'y = ' + U.poly([{ c: mCoef(n, d), v: v || 'x' }, { c: b }]); }
  function rhsTex(n, d, b, v) { return U.poly([{ c: mCoef(n, d), v: v || 'x' }, { c: b }]); }
  function decEqTex(m, b, v) { return 'y = ' + U.poly([{ c: m, v: v || 'x' }, { c: b }]); }
  function plainLinear(n, d, b, v) {
    v = v || 'x'; var r = reduce(n, d), s;
    if (r[0] === 0) return F(b);
    s = r[1] === 1 ? U.coef(r[0], v) : U.fracPlain(r[0], r[1]) + v;
    if (b > 0) s += ' + ' + F(b); else if (b < 0) s += ' - ' + F(-b);
    return s;
  }
  function plainDec(m, b, v) {
    v = v || 'x'; var s;
    if (m === 0) return F(b);
    s = U.coef(m, v);
    if (b > 0) s += ' + ' + F(b); else if (b < 0) s += ' - ' + F(-b);
    return s;
  }
  function table(xs, ys, hx, hy) {
    var s = '<table class="fig tbl"><tr><th>' + hx + '</th>';
    xs.forEach(function (x) { s += '<td>' + (typeof x === 'number' ? F(x) : x) + '</td>'; });
    s += '</tr><tr><th>' + hy + '</th>';
    ys.forEach(function (y) { s += '<td>' + (typeof y === 'number' ? F(y) : y) + '</td>'; });
    return s + '</tr></table>';
  }
  function pairsTex(xs, ys) {
    var parts = []; for (var i = 0; i < xs.length; i++) parts.push(pt(xs[i], ys[i]));
    return T('\\{' + parts.join(',\\ ') + '\\}');
  }
  function setStr(arr) { var u = []; arr.forEach(function (v) { if (u.indexOf(v) < 0) u.push(v); }); u.sort(function (a, b) { return a - b; }); return '{' + u.map(F).join(', ') + '}'; }
  function distinctInts(rng, k, lo, hi) {
    var out = [], guard = 0;
    while (out.length < k && guard++ < 400) { var v = R(rng, lo, hi); if (out.indexOf(v) < 0) out.push(v); }
    while (out.length < k) out.push(hi + out.length);
    return out;
  }
  // drop traps that equal the answer, duplicate each other, or are malformed; cap at 4
  function finish(p) {
    var a = p.answer, out = [];
    (p.traps || []).forEach(function (t) {
      if (!t || t.match == null) return;
      if (a.type === 'numeric' && (typeof t.match !== 'number' || !isFinite(t.match))) return;
      if (a.type === 'choice' && (t.match === a.correct || !a.options[t.match])) return;
      var txt = String(t.match);
      if (a.type === 'expression' && !U.compileExpr(txt)) return;
      if (U.checkAnswer(a, txt).correct) return;
      var dup = out.some(function (o) {
        if (a.type === 'numeric') return Math.abs(o.match - t.match) < 0.011;
        if (a.type === 'expression') return U.exprEquivalent(String(o.match), txt);
        return String(o.match) === txt;
      });
      if (dup) return;
      out.push(t);
    });
    p.traps = out.slice(0, 4);
    return p;
  }
  var SLOPES = {
    1: [[1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [3, 1]],
    2: [[-1, 1], [-2, 1], [-3, 2], [3, 2], [2, 3], [-1, 2], [1, 2], [3, 1], [-3, 1], [2, 1], [-2, 3]],
    3: [[2, 3], [-2, 3], [3, 4], [-3, 4], [5, 2], [-5, 2], [1, 3], [-1, 3], [4, 3], [-4, 3], [3, 2], [-3, 2], [1, 4], [-1, 4], [5, 3]]
  };
  // a line through two lattice points inside a square grid [-G, G], integer y-intercept
  function lineOnGrid(rng, G, slopes) {
    for (var k = 0; k < 120; k++) {
      var s = P(rng, slopes), n = s[0], d = s[1];
      var x1 = R(rng, -G + 1, G - 1); if (x1 % d !== 0) continue;
      var y1 = R(rng, -G + 1, G - 1);
      var b = y1 - n * x1 / d;
      if (Math.abs(b) > G - 1) continue;
      var dir = C(rng, 0.5) ? 1 : -1;
      var x2 = x1 + dir * d, y2 = y1 + dir * n;
      if (Math.abs(x2) > G - 1 || Math.abs(y2) > G - 1) continue;
      if (x1 === 0 && x2 === 0) continue;
      return { n: n, d: d, m: n / d, b: b, x1: x1, y1: y1, x2: x2, y2: y2 };
    }
    return { n: 1, d: 1, m: 1, b: 1, x1: 0, y1: 1, x2: 2, y2: 3 };
  }
  function gridFig(G, L, extra) {
    var o = { min: -G, max: G, labelEvery: G <= 6 ? 1 : 2, lines: [{ m: L.m, b: L.b }], points: [{ x: L.x1, y: L.y1, label: 'A' }, { x: L.x2, y: L.y2, label: 'B' }] };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return U.svgGrid(o);
  }
  function riseRun(L) { return { rise: L.y2 - L.y1, run: L.x2 - L.x1 }; }

  /* ---------- real-life contexts (used by fn.equation and fn.interpret) ---------- */
  // start(b, name): opening clause; up(m)/down(m): rate clause; bMean/mMean: meaning of the numbers
  var CTX = [
    { key: 'savings', x: 'weeks', xq: 'the number of weeks that have passed', yq: 'the total amount saved so far', money: true, neg: true, small: true,
      start: function (b, N) { return N + ' has ' + $$(b) + ' saved'; },
      up: function (m) { return 'adds ' + $$(m) + ' every week'; }, down: function (m) { return 'spends ' + $$(m) + ' of it every week'; },
      bMean: function (b) { return 'the ' + $$(b) + ' already saved before any weeks pass'; },
      mMean: function (m) { return 'how much the savings change each week (' + $$(Math.abs(m)) + ' per week)'; },
      mRates: { 1: [5, 10, 2, 4], 2: [15, 12, 8, 6], 3: [7.5, 12.5, 4.5, 2.5] }, bVals: { 1: [20, 30, 10, 50], 2: [40, 25, 60, 35], 3: [42, 18.5, 65, 27] } },
    { key: 'babysit', x: 'hours', xq: 'the number of hours of babysitting', yq: 'the total amount charged', money: true, neg: false, small: true,
      start: function (b, N) { return N + ' charges a flat ' + $$(b) + ' fee'; },
      up: function (m) { return 'plus ' + $$(m) + ' per hour of babysitting'; },
      bMean: function (b) { return 'the ' + $$(b) + ' flat fee, charged even for 0 hours'; },
      mMean: function (m) { return 'the ' + $$(m) + ' earned for each extra hour'; },
      mRates: { 1: [8, 10, 12, 5], 2: [9, 11, 14, 7], 3: [7.5, 12.5, 9.5, 10.5] }, bVals: { 1: [5, 10, 15, 20], 2: [12, 6, 18, 8], 3: [7.5, 12.5, 4.5, 9] } },
    { key: 'phone', x: 'GB of data', xq: 'the number of GB of data used', yq: 'the total monthly bill', money: true, neg: false, small: true,
      start: function (b) { return 'A phone plan costs ' + $$(b) + ' per month'; },
      up: function (m) { return 'plus ' + $$(m) + ' for each GB of data'; },
      bMean: function (b) { return 'the ' + $$(b) + ' monthly charge before any data is used'; },
      mMean: function (m) { return 'the ' + $$(m) + ' added for each GB of data'; },
      mRates: { 1: [5, 8, 10, 4], 2: [6, 9, 7, 12], 3: [2.5, 4.5, 7.5, 1.5] }, bVals: { 1: [20, 30, 25, 15], 2: [35, 28, 45, 22], 3: [19.5, 32.5, 27.5, 40] } },
    { key: 'boba', x: 'drinks', xq: 'the number of drinks ordered', yq: 'the total cost of the order', money: true, neg: false, small: true,
      start: function (b) { return 'A bubble tea delivery order has a delivery fee of ' + $$(b); },
      up: function (m) { return 'plus ' + $$(m) + ' per drink'; },
      bMean: function (b) { return 'the ' + $$(b) + ' delivery fee, paid no matter how many drinks'; },
      mMean: function (m) { return 'the ' + $$(m) + ' price of each drink'; },
      mRates: { 1: [5, 6, 4, 7], 2: [6, 8, 5, 7], 3: [5.5, 6.25, 4.75, 7.5] }, bVals: { 1: [3, 2, 4, 5], 2: [4, 6, 3, 5], 3: [3.5, 2.75, 4.5, 6] } },
    { key: 'tickets', x: 'tickets', xq: 'the number of tickets bought', yq: 'the total price paid', money: true, neg: false, small: false,
      start: function (b) { return 'A ticket resale site charges a service fee of ' + $$(b) + ' per order'; },
      up: function (m) { return 'plus ' + $$(m) + ' per ticket'; },
      bMean: function (b) { return 'the ' + $$(b) + ' service fee, charged once per order'; },
      mMean: function (m) { return 'the ' + $$(m) + ' price of each ticket'; },
      mRates: { 1: [40, 50, 30, 60], 2: [45, 35, 55, 65], 3: [42.5, 37.5, 52.5, 48] }, bVals: { 1: [10, 12, 15, 8], 2: [14, 9, 11, 16], 3: [12.5, 8.75, 9.5, 11.25] } },
    { key: 'bike', x: 'hours', xq: 'the number of hours of riding', yq: 'the distance from home in miles', money: false, neg: true, small: true, unit: 'miles',
      start: function (b, N) { return N + ' starts a bike ride ' + F(b) + ' miles from home'; },
      up: function (m) { return 'rides away from home at ' + F(m) + ' miles per hour'; }, down: function (m) { return 'rides toward home at ' + F(m) + ' miles per hour'; },
      bMean: function (b) { return 'the ' + F(b) + ' miles from home at the start of the ride'; },
      mMean: function (m) { return 'the speed, ' + F(Math.abs(m)) + ' miles for every hour of riding'; },
      mRates: { 1: [2, 3, 4, 5], 2: [6, 8, 4, 3], 3: [2.5, 4.5, 7.5, 3.5] }, bVals: { 1: [1, 2, 3, 4], 2: [5, 6, 3, 2], 3: [1.5, 2.5, 6, 4.5] } },
    { key: 'storage', x: 'games', xq: 'the number of games installed', yq: 'the total storage used in GB', money: false, neg: true, small: true, unit: 'GB',
      start: function (b, N) { return N + "'s phone already has " + F(b) + ' GB of storage used'; },
      up: function (m) { return 'each new game adds ' + F(m) + ' GB'; }, down: function (m) { return 'each game deleted frees up ' + F(m) + ' GB'; },
      bMean: function (b) { return 'the ' + F(b) + ' GB already used before any games'; },
      mMean: function (m) { return 'the ' + F(Math.abs(m)) + ' GB change in storage per game'; },
      mRates: { 1: [1, 2, 3, 4], 2: [2, 3, 5, 4], 3: [1.5, 2.5, 0.5, 3.5] }, bVals: { 1: [2, 3, 4, 5], 2: [12, 20, 15, 8], 3: [14.5, 22, 9.5, 31] } },
    { key: 'temp', x: 'hours after noon', xq: 'the number of hours after noon', yq: 'the temperature at that time', money: false, neg: true, small: false, unit: '°F',
      start: function (b) { return 'At noon the temperature is ' + F(b) + '°F'; },
      up: function (m) { return 'it rises ' + F(m) + '°F each hour'; }, down: function (m) { return 'it drops ' + F(m) + '°F each hour'; },
      bMean: function (b) { return 'the ' + F(b) + '°F temperature at noon, when 0 hours have passed'; },
      mMean: function (m) { return 'the temperature change each hour, ' + F(Math.abs(m)) + '°F per hour'; },
      mRates: { 1: [2, 3, 4, 5], 2: [3, 4, 6, 2], 3: [2.5, 1.5, 3.5, 4.5] }, bVals: { 1: [60, 70, 50, 40], 2: [68, 54, 72, 45], 3: [71, 63, 58, 66] } },
    { key: 'candle', x: 'hours', xq: 'the number of hours the candle has burned', yq: 'the height of the candle in cm', money: false, neg: true, onlyNeg: true, small: true, unit: 'cm',
      start: function (b) { return 'A candle is ' + F(b) + ' cm tall when it is lit'; },
      down: function (m) { return 'burns down ' + F(m) + ' cm every hour'; },
      bMean: function (b) { return 'the ' + F(b) + ' cm starting height before it burns'; },
      mMean: function (m) { return 'how much height is lost each hour (' + F(Math.abs(m)) + ' cm per hour)'; },
      mRates: { 1: [1, 2, 3], 2: [2, 3, 4], 3: [1.5, 2.5, 0.5] }, bVals: { 1: [8, 9, 10, 7], 2: [20, 24, 18, 30], 3: [22.5, 15, 27, 19.5] } },
    { key: 'tank', x: 'minutes', xq: 'the number of minutes since the drain opened', yq: 'the gallons of water in the tank', money: false, neg: true, onlyNeg: true, small: false, unit: 'gallons',
      start: function (b) { return 'A fish tank holds ' + F(b) + ' gallons when the drain is opened'; },
      down: function (m) { return 'it drains ' + F(m) + ' gallons per minute'; },
      bMean: function (b) { return 'the ' + F(b) + ' gallons in the tank at the start'; },
      mMean: function (m) { return 'the ' + F(Math.abs(m)) + ' gallons drained each minute'; },
      mRates: { 1: [2, 3, 4, 5], 2: [6, 4, 8, 3], 3: [2.5, 1.5, 4.5, 7.5] }, bVals: { 1: [30, 40, 50, 60], 2: [48, 36, 60, 72], 3: [45, 52.5, 37.5, 66] } },
    { key: 'stream', x: 'movie rentals', xq: 'the number of movies rented', yq: 'the total monthly bill', money: true, neg: false, small: true,
      start: function (b) { return 'A streaming plan costs ' + $$(b) + ' a month'; },
      up: function (m) { return 'plus ' + $$(m) + ' for each movie rental'; },
      bMean: function (b) { return 'the ' + $$(b) + ' monthly subscription, paid even with 0 rentals'; },
      mMean: function (m) { return 'the ' + $$(m) + ' cost of each rental'; },
      mRates: { 1: [3, 4, 5, 2], 2: [4, 6, 5, 3], 3: [3.5, 4.25, 5.5, 2.75] }, bVals: { 1: [10, 12, 8, 15], 2: [11, 14, 9, 16], 3: [9.99, 12.5, 14.25, 7.5] } }
  ];
  // singular unit names and "total after v" phrasings
  var X1 = { savings: 'week', babysit: 'hour', phone: 'GB of data', boba: 'drink', tickets: 'ticket', bike: 'hour', storage: 'game', temp: 'hour', candle: 'hour', tank: 'minute', stream: 'movie rental' };
  var TOT = {
    savings: function (v) { return 'the amount saved after ' + v + ' weeks'; }, babysit: function (v) { return 'the total charge for ' + v + ' hours'; },
    phone: function (v) { return 'the bill when ' + v + ' GB are used'; }, boba: function (v) { return 'the cost of an order of ' + v + ' drinks'; },
    tickets: function (v) { return 'the price of ' + v + ' tickets'; }, bike: function (v) { return 'the distance from home after ' + v + ' hours'; },
    storage: function (v) { return 'the storage used with ' + v + ' games'; }, temp: function (v) { return 'the temperature ' + v + ' hours after noon'; },
    candle: function (v) { return 'the height after ' + v + ' hours'; }, tank: function (v) { return 'the gallons left after ' + v + ' minutes'; },
    stream: function (v) { return 'the bill for ' + v + ' rentals'; }
  };
  CTX.forEach(function (c) { c.x1 = X1[c.key]; c.tot = TOT[c.key]; });
  // build a story: returns {ctx, text, m, b, name, eqT, plain}
  function story(rng, d, opts) {
    opts = opts || {};
    var pool = CTX.filter(function (c) { return (!opts.small || c.small) && (!opts.needNeg || c.neg) && (!opts.noNeg || !c.onlyNeg); });
    var c = P(rng, pool), N = U.name(rng);
    var m = P(rng, c.mRates[d]), b = P(rng, c.bVals[d]);
    if (b === m) { var altB = c.bVals[d].filter(function (q) { return q !== m; }); b = altB.length ? P(rng, altB) : b + 1; }
    if (opts.graph) { m = P(rng, [1, 2, 3]); b = R(rng, 1, 7); if (b === m) b = m + 1; } // keep the line visible on a 0–10 grid
    var neg = c.onlyNeg || (c.neg && (opts.needNeg || (d >= 2 && C(rng, 0.5))));
    if (opts.noNeg) neg = c.onlyNeg;
    if (neg && b <= Math.abs(m)) b = Math.abs(m) * 4 + b; // keep the quantity positive for a while
    var text = c.start(b, N) + ' and ' + (neg ? c.down(m) : c.up(m)) + '.';
    if (c.key === 'babysit' || c.key === 'phone' || c.key === 'boba' || c.key === 'tickets' || c.key === 'stream') text = c.start(b, N) + ' ' + c.up(m) + '.';
    var mm = neg ? -m : m;
    return { ctx: c, text: text, m: mm, b: b, name: N, eqT: decEqTex(mm, b), plain: plainDec(mm, b), neg: neg,
      lets: 'Let ' + T('x') + ' = ' + c.xq.replace(/^the /, 'the ') + ' and ' + T('y') + ' = ' + c.yq + '.' };
  }

  /* =====================================================================
     1. fn.isfunction — relation vs function, domain & range (8.PFA.1)
     ===================================================================== */
  // relation generator: {xs, ys, isFn, repX, repY}
  function relation(rng, d, isFn, opts) {
    opts = opts || {};
    var k = d === 1 ? 4 : (d === 2 ? 5 : R(rng, 5, 6));
    var lo = opts.lo != null ? opts.lo : (d === 1 ? 0 : (d === 2 ? -6 : -8)), hi = opts.hi != null ? opts.hi : (d === 1 ? 9 : (d === 2 ? 6 : 8));
    var xs, ys, repX = null, repY = null;
    if (isFn) {
      xs = distinctInts(rng, k, lo, hi);
      if (C(rng, 0.6)) { ys = distinctInts(rng, k - 1, lo, hi); var dupY = P(rng, ys); ys.push(dupY); ys = U.shuffle(rng, ys); repY = dupY; }
      else ys = distinctInts(rng, k, lo, hi);
    } else {
      xs = distinctInts(rng, k - 1, lo, hi); var dupX = P(rng, xs);
      var wantRepY = C(rng, 0.4);
      ys = wantRepY ? (function () { var a = distinctInts(rng, k - 1, lo, hi); a.push(P(rng, a)); return U.shuffle(rng, a); })() : distinctInts(rng, k, lo, hi);
      if (wantRepY) { var yy = []; ys.forEach(function (v) { if (yy.indexOf(v) >= 0) repY = v; yy.push(v); }); }
      // insert the duplicate x so its two y's differ
      var idx = xs.indexOf(dupX); var pos = R(rng, 0, xs.length);
      xs.splice(pos, 0, dupX);
      if (ys[pos] === ys[idx >= pos ? idx + 1 : idx]) { var sw = pos === ys.length - 1 ? 0 : ys.length - 1; var t = ys[pos]; ys[pos] = ys[sw]; ys[sw] = t; }
      if (ys[pos] === ys[idx >= pos ? idx + 1 : idx]) { ys[pos] = ys[pos] === hi ? hi - 1 : ys[pos] + 1; }
      repX = dupX;
    }
    if (d === 3 && opts.halves && C(rng, 0.4)) { var j = R(rng, 0, xs.length - 1); xs[j] += 0.5; if (repX === xs[j] - 0.5) { var j2 = xs.lastIndexOf(repX); if (j2 >= 0 && j2 !== j) xs[j2] += 0.5; repX = xs[j]; } }
    // shuffle pair order together
    var order = U.shuffle(rng, xs.map(function (_, i) { return i; }));
    var xs2 = order.map(function (i) { return xs[i]; }), ys2 = order.map(function (i) { return ys[i]; });
    return { xs: xs2, ys: ys2, isFn: isFn, repX: repX, repY: repY };
  }
  function repXPairs(rel) { var out = []; rel.xs.forEach(function (x, i) { if (x === rel.repX) out.push(pt(x, rel.ys[i])); }); return out; }

  LOFT.registerSkill({
    id: 'fn.isfunction', unit: 4, name: 'Function or not? Domain & range', sol: '8.PFA.1',
    blurb: 'Is {(1, 3), (2, 5), (1, 7)} a function? What is its domain?',
    tags: ['formula', 'misread'],
    gen: function (d, rng) {
      var variant = P(rng, d === 1 ? ['pairs', 'table', 'graph', 'domain', 'pairs', 'table', 'domain'] : ['pairs', 'table', 'graph', 'domain', 'graph', 'domain', 'pairs']);
      var isFn = C(rng, 0.5);
      var ask = variant === 'domain' ? P(rng, ['domain', 'range']) : null;
      var rel, G = d === 1 ? 8 : 6, graphOpts = d === 1 ? { lo: 0, hi: 7 } : { lo: -5, hi: 5 };
      var showGraph = variant === 'graph' || (variant === 'domain' && d >= 2 && C(rng, 0.4));
      rel = relation(rng, d, variant === 'domain' ? C(rng, 0.7) : isFn, showGraph ? graphOpts : { halves: !showGraph });
      var shown, figure = '';
      if (showGraph) figure = U.svgGrid({ min: d === 1 ? 0 : -G, max: d === 1 ? 8 : G, labelEvery: 1, points: rel.xs.map(function (x, i) { return { x: x, y: rel.ys[i] }; }) });
      else if (variant === 'table') shown = table(rel.xs, rel.ys, 'Input ' + T('x'), 'Output ' + T('y'));
      else shown = pairsTex(rel.xs, rel.ys);
      var xList = rel.xs.map(F).join(', '), yList = rel.ys.map(F).join(', ');

      if (variant === 'domain') {
        var dom = setStr(rel.xs), ran = setStr(rel.ys), uni = setStr(rel.xs.concat(rel.ys));
        var guard = 0;
        while ((dom === ran || uni === dom || uni === ran) && guard++ < 30) {
          rel = relation(rng, d, true, showGraph ? graphOpts : {}); dom = setStr(rel.xs); ran = setStr(rel.ys); uni = setStr(rel.xs.concat(rel.ys));
          xList = rel.xs.map(F).join(', '); yList = rel.ys.map(F).join(', ');
          if (showGraph) figure = U.svgGrid({ min: d === 1 ? 0 : -G, max: d === 1 ? 8 : G, labelEvery: 1, points: rel.xs.map(function (x, i) { return { x: x, y: rel.ys[i] }; }) });
          else if (variant === 'table') shown = table(rel.xs, rel.ys, 'Input ' + T('x'), 'Output ' + T('y')); else shown = pairsTex(rel.xs, rel.ys);
        }
        var opts = [dom, ran, uni, 'All real numbers'];
        var correct = ask === 'domain' ? 0 : 1, other = ask === 'domain' ? 1 : 0;
        var p = {
          prompt: (showGraph ? 'The points plotted below form a relation.' : 'Here is a relation:' + (variant === 'table' ? shown : ' ' + shown)) + ' What is the <b>' + ask + '</b> of the relation?',
          answer: { type: 'choice', options: opts, correct: correct, shuffle: true },
          traps: [
            { match: other, tag: 'misread', note: ask === 'domain' ? 'That set is the y-values, which is the range. Domain = inputs = the x-values (first coordinates).' : 'That set is the x-values, which is the domain. Range = outputs = the y-values (second coordinates).' },
            { match: 2, tag: 'formula', note: 'This set mixes the x-values and y-values together. The ' + ask + ' uses only the ' + (ask === 'domain' ? 'inputs (x)' : 'outputs (y)') + '.' },
            { match: 3, tag: 'formula', note: 'A relation made of separate points only has the values listed, nothing in between. "All real numbers" is for continuous lines, not dots.' }
          ],
          hints: [
            'Domain is the set of inputs (x-values); range is the set of outputs (y-values). Which one is being asked for?',
            (ask === 'domain' ? 'Read off the first coordinate of every point' : 'Read off the second coordinate of every point') + (showGraph ? ' from the graph' : '') + ' and write them in a set with curly braces, each value once.',
            'The ' + (ask === 'domain' ? 'x' : 'y') + '-values here are ' + (ask === 'domain' ? xList : yList) + '. Put them in order, no repeats.'
          ],
          steps: [
            'List the ' + (ask === 'domain' ? 'inputs (x-values)' : 'outputs (y-values)') + ' as they appear: ' + (ask === 'domain' ? xList : yList) + '.',
            'Remove repeats and write them from least to greatest inside braces.',
            'The ' + ask + ' is ' + (ask === 'domain' ? dom : ran) + '.'
          ],
          check: 'Count: does your set have one entry for each different ' + (ask === 'domain' ? 'x' : 'y') + '-value' + (showGraph ? ' on the graph' : ' in the relation') + '?',
          tags: ['misread', 'formula']
        };
        if (figure) p.figure = figure;
        return finish(p);
      }

      // yes/no with a reason
      var OPT = showGraph
        ? ['Yes — no vertical line would cross two of the points', 'No — two points line up vertically (same ' + T('x') + ', different ' + T('y') + ')', 'No — two points line up horizontally (same ' + T('y') + ')', 'Yes — no horizontal line would cross two of the points']
        : ['Yes — every input has exactly one output', 'No — one input is paired with two different outputs', 'No — an output value repeats', 'Yes — every output has exactly one input'];
      var correctIdx = rel.isFn ? 0 : 1, traps = [];
      var repPairs = rel.isFn ? [] : repXPairs(rel);
      var repPairText = repPairs.length >= 2 ? T(repPairs[0]) + ' and ' + T(repPairs[1]) : '';
      if (rel.isFn) {
        traps.push({ match: 2, tag: 'formula', note: rel.repY != null
          ? 'The output ' + F(rel.repY) + ' does repeat, and that is allowed. A function only breaks when the SAME input gives two different outputs. Check the ' + T('x') + '-values, not the ' + T('y') + '-values.'
          : 'A repeated output would not break a function anyway. Only a repeated INPUT with different outputs does. Look at the ' + T('x') + '-values.' });
        traps.push({ match: 1, tag: 'misread', note: 'Look at the inputs again: ' + xList + '. Each ' + T('x') + ' shows up once, so no input is doubled up.' });
        traps.push({ match: 3, tag: 'formula', note: 'Right answer, but the test is backwards. A function means each INPUT has one output; outputs are allowed to repeat.' });
      } else {
        traps.push({ match: 0, tag: 'misread', note: 'Look at ' + repPairText + ': the input ' + F(rel.repX) + ' appears twice with two different outputs. One input, two outputs breaks the function rule.' });
        traps.push({ match: 3, tag: 'formula', note: 'Whether the outputs are all different does not matter. The input ' + F(rel.repX) + ' is used twice (' + repPairText + '), and that is what breaks it.' });
        traps.push({ match: 2, tag: 'formula', note: (rel.repY != null ? 'An output repeating is fine. ' : '') + 'The real problem is the repeated INPUT: ' + repPairText + ' share ' + T('x = ' + F(rel.repX)) + ' with different ' + T('y') + '-values.' });
      }
      var p2 = {
        prompt: (showGraph ? 'The points below form a relation.' : 'Here is a relation:' + (variant === 'table' ? shown : ' ' + shown)) + ' Is it a <b>function</b>?',
        answer: { type: 'choice', options: OPT, correct: correctIdx, shuffle: true },
        traps: traps,
        hints: [
          'A relation is a function when each input (' + T('x') + ') is matched with exactly one output (' + T('y') + '). Repeated outputs are fine; repeated inputs with different outputs are not.',
          showGraph ? 'Imagine sliding a vertical line across the graph. Does it ever touch two points at once?' : 'Write down just the ' + T('x') + '-values: ' + xList + '. Does any value appear more than once?',
          rel.isFn ? 'No ' + T('x') + '-value repeats, so each input has only one output.' : 'The input ' + F(rel.repX) + ' appears twice: ' + repPairText + '. Same input, different outputs.'
        ],
        steps: [
          'List the inputs (' + T('x') + '-values): ' + xList + '.',
          rel.isFn ? 'Every ' + T('x') + '-value is different, so each input has exactly one output.' + (rel.repY != null ? ' The output ' + F(rel.repY) + ' repeats, but outputs are allowed to repeat.' : '')
                   : 'The input ' + F(rel.repX) + ' appears twice, paired with different outputs: ' + repPairText + '.',
          rel.isFn ? 'So the relation IS a function.' : 'One input with two outputs means the relation is NOT a function.'
        ],
        check: showGraph ? 'Slide a pencil straight up and down across the graph: it should never touch two dots at once if it is a function.' : 'Circle each ' + T('x') + '-value. If any ' + T('x') + ' is circled twice with different ' + T('y') + "'s, it is not a function.",
        tags: ['formula', 'misread']
      };
      if (figure) p2.figure = figure;
      return finish(p2);
    }
  });

  /* =====================================================================
     2. fn.slope — slope and y-intercept from graph / table / equation (8.PFA.3)
     ===================================================================== */
  var FRAC_OK = ' (a fraction like ' + T('\\tfrac{2}{3}') + ' or 2/3 is fine)';
  // table of values with step dx (multiple of slope denominator), integer y's; x = 0 included when includeZero
  function tableLine(rng, d, includeZero) {
    var s = P(rng, SLOPES[d]), n = s[0], den = s[1];
    var dx = den * (d === 1 ? 1 : P(rng, [1, 1, 2]));
    var b = d === 1 ? R(rng, 0, 9) : R(rng, -9, 9);
    var x0 = includeZero ? 0 : (d === 1 ? R(rng, 1, 3) : R(rng, -4, 2)) * 1;
    if (!includeZero && x0 === 0) x0 = 1;
    if (!includeZero && d >= 2 && x0 % den !== 0) x0 = x0 - (x0 % den); // keep y integer
    if (!includeZero && x0 === 0) x0 = den;
    var xs = [], ys = [];
    for (var i = 0; i < 4; i++) { var x = x0 + i * dx; xs.push(x); ys.push(n * x / den + b); }
    return { n: n, d: den, m: n / den, b: b, xs: xs, ys: ys, dx: dx, dy: n * dx / den };
  }
  // equation not in slope-intercept form. returns {tex, n, d, b, form, traps:{...}}
  function rearranged(rng, d) {
    var s = P(rng, SLOPES[d]), n = s[0], den = s[1];
    var b = d === 1 ? R(rng, 1, 8) : U.randIntNZ(rng, -8, 8);
    var form = P(rng, den === 1 ? ['ky', 'ymb', 'yplus', 'axplusy'] : ['ky', 'ky', 'axplusy']);
    var tex, note;
    if (form === 'ky') {           // k y = (k n/den) x + k b, with k = den * j
      var k = den * (den === 1 ? P(rng, [2, 3, 4]) : (den === 2 ? P(rng, [1, 2]) : 1));
      if (k === 1) k = den * 2;
      var A = k * n / den, Bc = k * b;
      tex = F(k) + 'y = ' + U.poly([{ c: A, v: 'x' }, { c: Bc }]);
      return { tex: tex, n: n, d: den, b: b, form: form, wrongM: A, wrongB: Bc, how: 'Divide every term by ' + F(k) + ': ' + T('y = ' + rhsTex(n, den, b)) + '.' };
    }
    if (form === 'ymb') {          // y - c = m x   (so b = c)
      tex = 'y ' + (b < 0 ? '+ ' + F(-b) : '- ' + F(b)) + ' = ' + U.coef(n, 'x');
      return { tex: tex, n: n, d: 1, b: b, form: form, wrongM: n, wrongB: -b, how: 'Add ' + F(b) + ' to both sides: ' + T('y = ' + rhsTex(n, 1, b)) + '.' };
    }
    if (form === 'yplus') {        // y + a x = b   (so m = -a)
      tex = 'y ' + (n < 0 ? '+ ' + U.coef(-n, 'x') : '- ' + U.coef(n, 'x')) + ' = ' + F(b);
      return { tex: tex, n: n, d: 1, b: b, form: form, wrongM: -n, wrongB: b, how: 'Move the ' + T('x') + '-term to the other side (its sign flips): ' + T('y = ' + rhsTex(n, 1, b)) + '.' };
    }
    // axplusy: a x + k y = c  with k = den  ->  y = (-a/den) x + c/den
    var kk = den, a = -n, c = b * kk;
    tex = U.poly([{ c: a, v: 'x' }, { c: kk, v: 'y' }]) + ' = ' + F(c);
    return { tex: tex, n: n, d: den, b: b, form: form, wrongM: a / kk, wrongB: c, how: 'Subtract ' + T(U.coef(a, 'x')) + ' from both sides, then divide everything by ' + F(kk) + ': ' + T('y = ' + rhsTex(n, den, b)) + '.' };
  }

  LOFT.registerSkill({
    id: 'fn.slope', unit: 4, name: 'Slope and y-intercept', sol: '8.PFA.3',
    blurb: 'Find the slope of the line through the marked points; find b from 2y = 6x − 4',
    tags: ['formula', 'sign', 'misread'],
    gen: function (d, rng) {
      var variant = P(rng, d === 3 ? ['graph', 'table', 'equation', 'equation', 'graph', 'table'] : ['graph', 'table', 'graph', 'table', 'graph', 'equation'].slice(0, d === 1 ? 5 : 6));
      var ask = C(rng, 0.6) ? 'slope' : 'intercept';
      var p;
      if (variant === 'graph') {
        var G = d === 1 ? 5 : 6, L = lineOnGrid(rng, G, SLOPES[d]), rr = riseRun(L);
        var A = pt(L.x1, L.y1), B = pt(L.x2, L.y2);
        var ans = ask === 'slope' ? L.m : L.b;
        var xint = L.m !== 0 ? -L.b / L.m : null;
        p = {
          prompt: 'The line below passes through the marked points ' + T('A') + ' and ' + T('B') + '. Point ' + T('A') + ' is at ' + T(A) + '. What is the <b>' + (ask === 'slope' ? 'slope' : 'y-intercept') + '</b> of the line?' + (ask === 'slope' ? FRAC_OK : ''),
          figure: gridFig(G, L),
          answer: { type: 'numeric', value: ans, label: ask === 'slope' ? 'm =' : 'b =' },
          traps: ask === 'slope' ? [
            { match: rr.run / rr.rise, tag: 'formula', note: 'This is run over rise. Slope is rise ÷ run: the up/down change divided by the left/right change.' },
            { match: -L.m, tag: 'sign', note: 'The line ' + (L.m > 0 ? 'rises' : 'falls') + ' as you move right, so its slope is ' + (L.m > 0 ? 'positive' : 'negative') + '. Moving right and ' + (L.m > 0 ? 'up' : 'down') + ' means rise is ' + (L.m > 0 ? 'positive' : 'negative') + '.' },
            { match: L.b, tag: 'misread', note: 'That is where the line crosses the y-axis (the y-intercept). Slope is the steepness: rise over run between the two points.' },
            { match: rr.rise, tag: 'formula', note: 'That is only the rise. Divide it by the run (' + F(Math.abs(rr.run)) + ') to get the slope.' }
          ] : [
            { match: L.m, tag: 'misread', note: 'That is the slope. The y-intercept is the y-value where the line crosses the vertical axis (where ' + T('x = 0') + ').' },
            { match: xint, tag: 'misread', note: 'That is where the line crosses the x-axis (the x-intercept). You want the point on the y-axis, the vertical one.' },
            { match: -L.b, tag: 'sign', note: 'The line crosses the y-axis ' + (L.b > 0 ? 'above' : 'below') + ' the origin, so ' + T('b') + ' is ' + (L.b > 0 ? 'positive' : 'negative') + '.' }
          ],
          hints: ask === 'slope' ? [
            'Slope is rise over run. Start at one marked point and count how far up (or down) and how far right you go to reach the other.',
            'From ' + T('A' + A) + ' to ' + T('B' + B) + ': the rise (change in ' + T('y') + ') is ' + F(rr.rise) + '. Now count the run (change in ' + T('x') + ').',
            'Rise = ' + F(rr.rise) + ', run = ' + F(rr.run) + '. Divide rise by run and simplify.'
          ] : [
            'The y-intercept is where the line crosses the vertical (y) axis. Find that spot on the graph.',
            'Follow the line to where ' + T('x = 0') + '. What ' + T('y') + '-value is it at?',
            'The line crosses the y-axis ' + Math.abs(L.b) + ' unit' + (Math.abs(L.b) === 1 ? '' : 's') + ' ' + (L.b >= 0 ? 'above' : 'below') + ' the origin.'
          ],
          steps: ask === 'slope' ? [
            'Read the two marked points: ' + T('A' + A) + ' and ' + T('B' + B) + '.',
            'Rise = ' + F(L.y2) + ' − ' + U.paren(L.y1) + ' = ' + F(rr.rise) + '; run = ' + F(L.x2) + ' − ' + U.paren(L.x1) + ' = ' + F(rr.run) + '.',
            'Slope ' + T('m = \\frac{\\text{rise}}{\\text{run}} = \\frac{' + F(rr.rise) + '}{' + F(rr.run) + '} = ' + mTex(L.n, L.d)) + '.'
          ] : [
            'The y-intercept is the point where the line crosses the y-axis, so ' + T('x = 0') + '.',
            'On the graph the line crosses the y-axis at ' + ptT(0, L.b) + '.',
            'So ' + T('b = ' + F(L.b)) + '.'
          ],
          check: ask === 'slope' ? 'Does the sign match the picture? Uphill left-to-right means positive, downhill means negative.' : 'Put your finger on the y-axis (the vertical one) where the line crosses it. Is that the number you wrote?'
        };
      } else if (variant === 'table') {
        var tl = tableLine(rng, d, d === 1 || C(rng, 0.4));
        var hasZero = tl.xs.indexOf(0) >= 0;
        var tAns = ask === 'slope' ? tl.m : tl.b;
        p = {
          prompt: 'The table shows points on a line.' + table(tl.xs, tl.ys, T('x'), T('y')) + 'What is the <b>' + (ask === 'slope' ? 'slope' : 'y-intercept') + '</b> of the line?' + (ask === 'slope' ? FRAC_OK : ''),
          answer: { type: 'numeric', value: tAns, label: ask === 'slope' ? 'm =' : 'b =' },
          traps: ask === 'slope' ? [
            { match: tl.dx / tl.dy, tag: 'formula', note: 'That is the change in ' + T('x') + ' divided by the change in ' + T('y') + '. Slope is the other way round: change in ' + T('y') + ' over change in ' + T('x') + '.' },
            { match: -tl.m, tag: 'sign', note: 'As ' + T('x') + ' increases, ' + T('y') + ' goes ' + (tl.m > 0 ? 'up' : 'down') + ' (from ' + F(tl.ys[0]) + ' to ' + F(tl.ys[1]) + '), so the slope is ' + (tl.m > 0 ? 'positive' : 'negative') + '.' },
            { match: tl.dy, tag: 'formula', note: 'That is just the change in ' + T('y') + '. The ' + T('x') + '-values go up by ' + F(tl.dx) + ' each step, so divide by ' + F(tl.dx) + '.' },
            { match: tl.b, tag: 'misread', note: 'That is the ' + T('y') + '-value when ' + T('x = 0') + ', the y-intercept. Slope is the rate ' + T('y') + ' changes per 1 step in ' + T('x') + '.' }
          ] : [
            { match: tl.m, tag: 'misread', note: 'That is the slope (the change per step). The y-intercept is the ' + T('y') + '-value when ' + T('x = 0') + '.' },
            { match: tl.ys[0], tag: 'misread', note: 'That is the first ' + T('y') + ' in the table, but its ' + T('x') + ' is ' + F(tl.xs[0]) + ', not 0. Work back to ' + T('x = 0') + ' using the slope.' },
            { match: -tl.b, tag: 'sign', note: 'Check the sign: when you step from ' + T('x = ' + F(tl.xs[0])) + ' back to ' + T('x = 0') + ', ' + T('y') + ' changes the opposite way to the slope.' },
            { match: tl.ys[0] - tl.m, tag: 'arithmetic', note: 'You stepped back only one unit in ' + T('x') + ', but ' + T('x = ' + F(tl.xs[0])) + ' is ' + F(Math.abs(tl.xs[0])) + ' units from 0.' }
          ],
          hints: ask === 'slope' ? [
            'Slope = change in ' + T('y') + ' ÷ change in ' + T('x') + '. Pick two neighbouring columns.',
            'From ' + ptT(tl.xs[0], tl.ys[0]) + ' to ' + ptT(tl.xs[1], tl.ys[1]) + ', ' + T('x') + ' changes by ' + F(tl.dx) + '. How much does ' + T('y') + ' change?',
            T('y') + ' changes by ' + F(tl.dy) + ' while ' + T('x') + ' changes by ' + F(tl.dx) + '. Divide and simplify.'
          ] : [
            hasZero ? 'The y-intercept is the ' + T('y') + '-value when ' + T('x = 0') + '. Is ' + T('x = 0') + ' in the table?' : 'The y-intercept is ' + T('y') + ' when ' + T('x = 0') + '. It is not in the table, so find the slope first and step back to ' + T('x = 0') + '.',
            hasZero ? 'Find the column with ' + T('x = 0') + ' and read the ' + T('y') + ' underneath.' : 'The slope is ' + T(mTex(tl.n, tl.d)) + '. Each 1 step left in ' + T('x') + ' changes ' + T('y') + ' by ' + T(mTex(-tl.n, tl.d)) + '.',
            hasZero ? 'The column with ' + T('x = 0') + ' gives ' + T('y = ' + F(tl.b)) + '.' : 'Start at ' + ptT(tl.xs[0], tl.ys[0]) + ' and move ' + F(Math.abs(tl.xs[0])) + ' unit' + (Math.abs(tl.xs[0]) === 1 ? '' : 's') + ' to ' + T('x = 0') + ': ' + T(F(tl.ys[0]) + ' - ' + (tl.m < 0 ? '(' + mTex(tl.n, tl.d) + ')' : mTex(tl.n, tl.d)) + '\\cdot' + U.paren(tl.xs[0]) + ' = ' + F(tl.b)) + '.'
          ],
          steps: ask === 'slope' ? [
            'Pick two points from the table: ' + ptT(tl.xs[0], tl.ys[0]) + ' and ' + ptT(tl.xs[1], tl.ys[1]) + '.',
            'Change in ' + T('y') + ': ' + F(tl.ys[1]) + ' − ' + U.paren(tl.ys[0]) + ' = ' + F(tl.dy) + '. Change in ' + T('x') + ': ' + F(tl.xs[1]) + ' − ' + U.paren(tl.xs[0]) + ' = ' + F(tl.dx) + '.',
            T('m = \\frac{' + F(tl.dy) + '}{' + F(tl.dx) + '} = ' + mTex(tl.n, tl.d)) + '.'
          ] : (hasZero ? [
            'The y-intercept is the ' + T('y') + '-value paired with ' + T('x = 0') + '.',
            'The table shows ' + ptT(0, tl.b) + ', so ' + T('b = ' + F(tl.b)) + '.'
          ] : [
            'First find the slope from two columns: ' + T('m = \\frac{' + F(tl.dy) + '}{' + F(tl.dx) + '} = ' + mTex(tl.n, tl.d)) + '.',
            'Use ' + T('y = mx + b') + ' with the point ' + ptT(tl.xs[0], tl.ys[0]) + ': ' + T(F(tl.ys[0]) + ' = ' + mTex(tl.n, tl.d) + '\\cdot' + U.paren(tl.xs[0]) + ' + b') + '.',
            T(F(tl.ys[0]) + ' = ' + F(tl.m * tl.xs[0]) + ' + b') + ', so ' + T('b = ' + F(tl.b)) + '.'
          ]),
          check: ask === 'slope' ? 'Add your slope to the ' + T('y') + '-value in one column (for each 1 step in ' + T('x') + '): do you land on the next column?' : 'Plug ' + T('x = ' + F(tl.xs[1])) + ' into ' + T('y = ' + rhsTex(tl.n, tl.d, 0) + ' + b') + ' with your ' + T('b') + ': do you get ' + F(tl.ys[1]) + '?'
        };
      } else {
        var E = rearranged(rng, d);
        var eAns = ask === 'slope' ? E.n / E.d : E.b;
        p = {
          prompt: 'A line has the equation ' + T(E.tex) + '. What is its <b>' + (ask === 'slope' ? 'slope' : 'y-intercept') + '</b>?' + (ask === 'slope' && E.d !== 1 ? FRAC_OK : ''),
          answer: { type: 'numeric', value: eAns, label: ask === 'slope' ? 'm =' : 'b =' },
          traps: ask === 'slope' ? [
            { match: E.wrongM, tag: E.form === 'yplus' || E.form === 'axplusy' ? 'sign' : 'formula', note: E.form === 'yplus' || E.form === 'axplusy' ? 'When the ' + T('x') + '-term moves to the other side of the equals sign, its sign flips. Rewrite as ' + T('y = \\ldots') + ' first.' : 'The equation is not solved for ' + T('y') + ' yet. The number in front of ' + T('x') + ' is only the slope once ' + T('y') + ' is alone with coefficient 1.' },
            { match: -E.n / E.d, tag: 'sign', note: 'Check the sign of the ' + T('x') + '-term after you get ' + T('y') + ' by itself.' },
            { match: E.b, tag: 'misread', note: 'That is the y-intercept (the constant). The slope is the coefficient of ' + T('x') + ' once the equation reads ' + T('y = mx + b') + '.' }
          ] : [
            { match: E.wrongB, tag: E.form === 'ymb' ? 'sign' : 'formula', note: E.form === 'ymb' ? 'When the constant moves across the equals sign its sign flips. ' + E.how : 'The constant is only ' + T('b') + ' after ' + T('y') + ' is completely alone. ' + E.how },
            { match: -E.b, tag: 'sign', note: 'Double-check the sign of the constant once ' + T('y') + ' is by itself: ' + T('y = ' + rhsTex(E.n, E.d, E.b)) + '.' },
            { match: E.n / E.d, tag: 'misread', note: 'That is the slope. The y-intercept is the constant term in ' + T('y = mx + b') + '.' }
          ],
          hints: [
            'Slope and y-intercept are easy to read only from ' + T('y = mx + b') + '. Get ' + T('y') + ' alone on the left first.',
            E.how,
            'Now read it off: ' + (ask === 'slope' ? 'the slope is the number multiplying ' + T('x') + '.' : 'the y-intercept is the constant with no ' + T('x') + '.')
          ],
          steps: [
            'Start from ' + T(E.tex) + ' and solve for ' + T('y') + '.',
            E.how,
            'Compare with ' + T('y = mx + b') + ': ' + T('m = ' + mTex(E.n, E.d)) + ' and ' + T('b = ' + F(E.b)) + '. The ' + (ask === 'slope' ? 'slope is ' + T(mTex(E.n, E.d)) : 'y-intercept is ' + T(F(E.b))) + '.'
          ],
          check: 'Plug ' + T('x = 0') + ' into the ORIGINAL equation: does ' + T('y') + ' come out as your ' + T('b') + '? Then try ' + T('x = 1') + ': it should go up by ' + T('m') + '.'
        };
      }
      return finish(p);
    }
  });

  /* =====================================================================
     3. fn.equation — write y = mx + b from a graph, table or story (8.PFA.3)
     ===================================================================== */
  var RHS = 'Enter the right side only: ' + T('y = ') + ' ___ (for example ' + T('3x + 5') + ' or ' + T('-\\tfrac{1}{2}x - 4') + ' typed as -1/2x - 4).';
  function exprTraps(n, d, b, extra) {
    // standard traps for an expression answer m x + b
    var m = n / d, t = [];
    if (b !== 0) t.push({ match: plainLinear(b, 1, m), tag: 'misread', note: 'The slope and the y-intercept are swapped. The rate (how much ' + T('y') + ' changes per 1 step of ' + T('x') + ') multiplies ' + T('x') + '; the starting value stands alone.' });
    if (b !== 0) t.push({ match: plainLinear(n, d, -b), tag: 'sign', note: 'The y-intercept here is ' + F(b) + ', so the constant should be ' + (b > 0 ? 'added' : 'subtracted') + ': ' + T(rhsTex(n, d, b)) + '.' });
    t.push({ match: plainLinear(-n, d, b), tag: 'sign', note: 'The line ' + (m > 0 ? 'rises' : 'falls') + ' as ' + T('x') + ' increases, so the slope must be ' + (m > 0 ? 'positive' : 'negative') + '.' });
    if (extra) t = t.concat(extra);
    return t;
  }

  LOFT.registerSkill({
    id: 'fn.equation', unit: 4, name: 'Write the equation y = mx + b', sol: '8.PFA.3',
    blurb: 'A phone plan costs $20 plus $8 per GB → y = 8x + 20',
    tags: ['misread', 'sign', 'formula'],
    gen: function (d, rng) {
      var variant = P(rng, d === 1 ? ['graph', 'table', 'story', 'graph', 'table', 'story'] : ['graph', 'table', 'story', 'story', 'table', 'graph']);
      var p;
      if (variant === 'graph') {
        var G = d === 1 ? 5 : 6, L = lineOnGrid(rng, G, SLOPES[d]), guard = 0;
        while ((L.b === 0 || L.b === L.m) && guard++ < 40) L = lineOnGrid(rng, G, SLOPES[d]);
        var rr = riseRun(L), A = pt(L.x1, L.y1), B = pt(L.x2, L.y2);
        var common = {
          figure: gridFig(G, L),
          hints: [
            'Find the two parts: the slope (rise over run between the marked points) and the y-intercept (where the line crosses the y-axis).',
            'From ' + T('A' + A) + ' to ' + T('B' + B) + ' the rise is ' + F(rr.rise) + ' and the run is ' + F(rr.run) + ', so ' + T('m = ' + mTex(L.n, L.d)) + '. Now read ' + T('b') + ' off the y-axis.',
            'The line crosses the y-axis at ' + ptT(0, L.b) + ', so ' + T('b = ' + F(L.b)) + '. Put ' + T('m') + ' and ' + T('b') + ' into ' + T('y = mx + b') + '.'
          ],
          steps: [
            'Slope from the marked points: rise ' + F(rr.rise) + ', run ' + F(rr.run) + ', so ' + T('m = \\frac{' + F(rr.rise) + '}{' + F(rr.run) + '} = ' + mTex(L.n, L.d)) + '.',
            'The line crosses the y-axis at ' + ptT(0, L.b) + ', so ' + T('b = ' + F(L.b)) + '.',
            'Equation: ' + T(eqTex(L.n, L.d, L.b)) + '.'
          ],
          check: 'Plug point ' + T('B' + B) + ' into your equation: does ' + T(mTex(L.n, L.d) + '\\cdot' + U.paren(L.x2) + (L.b < 0 ? ' - ' + F(-L.b) : ' + ' + F(L.b))) + ' really equal ' + F(L.y2) + '?'
        };
        if (d === 1) {
          var opts = [eqTex(L.n, L.d, L.b), eqTex(L.b, 1, L.m), eqTex(L.n, L.d, -L.b), eqTex(-L.n, L.d, L.b)].map(T);
          p = {
            prompt: 'Which equation describes the line below? Point ' + T('A') + ' is at ' + T(A) + '.',
            answer: { type: 'choice', options: opts, correct: 0, shuffle: true },
            traps: [
              { match: 1, tag: 'misread', note: 'Slope and y-intercept are swapped here. The slope (rise over run) multiplies ' + T('x') + '; the y-axis crossing is the constant.' },
              { match: 2, tag: 'sign', note: 'The line crosses the y-axis at ' + ptT(0, L.b) + ', ' + (L.b > 0 ? 'above' : 'below') + ' the origin, so ' + T('b') + ' is ' + (L.b > 0 ? 'positive' : 'negative') + '.' },
              { match: 3, tag: 'sign', note: 'The line goes ' + (L.m > 0 ? 'uphill' : 'downhill') + ' from left to right, so the slope is ' + (L.m > 0 ? 'positive' : 'negative') + '.' }
            ]
          };
        } else {
          p = {
            prompt: 'Write the equation of the line below in slope-intercept form. Point ' + T('A') + ' is at ' + T(A) + '. ' + RHS,
            answer: { type: 'expression', value: plainLinear(L.n, L.d, L.b), vars: ['x'], label: 'y =' },
            traps: exprTraps(L.n, L.d, L.b, [
              { match: plainLinear(rr.run, rr.rise, L.b), tag: 'formula', note: 'The slope here is run over rise. Slope is rise ÷ run: vertical change divided by horizontal change.' },
              { match: plainLinear(L.y2, L.x2 || 1, L.b), tag: 'formula', note: 'Dividing one point\'s ' + T('y') + ' by its ' + T('x') + ' only gives the slope for lines through the origin. Use the CHANGE between two points.' }
            ])
          };
        }
        Object.keys(common).forEach(function (k) { p[k] = common[k]; });
      } else if (variant === 'table') {
        var tl = tableLine(rng, d, d === 1 || C(rng, 0.5)), hasZero = tl.xs.indexOf(0) >= 0;
        p = {
          prompt: 'The table shows points on a line.' + table(tl.xs, tl.ys, T('x'), T('y')) + 'Write the equation of the line. ' + RHS,
          answer: { type: 'expression', value: plainLinear(tl.n, tl.d, tl.b), vars: ['x'], label: 'y =' },
          traps: exprTraps(tl.n, tl.d, tl.b, [
            { match: plainLinear(tl.dy, 1, tl.b), tag: 'formula', note: tl.dx !== 1 ? 'The ' + T('x') + '-values step by ' + F(tl.dx) + ', not 1, so the change in ' + T('y') + ' (' + F(tl.dy) + ') must be divided by ' + F(tl.dx) + '.' : 'Check the change in ' + T('y') + ' between neighbouring columns.' },
            { match: plainLinear(tl.n, tl.d, tl.ys[0]), tag: 'misread', note: hasZero ? 'The y-intercept is the ' + T('y') + ' paired with ' + T('x = 0') + ', not the first ' + T('y') + ' in the table.' : F(tl.ys[0]) + ' is the ' + T('y') + '-value at ' + T('x = ' + F(tl.xs[0])) + ', not at ' + T('x = 0') + '. Step back to ' + T('x = 0') + ' using the slope.' }
          ]),
          hints: [
            'You need two things: the slope (how ' + T('y') + ' changes per 1 step in ' + T('x') + ') and the y-intercept (the ' + T('y') + ' when ' + T('x = 0') + ').',
            'Between the first two columns ' + T('x') + ' changes by ' + F(tl.dx) + ' and ' + T('y') + ' changes by ' + F(tl.dy) + ', so ' + T('m = ' + mTex(tl.n, tl.d)) + '.',
            hasZero ? 'The table gives ' + ptT(0, tl.b) + ', so ' + T('b = ' + F(tl.b)) + '. Write ' + T('y = mx + b') + '.' : 'Use ' + ptT(tl.xs[0], tl.ys[0]) + ': ' + T(F(tl.ys[0]) + ' = ' + mTex(tl.n, tl.d) + '\\cdot' + U.paren(tl.xs[0]) + ' + b') + ', so ' + T('b = ' + F(tl.b)) + '.'
          ],
          steps: [
            'Slope: ' + T('m = \\frac{' + F(tl.dy) + '}{' + F(tl.dx) + '} = ' + mTex(tl.n, tl.d)) + ' (change in ' + T('y') + ' over change in ' + T('x') + ').',
            hasZero ? 'The y-intercept is the ' + T('y') + ' at ' + T('x = 0') + ': ' + T('b = ' + F(tl.b)) + '.' : 'Plug ' + ptT(tl.xs[0], tl.ys[0]) + ' into ' + T('y = ' + rhsTex(tl.n, tl.d, 0) + ' + b') + ': ' + T(F(tl.ys[0]) + ' = ' + F(tl.m * tl.xs[0]) + ' + b') + ', so ' + T('b = ' + F(tl.b)) + '.',
            'Equation: ' + T(eqTex(tl.n, tl.d, tl.b)) + '.'
          ],
          check: 'Test a column you did not use: ' + T('x = ' + F(tl.xs[2])) + ' should give ' + T('y = ' + F(tl.ys[2])) + '.'
        };
      } else {
        var S = story(rng, d, { noNeg: d === 1 });
        var m = S.m, b = S.b;
        p = {
          prompt: S.text + ' ' + S.lets + ' Write an equation for ' + T('y') + ' in terms of ' + T('x') + '. ' + RHS,
          answer: { type: 'expression', value: S.plain, vars: ['x'], label: 'y =' },
          traps: [
            { match: plainDec(b, m), tag: 'misread', note: 'The two numbers are swapped. The amount "per ' + S.ctx.x1 + '" is the rate and multiplies ' + T('x') + '. The one-time starting amount is the constant.' },
            { match: plainDec(m, -b), tag: 'sign', note: 'The starting amount (' + F(b) + ') is added, not subtracted: at ' + T('x = 0') + ' you should get ' + F(b) + '.' },
            { match: plainDec(-m, b), tag: 'sign', note: S.neg ? 'The quantity goes DOWN each step, so the rate is negative: ' + T(S.eqT) + '.' : 'The quantity goes UP each step, so the rate is positive.' },
            { match: plainDec(m + b, 0), tag: 'formula', note: 'Adding the two numbers together loses the pattern. Only the per-' + S.ctx.x1 + ' amount repeats with ' + T('x') + '; the other is paid once.' }
          ],
          hints: [
            'Which number happens once no matter what (the start, ' + T('b') + '), and which number repeats for every ' + S.ctx.x1 + ' (the rate, ' + T('m') + ')?',
            'The rate is ' + F(Math.abs(m)) + ' per ' + S.ctx.x1 + (S.neg ? ', and it makes ' + T('y') + ' go down, so ' + T('m = ' + F(m)) : ', so ' + T('m = ' + F(m))) + '. The starting amount is ' + F(b) + '.',
            'Slope-intercept form: ' + T('y = mx + b') + ' with ' + T('m = ' + F(m)) + ' and ' + T('b = ' + F(b)) + '.'
          ],
          steps: [
            'The starting value (when ' + T('x = 0') + ') is ' + F(b) + ', so ' + T('b = ' + F(b)) + '.',
            'Each ' + S.ctx.x1 + ' changes ' + T('y') + ' by ' + F(m) + ', so ' + T('m = ' + F(m)) + '.',
            'Equation: ' + T(S.eqT) + '.'
          ],
          check: 'Try ' + T('x = 1') + ' in your equation: you should get the start plus one ' + S.ctx.x1 + "'s worth, " + F(b + m) + '.'
        };
      }
      return finish(p);
    }
  });

  /* =====================================================================
     4. fn.evaluate — use y = mx + b: find y, find x, fill a table (8.PFA.3)
     ===================================================================== */
  LOFT.registerSkill({
    id: 'fn.evaluate', unit: 4, name: 'Evaluate and solve with y = mx + b', sol: '8.PFA.3',
    blurb: 'If y = −3x + 7, find y when x = −2; find x when y = 1',
    tags: ['sign', 'order-ops', 'misread', 'inverse'],
    gen: function (d, rng) {
      var v = P(rng, d === 1 ? ['x', 'x', 'n', 't'] : ['x', 'x', 'n', 't', 'm']);
      var s = P(rng, d === 3 ? SLOPES[3] : (d === 2 ? [[-3, 1], [-2, 1], [4, 1], [-4, 1], [5, 1], [-5, 1], [3, 1]] : [[2, 1], [3, 1], [4, 1], [5, 1], [-2, 1]]));
      var n = s[0], den = s[1], m = n / den;
      var b = d === 1 ? R(rng, 1, 9) : U.randIntNZ(rng, -9, 9);
      var variant = P(rng, ['findY', 'findY', 'findX', 'table'].slice(0, d === 1 ? 4 : 4));
      var eq = eqTex(n, den, b, v), p;
      if (variant === 'findY') {
        var x = (d === 1 ? R(rng, 1, 6) : P(rng, [-1, -2, -3, -4, -6, 2, 3, 5].filter(function (q) { return d === 2 || true; }))) * 1;
        if (den !== 1) x = den * P(rng, d === 1 ? [1, 2] : [-1, -2, 1, 2, -3]);
        var y = m * x + b;
        p = {
          prompt: 'If ' + T(eq) + ', what is ' + T('y') + ' when ' + T(v + ' = ' + F(x)) + '?',
          answer: { type: 'numeric', value: y, label: 'y =' },
          traps: [
            { match: m * (-x) + b, tag: 'sign', note: x < 0 ? 'Substituting a negative: ' + T(mTex(n, den) + '\\cdot(' + F(x) + ')') + ' is ' + F(m * x) + '. Keep the parentheses around ' + F(x) + ' so the sign survives.' : 'The product ' + T(mTex(n, den) + '\\cdot' + F(x)) + ' is ' + F(m * x) + '. Check the sign of each piece before adding.' },
            { match: m * (x + b), tag: 'order-ops', note: 'Multiply first, then add: ' + T(mTex(n, den) + '\\cdot' + U.paren(x)) + ' first, and only then ' + (b < 0 ? 'subtract ' + F(-b) : 'add ' + F(b)) + '. The ' + F(b) + ' is not multiplied.' },
            { match: (x - b) / m, tag: 'misread', note: 'That would be ' + T(v) + ' if ' + F(x) + ' were the ' + T('y') + '-value. Here ' + F(x) + ' is ' + T(v) + ': substitute it and compute ' + T('y') + '.' },
            { match: m * x - b, tag: 'sign', note: 'The constant is ' + (b > 0 ? '+' : '') + F(b) + ', so after multiplying you should ' + (b > 0 ? 'add ' + F(b) : 'subtract ' + F(-b)) + '.' }
          ],
          hints: [
            'Replace ' + T(v) + ' with the number (in parentheses), then follow order of operations: multiply before adding.',
            T('y = ' + mTex(n, den) + '(' + F(x) + ')' + (b < 0 ? ' - ' + F(-b) : ' + ' + F(b))) + '. Do the multiplication first.',
            T(mTex(n, den) + '\\cdot' + U.paren(x) + ' = ' + F(m * x)) + '. Now ' + (b < 0 ? 'subtract ' + F(-b) : 'add ' + F(b)) + '.'
          ],
          steps: [
            'Substitute: ' + T('y = ' + mTex(n, den) + '(' + F(x) + ')' + (b < 0 ? ' - ' + F(-b) : ' + ' + F(b))) + '.',
            'Multiply: ' + T(mTex(n, den) + '\\cdot' + U.paren(x) + ' = ' + F(m * x)) + '.',
            'Add: ' + T(F(m * x) + (b < 0 ? ' - ' + F(-b) : ' + ' + F(b)) + ' = ' + F(y)) + '. So ' + T('y = ' + F(y)) + '.'
          ],
          check: 'Sign check: ' + T(mTex(n, den)) + ' times ' + U.paren(x) + ' should be ' + (m * x >= 0 ? 'positive' : 'negative') + '. Is your middle number ' + F(m * x) + '?'
        };
      } else if (variant === 'findX') {
        var xs = den !== 1 ? den * P(rng, d === 1 ? [1, 2, 3] : [-2, -1, 1, 2, 3]) : (d === 1 ? R(rng, 1, 8) : U.randIntNZ(rng, -7, 7));
        var ys = m * xs + b;
        p = {
          prompt: 'If ' + T(eq) + ', find ' + T(v) + ' when ' + T('y = ' + F(ys)) + '.',
          answer: { type: 'numeric', value: xs, label: v + ' =' },
          traps: [
            { match: m * ys + b, tag: 'misread', note: F(ys) + ' is the ' + T('y') + '-value, not ' + T(v) + '. Put it on the left side and solve for ' + T(v) + ' instead of substituting it for ' + T(v) + '.' },
            { match: (ys + b) / m, tag: 'inverse', note: 'To undo ' + (b > 0 ? '+ ' + F(b) : '− ' + F(-b)) + ', ' + (b > 0 ? 'subtract ' + F(b) + ' from' : 'add ' + F(-b) + ' to') + ' both sides first: ' + T(F(ys) + (b > 0 ? ' - ' : ' + ') + F(Math.abs(b)) + ' = ' + F(ys - b)) + '.' },
            { match: (ys - b) * m, tag: 'inverse', note: 'After moving the constant you have ' + T(mTex(n, den) + v + ' = ' + F(ys - b)) + '. Undo the multiplication by DIVIDING by ' + T(mTex(n, den)) + (den !== 1 ? ' (multiply by its reciprocal)' : '') + '.' },
            { match: -xs, tag: 'sign', note: 'Check the last division: ' + T(F(ys - b)) + ' divided by ' + T(mTex(n, den)) + ' is ' + F(xs) + '. Watch whether the signs match.' }
          ],
          hints: [
            'You know ' + T('y') + ', not ' + T(v) + '. Write ' + T(F(ys) + ' = ' + rhsTex(n, den, b, v)) + ' and undo the operations in reverse: constant first, then the coefficient.',
            (b > 0 ? 'Subtract ' + F(b) + ' from' : 'Add ' + F(-b) + ' to') + ' both sides: ' + T(F(ys - b) + ' = ' + rhsTex(n, den, 0, v)) + '.',
            'Now divide both sides by ' + T(mTex(n, den)) + (den !== 1 ? ' (same as multiplying by ' + T(mTex(den, n)) + ')' : '') + '.'
          ],
          steps: [
            'Substitute ' + T('y = ' + F(ys)) + ': ' + T(F(ys) + ' = ' + rhsTex(n, den, b, v)) + '.',
            (b > 0 ? 'Subtract ' + F(b) + ' from' : 'Add ' + F(-b) + ' to') + ' both sides: ' + T(F(ys - b) + ' = ' + rhsTex(n, den, 0, v)) + '.',
            'Divide by ' + T(mTex(n, den)) + ': ' + T(v + ' = ' + F(xs)) + '.'
          ],
          check: 'Substitute back: does ' + T(mTex(n, den) + '\\cdot' + U.paren(xs) + (b < 0 ? ' - ' + F(-b) : ' + ' + F(b))) + ' equal ' + F(ys) + '?'
        };
      } else {
        // complete a table: one missing y (or at d>=2, one missing x)
        var start = den !== 1 ? -den * (d === 1 ? 0 : 1) : (d === 1 ? 0 : R(rng, -3, 0));
        var step = den;
        var txs = [], tys = [];
        for (var i = 0; i < 4; i++) { txs.push(start + i * step); tys.push(m * (start + i * step) + b); }
        var missIdx = R(rng, 0, 3), missX = d >= 2 && C(rng, 0.4);
        var shownX = txs.slice(), shownY = tys.slice();
        if (missX) shownX[missIdx] = '?'; else shownY[missIdx] = '?';
        var target = missX ? txs[missIdx] : tys[missIdx], known = missX ? tys[missIdx] : txs[missIdx];
        p = {
          prompt: 'The table below follows the rule ' + T(eq) + '. What number belongs in the cell marked <b>?</b>' + table(shownX, shownY, T(v), T('y')),
          answer: { type: 'numeric', value: target, label: (missX ? v : 'y') + ' =' },
          traps: missX ? [
            { match: m * known + b, tag: 'misread', note: 'The missing cell is in the ' + T(v) + ' row, so ' + F(known) + ' is the ' + T('y') + '-value. Solve ' + T(F(known) + ' = ' + rhsTex(n, den, b, v)) + ' for ' + T(v) + '.' },
            { match: (known + b) / m, tag: 'inverse', note: 'Undo the ' + (b > 0 ? '+ ' + F(b) : '− ' + F(-b)) + ' by doing the opposite: ' + (b > 0 ? 'subtract' : 'add') + ' ' + F(Math.abs(b)) + ' on both sides first.' },
            { match: -target, tag: 'sign', note: 'Check the division at the end: ' + F(known - b) + ' ÷ ' + T(mTex(n, den)) + ' = ' + F(target) + '.' }
          ] : [
            { match: m * (-known) + b, tag: 'sign', note: known < 0 ? 'Substituting ' + F(known) + ': the product ' + T(mTex(n, den) + '\\cdot(' + F(known) + ')') + ' is ' + F(m * known) + '. Keep the negative inside parentheses.' : 'The product ' + T(mTex(n, den) + '\\cdot' + F(known)) + ' is ' + F(m * known) + '. Re-check its sign.' },
            { match: m * (known + b), tag: 'order-ops', note: 'Multiply ' + T(mTex(n, den)) + ' by ' + U.paren(known) + ' FIRST, then ' + (b < 0 ? 'subtract ' + F(-b) : 'add ' + F(b)) + '. The constant is never multiplied.' },
            { match: (known - b) / m, tag: 'misread', note: 'The missing cell is in the ' + T('y') + ' row: substitute ' + T(v + ' = ' + F(known)) + ' into the rule rather than solving for ' + T(v) + '.' },
            { match: missIdx > 0 ? tys[missIdx - 1] : tys[missIdx + 1], tag: 'arithmetic', note: 'That is the neighbouring cell. Each step of ' + F(step) + ' in ' + T(v) + ' changes ' + T('y') + ' by ' + F(m * step) + '.' }
          ],
          hints: [
            missX ? 'The ? is a ' + T(v) + '-value and you know its ' + T('y') + ' (' + F(known) + '). Set the rule equal to ' + F(known) + ' and solve.' : 'The ? is a ' + T('y') + '-value. Substitute its ' + T(v) + ' (' + F(known) + ') into the rule.',
            missX ? T(F(known) + ' = ' + rhsTex(n, den, b, v)) + '. Undo the constant first, then the coefficient.' : T('y = ' + mTex(n, den) + '(' + F(known) + ')' + (b < 0 ? ' - ' + F(-b) : ' + ' + F(b))) + '. Multiply before adding.',
            missX ? T(F(known - b) + ' = ' + rhsTex(n, den, 0, v)) + '. Divide by ' + T(mTex(n, den)) + '.' : T(mTex(n, den) + '\\cdot' + U.paren(known) + ' = ' + F(m * known)) + '. Now ' + (b < 0 ? 'subtract ' + F(-b) : 'add ' + F(b)) + '.'
          ],
          steps: missX ? [
            'The missing ' + T(v) + ' pairs with ' + T('y = ' + F(known)) + ': ' + T(F(known) + ' = ' + rhsTex(n, den, b, v)) + '.',
            (b > 0 ? 'Subtract ' + F(b) : 'Add ' + F(-b)) + ': ' + T(F(known - b) + ' = ' + rhsTex(n, den, 0, v)) + '.',
            'Divide by ' + T(mTex(n, den)) + ': ' + T(v + ' = ' + F(target)) + '.'
          ] : [
            'The missing ' + T('y') + ' pairs with ' + T(v + ' = ' + F(known)) + ': ' + T('y = ' + mTex(n, den) + '(' + F(known) + ')' + (b < 0 ? ' - ' + F(-b) : ' + ' + F(b))) + '.',
            'Multiply: ' + T(mTex(n, den) + '\\cdot' + U.paren(known) + ' = ' + F(m * known)) + '.',
            'Add the constant: ' + T('y = ' + F(target)) + '.'
          ],
          check: 'Pattern check: in this table ' + T('y') + ' changes by ' + F(m * step) + ' each column. Does your number fit between its neighbours?'
        };
      }
      return finish(p);
    }
  });

  /* =====================================================================
     5. fn.interpret — what do m and b mean? which story / graph matches? (8.PFA.3)
     ===================================================================== */
  function storyLine(S) { // "starts with $4 and adds $2 each week" style phrase for a ctx with given m,b
    var c = S.ctx, rate = S.m < 0 ? c.down(Math.abs(S.m)) : c.up(S.m);
    return c.start(S.b, S.name) + (/^plus/.test(rate) ? ' ' : ' and ') + rate + '.';
  }
  LOFT.registerSkill({
    id: 'fn.interpret', unit: 4, name: 'Interpret slope and y-intercept', sol: '8.PFA.3',
    blurb: 'In y = 8x + 20 for a phone plan, what does the 20 mean?',
    tags: ['misread', 'formula'],
    gen: function (d, rng) {
      var variant = P(rng, d === 1 ? ['meanB', 'meanM', 'shift', 'match', 'meanB', 'meanM'] : ['meanB', 'meanM', 'shift', 'match', 'graphMatch', 'steep']);
      var S = story(rng, d, { noNeg: d === 1, small: variant === 'graphMatch', graph: variant === 'graphMatch' }), c = S.ctx, p;
      var mAbs = Math.abs(S.m);
      if (variant === 'meanB' || variant === 'meanM') {
        var askB = variant === 'meanB';
        var opts = [c.bMean(S.b), c.mMean(S.m), c.tot(F(askB ? S.b : mAbs)), 'the value of ' + T('x') + ', ' + c.xq];
        p = {
          prompt: S.text + ' ' + S.lets + ' The situation is modelled by ' + T(S.eqT) + '. What does the <b>' + F(askB ? S.b : mAbs) + '</b> ' + (askB ? '' : '(the ' + (S.m < 0 ? 'negative ' : '') + 'slope) ') + 'represent?',
          answer: { type: 'choice', options: opts, correct: askB ? 0 : 1, shuffle: true },
          traps: [
            { match: askB ? 1 : 0, tag: 'misread', note: askB ? 'That describes the slope, the number multiplying ' + T('x') + '. The ' + F(S.b) + ' stands alone, so it is the value when ' + T('x = 0') + ': the starting amount.' : 'That describes the starting value ' + T('b') + '. The slope is the number multiplying ' + T('x') + ': how much ' + T('y') + ' changes for each one more ' + c.x1 + '.' },
            { match: 2, tag: 'misread', note: 'The number ' + F(askB ? S.b : mAbs) + ' is not a total after some time. In ' + T('y = mx + b') + ', ' + T('m') + ' is a rate per ' + c.x1 + ' and ' + T('b') + ' is the amount at the very start.' },
            { match: 3, tag: 'formula', note: T('x') + ' counts ' + c.x + '; it is the variable, not a fixed number in the equation. The constants describe the start (' + T('b') + ') and the rate (' + T('m') + ').' }
          ],
          hints: [
            'In ' + T('y = mx + b') + ' the number multiplying ' + T('x') + ' is a RATE (per one ' + c.x1 + ') and the number standing alone is the START (when ' + T('x = 0') + ').',
            askB ? 'Set ' + T('x = 0') + ' (no ' + c.x + ' yet): ' + T('y = ' + F(S.b)) + '. What is true at the very beginning?' : 'Compare ' + T('x = 1') + ' and ' + T('x = 2') + ': ' + T('y') + ' changes by ' + F(S.m) + '. What in the story changes by that amount every ' + c.x1 + '?',
            askB ? 'The ' + F(S.b) + ' is what you have (or pay) before any ' + c.x + ' are counted.' : 'The ' + F(mAbs) + ' is the per-' + c.x1 + ' change' + (S.m < 0 ? ', and the negative sign says it is a decrease' : '') + '.'
          ],
          steps: [
            'Match the equation to ' + T('y = mx + b') + ': ' + T('m = ' + F(S.m)) + ' (slope, the rate) and ' + T('b = ' + F(S.b)) + ' (y-intercept, the start).',
            askB ? 'At ' + T('x = 0') + ' the equation gives ' + T('y = ' + F(S.b)) + ', so ' + F(S.b) + ' is ' + c.bMean(S.b) + '.' : 'Each time ' + T('x') + ' goes up by 1, ' + T('y') + ' changes by ' + F(S.m) + ', so the slope is ' + c.mMean(S.m) + '.'
          ],
          check: 'Ask: does this number happen ONCE (start) or AGAIN for every ' + c.x1 + ' (rate)? Once means ' + T('b') + ', again means ' + T('m') + '.'
        };
      } else if (variant === 'match' || variant === 'graphMatch') {
        // which story matches this equation (or graph)?
        var altM = S.m, altB = S.b, guard = 0;
        var pool = c.mRates[d].filter(function (q) { return q !== mAbs; }), poolB = c.bVals[d].filter(function (q) { return q !== S.b; });
        var m2 = P(rng, pool.length ? pool : [mAbs + 1]), b2 = P(rng, poolB.length ? poolB : [S.b + 5]);
        var canNeg = c.neg && !c.onlyNeg;
        var stories = [
          storyLine(S),
          storyLine({ ctx: c, m: S.m < 0 ? -S.b : S.b, b: mAbs, name: S.name }),
          canNeg ? storyLine({ ctx: c, m: -S.m, b: S.b, name: S.name }) : storyLine({ ctx: c, m: S.m < 0 ? -m2 : m2, b: S.b, name: S.name }),
          storyLine({ ctx: c, m: S.m, b: b2, name: S.name })
        ];
        var isGraph = variant === 'graphMatch';
        var fig = '';
        if (isGraph) {
          var Gm = 10;
          fig = U.svgGrid({ min: 0, max: Gm, labelEvery: 1, lines: [{ m: S.m, b: S.b }], points: [{ x: 0, y: S.b, label: '(0, ' + F(S.b) + ')' }, { x: 1, y: S.b + S.m, label: '(1, ' + F(S.b + S.m) + ')' }] });
        }
        p = {
          prompt: (isGraph ? 'The graph shows ' + T('y') + ' = ' + c.yq.replace(/^the /, '') + ' against ' + T('x') + ' = ' + c.xq.replace(/^the /, '') + '. Which situation matches the graph?' : 'Which situation matches the equation ' + T(S.eqT) + ', where ' + T('x') + ' = ' + c.xq.replace(/^the /, '') + ' and ' + T('y') + ' = ' + c.yq.replace(/^the /, '') + '?'),
          answer: { type: 'choice', options: stories, correct: 0, shuffle: true },
          traps: [
            { match: 1, tag: 'misread', note: 'This swaps the two numbers. ' + (isGraph ? 'The y-axis crossing (' + F(S.b) + ') is the start; the change per step (' + F(mAbs) + ') is the rate.' : 'The number multiplying ' + T('x') + ' (' + F(mAbs) + ') is the per-' + c.x1 + ' rate; the constant (' + F(S.b) + ') is the start.') },
            { match: 2, tag: canNeg ? 'sign' : 'misread', note: canNeg ? 'The direction is backwards. ' + (isGraph ? 'The line goes ' + (S.m > 0 ? 'up' : 'down') + ' from left to right, so ' + T('y') : 'The slope is ' + F(S.m) + ', so ' + T('y')) + ' ' + (S.m > 0 ? 'increases' : 'decreases') + ' each ' + c.x1 + '.' : 'The rate here is ' + F(m2) + ' per ' + c.x1 + ', but ' + (isGraph ? 'the line ' + (S.m > 0 ? 'rises' : 'falls') + ' ' + F(mAbs) + ' for each 1 step right' : 'the equation says ' + F(mAbs)) + '.' },
            { match: 3, tag: 'misread', note: 'The starting amount is off: ' + (isGraph ? 'the line crosses the y-axis at ' + F(S.b) : 'the constant is ' + F(S.b)) + ', not ' + F(b2) + '.' }
          ],
          hints: [
            'Find the start (' + T('b') + ', the value at ' + T('x = 0') + ') and the rate (' + T('m') + ', the change per ' + c.x1 + ') ' + (isGraph ? 'from the graph' : 'from the equation') + ', then find the story with the same two numbers in the same roles.',
            isGraph ? 'The line crosses the y-axis at ' + F(S.b) + ' and moves to ' + ptT(1, S.b + S.m) + ' one step later, so the rate is ' + F(S.m) + ' per ' + c.x1 + '.' : 'Start = ' + F(S.b) + '; rate = ' + F(S.m) + ' per ' + c.x1 + (S.m < 0 ? ' (negative: it goes down)' : '') + '.',
            'Which story starts at ' + F(S.b) + ' and ' + (S.m < 0 ? 'goes down' : 'goes up') + ' by ' + F(mAbs) + ' each ' + c.x1 + '?'
          ],
          steps: [
            isGraph ? 'Read the y-intercept: the line crosses the y-axis at ' + ptT(0, S.b) + ', so the story starts at ' + F(S.b) + '.' : 'In ' + T(S.eqT) + ' the constant ' + F(S.b) + ' is the starting value.',
            isGraph ? 'Read the slope: from ' + ptT(0, S.b) + ' to ' + ptT(1, S.b + S.m) + ' is a change of ' + F(S.m) + ' per ' + c.x1 + '.' : 'The coefficient ' + F(S.m) + ' is the change per ' + c.x1 + (S.m < 0 ? ', a decrease' : ', an increase') + '.',
            'The matching story: "' + stories[0] + '"'
          ],
          check: 'Check both numbers AND the direction: start ' + F(S.b) + ', ' + (S.m < 0 ? 'down' : 'up') + ' ' + F(mAbs) + ' per ' + c.x1 + '.'
        };
        if (fig) p.figure = fig;
      } else if (variant === 'shift') {
        // y = mx  ->  y = mx + k : how does the graph change?
        var mm = P(rng, d === 1 ? [1, 2, 3] : [2, -1, -2, 3, -3]), k = d === 1 ? R(rng, 1, 6) : U.randIntNZ(rng, -6, 6);
        var vv = P(rng, ['x', 'x', 't', 'n']);
        var opts2 = ['It shifts up ' + Math.abs(k) + ' unit' + (Math.abs(k) === 1 ? '' : 's') + ' (crosses the y-axis at ' + F(Math.abs(k)) + ')', 'It shifts down ' + Math.abs(k) + ' unit' + (Math.abs(k) === 1 ? '' : 's') + ' (crosses the y-axis at ' + F(-Math.abs(k)) + ')', 'It becomes steeper', 'It becomes less steep (flatter)'];
        p = {
          prompt: 'The graph of ' + T('y = ' + U.coef(mm, vv)) + ' is changed to ' + T('y = ' + U.poly([{ c: mm, v: vv }, { c: k }])) + '. How does the graph change?',
          answer: { type: 'choice', options: opts2, correct: k > 0 ? 0 : 1, shuffle: false },
          traps: [
            { match: k > 0 ? 1 : 0, tag: 'sign', note: 'Adding ' + F(k) + ' means every ' + T('y') + '-value ' + (k > 0 ? 'goes up' : 'goes down') + ' by ' + Math.abs(k) + '. The new y-intercept is ' + F(k) + '.' },
            { match: 2, tag: 'formula', note: 'Steepness comes from the slope, and the slope is still ' + F(mm) + '. A constant added at the end only moves the line up or down.' },
            { match: 3, tag: 'formula', note: 'The slope did not change (still ' + F(mm) + '), so the tilt is the same. Only the y-intercept moved, from 0 to ' + F(k) + '.' }
          ],
          hints: [
            'Which part of ' + T('y = mx + b') + ' changed: the slope ' + T('m') + ' or the y-intercept ' + T('b') + '?',
            'Only ' + T('b') + ' changed, from 0 to ' + F(k) + '. ' + T('b') + ' is where the line crosses the y-axis.',
            'Every point on the line moves ' + (k > 0 ? 'up' : 'down') + ' by ' + Math.abs(k) + '; the tilt stays the same.'
          ],
          steps: [
            'Both equations have slope ' + F(mm) + ', so the steepness and direction are unchanged.',
            'The y-intercept changes from 0 to ' + F(k) + ': the whole line slides ' + (k > 0 ? 'up' : 'down') + ' ' + Math.abs(k) + ' unit' + (Math.abs(k) === 1 ? '' : 's') + '.',
            'So the graph shifts ' + (k > 0 ? 'up' : 'down') + ' ' + Math.abs(k) + ' and crosses the y-axis at ' + F(k) + '.'
          ],
          check: 'Test ' + T(vv + ' = 0') + ' in both: old ' + T('y = 0') + ', new ' + T('y = ' + F(k)) + '. That gap is the shift.'
        };
      } else {
        // steep: y = m1 x + b -> y = m2 x + b
        var m1 = P(rng, [1, 2, 3, -1, -2]), m2s = P(rng, [4, 5, 6, -4, -5].filter(function (q) { return Math.sign(q) === Math.sign(m1); })), bb = U.randIntNZ(rng, -5, 5);
        var steeper = Math.abs(m2s) > Math.abs(m1), swap = C(rng, 0.5);
        var from = swap ? m2s : m1, to = swap ? m1 : m2s; steeper = Math.abs(to) > Math.abs(from);
        var opts3 = ['It becomes steeper (slope farther from 0)', 'It becomes less steep (flatter)', 'It shifts up ' + Math.abs(to - from) + ' unit' + (Math.abs(to - from) === 1 ? '' : 's'), 'It shifts down ' + Math.abs(to - from) + ' unit' + (Math.abs(to - from) === 1 ? '' : 's')];
        p = {
          prompt: 'The graph of ' + T('y = ' + U.linear(from, bb)) + ' is changed to ' + T('y = ' + U.linear(to, bb)) + '. How does the graph change?',
          answer: { type: 'choice', options: opts3, correct: steeper ? 0 : 1, shuffle: false },
          traps: [
            { match: steeper ? 1 : 0, tag: 'formula', note: 'Steepness depends on how far the slope is from 0. ' + T('|' + F(to) + '|') + ' is ' + (steeper ? 'bigger' : 'smaller') + ' than ' + T('|' + F(from) + '|') + ', so the line is ' + (steeper ? 'steeper' : 'flatter') + '.' },
            { match: 2, tag: 'formula', note: 'Both lines still cross the y-axis at ' + F(bb) + ', so nothing shifted. Changing the number multiplying ' + T('x') + ' changes the tilt.' },
            { match: 3, tag: 'formula', note: 'The y-intercept is still ' + F(bb) + ' in both, so the line did not slide. The coefficient of ' + T('x') + ' changed, which changes steepness.' }
          ],
          hints: [
            'Which part changed, the slope or the y-intercept? The slope controls tilt; the y-intercept controls where it crosses the y-axis.',
            'The y-intercept is ' + F(bb) + ' in both, so the line did not move up or down. Compare the slopes ' + F(from) + ' and ' + F(to) + '.',
            'A slope farther from 0 rises (or falls) faster per step, so it looks steeper.'
          ],
          steps: [
            'Both equations have y-intercept ' + F(bb) + ', so the line still crosses the y-axis at the same place.',
            'The slope changes from ' + F(from) + ' to ' + F(to) + '. Per 1 step right the line now moves ' + Math.abs(to) + ' instead of ' + Math.abs(from) + '.',
            'So the graph becomes ' + (steeper ? 'steeper' : 'less steep') + '.'
          ],
          check: 'Compare one step: from ' + T('x = 0') + ' to ' + T('x = 1') + ' the old line changes by ' + F(from) + ', the new one by ' + F(to) + '. Bigger size = steeper.'
        };
      }
      return finish(p);
    }
  });

  /* =====================================================================
     6. biv.scatter — scatterplots: trend, best-fit line, predict (8.PS.2)
     ===================================================================== */
  var SCX = [
    { x: 'hours spent studying', y: 'quiz questions answered correctly (out of 10)', dir: 1 },
    { x: 'hours of soccer practice per week', y: 'goals scored this season', dir: 1 },
    { x: 'extra toppings on a bubble tea', y: 'price of the drink ($)', dir: 1 },
    { x: 'hours of sleep', y: 'mistakes on a morning quiz', dir: -1 },
    { x: 'hours since the phone was unplugged', y: 'battery bars remaining (out of 10)', dir: -1 },
    { x: 'weeks of training', y: 'minutes to run a mile', dir: -1 },
    { x: 'rainy days in a month', y: 'bike rides taken that month', dir: -1 },
    { x: 'followers gained (hundreds)', y: 'likes on a post (tens)', dir: 1 },
    { x: 'shoe size', y: 'score on a spelling test (out of 10)', dir: 0 },
    { x: 'number of letters in a first name', y: 'books read this year', dir: 0 }
  ];
  function scatterData(rng, m, b, count, maxV) {
    var pts = [], seen = {}, guard = 0;
    while (pts.length < count && guard++ < 200) {
      var x = R(rng, 0, maxV), noise = P(rng, [-1, 0, 0, 1, 1, -1, 0]);
      var y = Math.round(m * x + b) + noise;
      if (y < 0 || y > maxV) continue;
      var key = x + ',' + y; if (seen[key]) continue; seen[key] = 1;
      pts.push({ x: x, y: y });
    }
    return pts;
  }
  LOFT.registerSkill({
    id: 'biv.scatter', unit: 9, name: 'Scatterplots and lines of best fit', sol: '8.PS.2',
    blurb: 'Is the trend positive or negative? Use y = 2x + 1 to predict y when x = 7',
    tags: ['sign', 'misread', 'formula'],
    gen: function (d, rng) {
      var variant = P(rng, d === 1 ? ['trend', 'predict', 'fit', 'predict'] : ['trend', 'predict', 'predict', 'fit', 'fit']);
      var maxV = 10;
      var ctx = P(rng, SCX.filter(function (c) { return variant === 'trend' ? true : c.dir !== 0; }));
      var dir = ctx.dir;
      var slopes = dir >= 0 ? (d === 1 ? [[1, 1], [1, 2]] : [[1, 1], [1, 2], [2, 3], [3, 4]]) : (d === 1 ? [[-1, 1], [-1, 2]] : [[-1, 1], [-1, 2], [-2, 3], [-3, 4]]);
      var s = P(rng, slopes), n = s[0], den = s[1], m = n / den;
      var b = dir > 0 ? R(rng, 0, 3) : R(rng, 7, maxV);
      var pts;
      if (dir === 0) { pts = []; var seen0 = {}; while (pts.length < 10) { var qx = R(rng, 0, maxV), qy = R(rng, 0, maxV); if (seen0[qx + ',' + qy]) continue; seen0[qx + ',' + qy] = 1; pts.push({ x: qx, y: qy }); } }
      else pts = scatterData(rng, m, b, d === 1 ? 8 : R(rng, 9, 12), maxV);
      var figOpts = { min: 0, max: maxV, labelEvery: 1, points: pts.map(function (q) { return { x: q.x, y: q.y }; }) };
      var ex = pts[R(rng, 0, pts.length - 1)];
      var intro = 'The scatterplot shows ' + T('x') + ' = ' + ctx.x + ' against ' + T('y') + ' = ' + ctx.y + '. For example, the dot at ' + ptT(ex.x, ex.y) + ' means ' + T('x = ' + F(ex.x)) + ' (' + ctx.x.replace(/ \(.*\)$/, '') + ') and ' + T('y = ' + F(ex.y)) + ' (' + ctx.y.replace(/ \(.*\)$/, '') + ').';
      var p;
      if (variant === 'trend') {
        var opts = ['Positive trend: as ' + T('x') + ' increases, ' + T('y') + ' tends to increase', 'Negative trend: as ' + T('x') + ' increases, ' + T('y') + ' tends to decrease', 'No clear trend'];
        var correct = dir > 0 ? 0 : (dir < 0 ? 1 : 2);
        p = {
          prompt: intro + ' Which best describes the relationship between ' + T('x') + ' and ' + T('y') + '?',
          figure: U.svgGrid(figOpts),
          answer: { type: 'choice', options: opts, correct: correct, shuffle: false },
          traps: dir === 0 ? [
            { match: 0, tag: 'misread', note: 'The dots are spread out with no overall direction. A positive trend would look like a band of dots rising from lower-left to upper-right.' },
            { match: 1, tag: 'misread', note: 'The dots do not drift downward as a group; they are scattered everywhere. That is no trend.' }
          ] : [
            { match: dir > 0 ? 1 : 0, tag: 'sign', note: 'Read left to right: the cloud of dots goes ' + (dir > 0 ? 'UP' : 'DOWN') + '. Rising to the right is positive; falling to the right is negative.' },
            { match: 2, tag: 'misread', note: 'A few dots are off the line, but the group clearly drifts ' + (dir > 0 ? 'upward' : 'downward') + ' from left to right. Trend is about the overall direction, not every point.' }
          ],
          hints: [
            'Imagine drawing one straight line through the middle of the dots. Which way does it tilt as you move right?',
            dir === 0 ? 'Can you draw a line that most dots are close to? If the dots are all over the place, there is no trend.' : 'Compare the dots on the left side with the dots on the right side. Are the right-side dots higher or lower?',
            dir === 0 ? 'The dots do not rise or fall as a group, so there is no clear trend.' : 'Dots on the right are ' + (dir > 0 ? 'higher' : 'lower') + ', so ' + T('y') + ' ' + (dir > 0 ? 'increases' : 'decreases') + ' as ' + T('x') + ' increases.'
          ],
          steps: [
            'Look at the overall shape of the dots, moving from left (small ' + T('x') + ') to right (large ' + T('x') + ').',
            dir === 0 ? 'The dots are scattered with no direction a line could follow.' : 'The dots form a band that goes ' + (dir > 0 ? 'up' : 'down') + ' to the right, so bigger ' + T('x') + ' goes with ' + (dir > 0 ? 'bigger' : 'smaller') + ' ' + T('y') + '.',
            'That is a ' + (dir === 0 ? 'no-trend scatterplot' : (dir > 0 ? 'positive' : 'negative') + ' trend') + ': ' + (dir === 0 ? ctx.x + ' and ' + ctx.y + ' are not related.' : 'more ' + ctx.x + ' goes with ' + (dir > 0 ? 'more' : 'fewer') + ' ' + ctx.y + '.')
          ],
          check: 'Positive = uphill to the right, negative = downhill to the right. Trace the dots with your finger left to right: which way did it go?'
        };
      } else if (variant === 'predict') {
        var askX = d === 3 && C(rng, 0.4);
        var xq2, yq2;
        var PICK = { 1: [4, 5, 6, 7, 8, 10, 12], 2: [3, 4, 5, 6], 3: [2, 3, 4], 4: [2, 3] };
        var okX = PICK[den].map(function (q) { return q * den; }).filter(function (xx) { var yy = m * xx + b; return yy >= 0 && yy <= 12; });
        xq2 = okX.length ? P(rng, okX) : den; yq2 = m * xq2 + b;
        var eqT = eqTex(n, den, b), lineFig = U.svgGrid(Object.assign({}, figOpts, { lines: [{ m: m, b: b }] }));
        p = {
          prompt: intro + ' The line of best fit is ' + T(eqT) + '. Use the line to <b>predict</b> ' + (askX ? T('x') + ' when ' + T('y = ' + F(yq2)) : T('y') + ' when ' + T('x = ' + F(xq2))) + '.' + (Number.isInteger(askX ? xq2 : yq2) ? '' : ' Round to the nearest tenth.'),
          figure: lineFig,
          answer: { type: 'numeric', value: askX ? xq2 : yq2, label: askX ? 'x =' : 'y =', tolerance: Number.isInteger(askX ? xq2 : yq2) ? undefined : 0.06 },
          traps: askX ? [
            { match: m * yq2 + b, tag: 'misread', note: F(yq2) + ' is the ' + T('y') + '-value. Set the equation equal to it and solve for ' + T('x') + ' instead of substituting it for ' + T('x') + '.' },
            { match: (yq2 + b) / m, tag: 'inverse', note: 'First undo the ' + (b > 0 ? '+ ' + F(b) : '− ' + F(-b)) + ' by ' + (b > 0 ? 'subtracting' : 'adding') + ' ' + F(Math.abs(b)) + ' on both sides, then divide by the slope.' },
            { match: -xq2, tag: 'sign', note: 'Dividing ' + F(yq2 - b) + ' by ' + T(mTex(n, den)) + ' gives ' + F(xq2) + '. Check the sign of each piece.' }
          ] : [
            { match: (xq2 - b) / m, tag: 'misread', note: F(xq2) + ' is the ' + T('x') + '-value (' + ctx.x + '). Substitute it for ' + T('x') + ' and compute ' + T('y') + ', rather than solving for ' + T('x') + '.' },
            { match: -m * xq2 + b, tag: 'sign', note: 'The slope is ' + T(mTex(n, den)) + ', so ' + T('y') + ' should ' + (m > 0 ? 'go up' : 'go down') + ' from ' + F(b) + ' as ' + T('x') + ' grows. ' + T(mTex(n, den) + '\\cdot' + F(xq2) + ' = ' + F(m * xq2)) + '.' },
            { match: m * (xq2 + b), tag: 'order-ops', note: 'Multiply ' + T(mTex(n, den)) + ' by ' + F(xq2) + ' first, then ' + (b >= 0 ? 'add ' + F(b) : 'subtract ' + F(-b)) + '. The intercept is not multiplied.' },
            { match: m * xq2, tag: 'arithmetic', note: 'You have the slope part, ' + F(m * xq2) + '. Do not forget to add the y-intercept ' + F(b) + '.' }
          ],
          hints: [
            'Predicting with a line of best fit means substituting into its equation. You know ' + (askX ? T('y') : T('x')) + '; find the other one.',
            askX ? T(F(yq2) + ' = ' + rhsTex(n, den, b)) + '. Undo the constant first, then divide by the slope.' : T('y = ' + mTex(n, den) + '\\cdot' + F(xq2) + (b > 0 ? ' + ' + F(b) : (b < 0 ? ' - ' + F(-b) : ''))) + '. Multiply, then add.',
            askX ? T(F(yq2 - b) + ' = ' + rhsTex(n, den, 0)) + ', so divide by ' + T(mTex(n, den)) + '.' : T(mTex(n, den) + '\\cdot' + F(xq2) + ' = ' + F(m * xq2)) + '; now add ' + F(b) + '.'
          ],
          steps: askX ? [
            'Substitute ' + T('y = ' + F(yq2)) + ': ' + T(F(yq2) + ' = ' + rhsTex(n, den, b)) + '.',
            (b > 0 ? 'Subtract ' + F(b) : (b < 0 ? 'Add ' + F(-b) : 'There is no constant to move')) + ': ' + T(F(yq2 - b) + ' = ' + rhsTex(n, den, 0)) + '.',
            'Divide by ' + T(mTex(n, den)) + ': ' + T('x = ' + F(xq2)) + '. The line predicts about ' + F(xq2) + ' ' + ctx.x + '.'
          ] : [
            'Substitute ' + T('x = ' + F(xq2)) + ' into ' + T(eqT) + ': ' + T('y = ' + mTex(n, den) + '\\cdot' + F(xq2) + (b > 0 ? ' + ' + F(b) : (b < 0 ? ' - ' + F(-b) : ''))) + '.',
            'Multiply: ' + T(mTex(n, den) + '\\cdot' + F(xq2) + ' = ' + F(m * xq2)) + '.',
            'Add the intercept: ' + T('y = ' + F(yq2)) + '. The line predicts about ' + F(yq2) + ' ' + ctx.y.replace(/ \(.*\)$/, '') + '.'
          ],
          check: askX ? 'Plug your ' + T('x') + ' back into ' + T(eqT) + ': do you get ' + F(yq2) + '?' : 'Does your answer make sense with the trend? The line is going ' + (m > 0 ? 'up' : 'down') + ', so the prediction should be ' + (m > 0 ? 'above' : 'below') + ' the y-intercept ' + F(b) + '.'
        };
      } else {
        // which equation best fits the plotted points?
        var cands = [eqTex(n, den, b), eqTex(-n, den, b), eqTex(b, 1, Math.abs(n) === den ? b + 2 : m)];
        if (dir < 0 && b === Math.abs(m)) cands[2] = eqTex(n, den, b - 3);
        var swapTex = eqTex(b, 1, Math.round(Math.abs(m) * 2) / 2 || 1);
        cands[2] = swapTex;
        if (cands[2] === cands[0] || cands[2] === cands[1]) cands[2] = eqTex(n, den, b + (dir > 0 ? 4 : -4));
        var order = U.shuffle(rng, [0, 1, 2]); // order[i] = which candidate sits in slot i
        var slotOf = function (ci) { return order.indexOf(ci); };
        p = {
          prompt: intro + ' Which equation is the best fit for the plotted points?',
          figure: U.svgGrid(figOpts),
          answer: { type: 'choice', options: order.map(function (ci) { return T(cands[ci]); }), correct: slotOf(0), shuffle: true },
          traps: [
            { match: slotOf(1), tag: 'sign', note: 'The dots go ' + (dir > 0 ? 'up' : 'down') + ' to the right, so the slope must be ' + (dir > 0 ? 'positive' : 'negative') + '. This equation tilts the wrong way.' },
            { match: slotOf(2), tag: 'misread', note: 'Check where the line would cross the y-axis: the dots near ' + T('x = 0') + ' are around ' + T('y = ' + F(b)) + ', so ' + T('b') + ' should be about ' + F(b) + '. Then check the slope against the climb of the dots.' }
          ],
          hints: [
            'Two things to match: where the band of dots meets the y-axis (that is ' + T('b') + ') and whether it goes up or down, and how fast (that is ' + T('m') + ').',
            'Near ' + T('x = 0') + ' the dots sit around ' + T('y = ' + F(b)) + ', so the y-intercept should be about ' + F(b) + '. Now check the direction: the dots go ' + (dir > 0 ? 'up' : 'down') + '.',
            'From ' + T('x = 0') + ' to ' + T('x = ' + F(den * 2)) + ' the dots change by about ' + F(n * 2) + ', so the slope is about ' + T(mTex(n, den)) + '.'
          ],
          steps: [
            'Read the y-intercept from the dots near the y-axis: about ' + F(b) + '.',
            'Read the direction and steepness: the dots ' + (dir > 0 ? 'rise' : 'fall') + ' about ' + F(Math.abs(n)) + ' for every ' + F(den) + ' step' + (den === 1 ? '' : 's') + ' right, so ' + T('m \\approx ' + mTex(n, den)) + '.',
            'The equation that matches both is ' + T(eqTex(n, den, b)) + '.'
          ],
          check: 'Pick one dot and plug its ' + T('x') + ' into your equation: the ' + T('y') + ' you get should be within 1 of the dot.'
        };
      }
      return finish(p);
    }
  });
})();
