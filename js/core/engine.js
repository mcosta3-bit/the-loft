/* The Loft — learner model, adaptivity, quest builder, persistence. */
(function (root) {
  var LOFT = root.LOFT = root.LOFT || {};
  var U = LOFT.util;
  var E = LOFT.engine = {};
  var KEY = 'loft.state.v1';
  var DAY = 86400000;

  E.ERROR_TAGS = {
    'sign': { name: 'Sign slips', kid: 'a sign flipped or went missing', careless: true },
    'distribute': { name: 'Distributing', kid: 'the distribution didn’t reach every term', careless: true },
    'like-terms': { name: 'Like terms', kid: 'unlike terms got combined', careless: true },
    'inverse': { name: 'Inverse operations', kid: 'the undo step went the wrong way', careless: false },
    'ineq-flip': { name: 'Inequality flip', kid: 'the inequality symbol needed a flip', careless: true },
    'order-ops': { name: 'Order of operations', kid: 'steps were done out of order', careless: true },
    'arithmetic': { name: 'Arithmetic', kid: 'a small arithmetic slip', careless: true },
    'misread': { name: 'Reading the question', kid: 'the answer was to a slightly different question', careless: true },
    'place-value': { name: 'Place value', kid: 'a decimal or exponent landed one place off', careless: true },
    'fraction': { name: 'Fractions', kid: 'a fraction step slipped', careless: false },
    'formula': { name: 'Formulas', kid: 'the formula was mixed up', careless: false },
    'units': { name: 'Units', kid: 'the units didn’t match', careless: true }
  };

  E.UNITS = {
    1: { key: 'data', name: 'Data & Boxplots', quarter: 1 },
    2: { key: 'num', name: 'Real Numbers', quarter: 1 },
    3: { key: 'ratio', name: 'Percents & Probability', quarter: 1 },
    4: { key: 'fn', name: 'Linear Functions', quarter: 2 },
    5: { key: 'eq', name: 'Expressions & Equations', quarter: 2 },
    6: { key: 'ineq', name: 'Inequalities', quarter: 3 },
    7: { key: 'geo', name: 'Angles, Pythagorean & Transformations', quarter: 3 },
    8: { key: 'meas', name: 'Area, Volume & Surface Area', quarter: 3 },
    9: { key: 'biv', name: 'Scatterplots', quarter: 4 },
    10: { key: 'alg1', name: 'Algebra 1 Preview', quarter: 0 }
  };
  // FCPS 2026-27 approximate quarter windows (month is 0-based)
  E.SCHEDULE = [
    { q: 1, start: new Date(2026, 7, 24), end: new Date(2026, 9, 30), units: [1, 2, 3] },
    { q: 2, start: new Date(2026, 10, 2), end: new Date(2027, 0, 22), units: [4, 5] },
    { q: 3, start: new Date(2027, 0, 25), end: new Date(2027, 3, 2), units: [6, 7, 8] },
    { q: 4, start: new Date(2027, 3, 5), end: new Date(2027, 5, 12), units: [8, 9] }
  ];

  /* ---------- state ---------- */
  function defaultState() {
    return {
      v: 1,
      profile: { name: '', created: Date.now(), onboarded: false },
      skills: {},
      errors: {},
      prefs: {
        help: { nudge: { n: 0, ok: 0 }, worked: { n: 0, ok: 0 }, walk: { n: 0, ok: 0 } },
        format: { choice: { n: 0, ok: 0 }, typed: { n: 0, ok: 0 } },
        hours: {},
        slowMode: 'auto',
        sound: true,
        focusUnits: null,
        questLen: 6,
        reduceMotion: false
      },
      adapt: { careless: 0, posStats: [], questsPlayed: 0, lastBreakAt: 0, continued: 0 },
      economy: {
        coins: 0, xp: 0, streak: 0, bestStreak: 0, lastPlayDate: null, freezes: 0,
        inventory: {}, placed: [], theme: 'theme-cream', ownedThemes: ['theme-cream'], boxes: 0
      },
      sessions: [],
      daily: { date: null, quests: 0, bonus: false }
    };
  }
  E.state = null;
  E.load = function () {
    var s = null;
    try { var raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw); } catch (e) { s = null; }
    E.state = s && s.v === 1 ? s : defaultState();
    // forward-compat defaults
    var d = defaultState();
    ['profile', 'prefs', 'adapt', 'economy', 'daily'].forEach(function (k) { E.state[k] = Object.assign({}, d[k], E.state[k] || {}); });
    E.state.prefs.help = Object.assign({}, d.prefs.help, E.state.prefs.help);
    E.state.prefs.format = Object.assign({}, d.prefs.format, E.state.prefs.format);
    return E.state;
  };
  E.save = function () { try { localStorage.setItem(KEY, JSON.stringify(E.state)); } catch (e) { /* storage unavailable */ } };
  E.reset = function () { E.state = defaultState(); E.save(); };
  E.exportState = function () { return btoa(unescape(encodeURIComponent(JSON.stringify(E.state)))); };
  E.importState = function (code) {
    var s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (!s || s.v !== 1) throw new Error('not a Loft save code');
    E.state = s; E.load(); E.save();
  };

  /* ---------- skills & mastery ---------- */
  function skillState(id) {
    var S = E.state.skills;
    if (!S[id]) S[id] = { p: 0.2, n: 0, ok: 0, streak: 0, d: 1, last: 0, due: 0, hist: [] };
    return S[id];
  }
  E.skillState = skillState;
  E.mastery = function (id) { return skillState(id).p; };
  E.unitSkills = function (unit) { return LOFT.skills.filter(function (s) { return s.unit === unit; }); };
  E.unitMastery = function (unit) {
    var sk = E.unitSkills(unit); if (!sk.length) return 0;
    return sk.reduce(function (a, s) { var ss = skillState(s.id); return a + (ss.n ? ss.p : 0); }, 0) / sk.length;
  };
  function intervalFor(p) { return p < 0.5 ? 1 : p < 0.75 ? 3 : p < 0.9 ? 7 : 14; }

  // Bayesian knowledge tracing, lightly weighted by difficulty and help used.
  function updateMastery(ss, correct, d, hintsUsed, isChoice) {
    var guess = isChoice ? 0.35 : 0.25, slip = 0.15, learn = 0.10 + 0.04 * d;
    var p = ss.p, post;
    if (correct) post = p * (1 - slip) / (p * (1 - slip) + (1 - p) * guess);
    else post = p * slip / (p * slip + (1 - p) * (1 - guess));
    post = 0.7 * post + 0.3 * p;                          // one answer is evidence, not a verdict
    if (hintsUsed >= 2) post = (post + p) / 2;          // heavy help = weaker evidence
    if (correct) post = post + (1 - post) * learn * (0.6 + 0.2 * d);
    ss.p = Math.max(0.05, Math.min(0.98, post));
  }

  /* ---------- schedule & focus ---------- */
  E.currentQuarter = function (now) {
    now = now || new Date();
    for (var i = 0; i < E.SCHEDULE.length; i++) { var q = E.SCHEDULE[i]; if (now >= q.start && now <= q.end) return q; }
    if (now < E.SCHEDULE[0].start) return E.SCHEDULE[0];
    if (now > E.SCHEDULE[3].end) return E.SCHEDULE[3];
    for (var j = 0; j < E.SCHEDULE.length - 1; j++) if (now > E.SCHEDULE[j].end && now < E.SCHEDULE[j + 1].start) return E.SCHEDULE[j + 1];
    return E.SCHEDULE[1];
  };
  // units being taught now, with the "most current" first
  // What she says she is doing in class this week. {units:[], skills:[], setAt:ts} or null for auto.
  E.classFocus = function () { var c = E.state.prefs.classFocus; return c && (c.units && c.units.length || c.skills && c.skills.length) ? c : null; };
  E.setClassFocus = function (units, skills) {
    if ((!units || !units.length) && (!skills || !skills.length)) { E.state.prefs.classFocus = null; E.state.prefs.focusUnits = null; }
    else {
      var us = (units || []).slice();
      (skills || []).forEach(function (id) { var sk = LOFT.skillById[id]; if (sk && us.indexOf(sk.unit) < 0) us.push(sk.unit); });
      E.state.prefs.classFocus = { units: us, skills: (skills || []).slice(), setAt: Date.now() };
      E.state.prefs.focusUnits = us;
    }
    E.save();
  };
  E.classFocusStale = function () { var c = E.classFocus(); return !!c && Date.now() - c.setAt > 10 * DAY; };
  E.focusUnits = function () {
    var pref = E.state.prefs.focusUnits;
    if (pref && pref.length) return pref.slice();
    var q = E.currentQuarter(), now = Date.now();
    var frac = Math.max(0, Math.min(1, (now - q.start) / (q.end - q.start)));
    var idx = Math.min(q.units.length - 1, Math.floor(frac * q.units.length));
    var out = [q.units[idx]];
    if (idx > 0) out.push(q.units[idx - 1]);
    if (idx < q.units.length - 1 && frac - idx / q.units.length > 0.5 / q.units.length) out.push(q.units[idx + 1]); // next unit joins in the second half of the current one
    return out;
  };
  E.reviewUnits = function () {
    var focus = E.focusUnits(), maxF = Math.max.apply(null, focus);
    var out = []; for (var u = 1; u < maxF; u++) if (focus.indexOf(u) < 0 && E.unitSkills(u).length) out.push(u);
    return out;
  };
  E.upcomingUnits = function () {
    var focus = E.focusUnits(), maxF = Math.max.apply(null, focus), out = [];
    for (var u = maxF + 1; u <= 9; u++) if (E.unitSkills(u).length) out.push(u);
    return out;
  };

  /* ---------- quest building ---------- */
  var rng = U.makeRng((Date.now() ^ 0x5bd1e995) >>> 0);
  function weightedPick(items, weightFn) {
    var total = 0, ws = items.map(function (it) { var w = Math.max(0.001, weightFn(it)); total += w; return w; });
    var r = rng.next() * total;
    for (var i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  }
  function needWeight(s) {
    var ss = skillState(s.id), now = Date.now();
    var due = ss.due && now > ss.due ? 1.0 : 0.2;
    var fresh = ss.n === 0 ? 0.8 : 0;
    return (1.1 - ss.p) * 1.5 + due + fresh;
  }
  E.questLen = function () { return Math.max(4, Math.min(10, E.state.prefs.questLen || 6)); };

  // type: focus | review | detective | preview | skill | mixed ; opts: {skillId}
  E.buildQuest = function (type, opts) {
    opts = opts || {};
    var len = E.questLen(), pool = [], title = '', subtitle = '', items = [];
    var all = LOFT.skills.slice();
    if (type === 'focus') {
      var fu = E.focusUnits();
      pool = all.filter(function (s) { return fu.indexOf(s.unit) >= 0; });
      title = 'Today’s Quest'; subtitle = fu.map(function (u) { return E.UNITS[u].name; }).join(' + ');
    } else if (type === 'review') {
      var ru = E.reviewUnits();
      pool = all.filter(function (s) { return ru.indexOf(s.unit) >= 0; });
      title = 'Review Round'; subtitle = 'Keep earlier units sharp';
    } else if (type === 'detective') {
      pool = all.filter(function (s) { return typeof s.detective === 'function'; });
      title = 'Mistake Detective'; subtitle = 'Find the slip in someone else’s work';
    } else if (type === 'preview') {
      pool = all.filter(function (s) { return s.unit === 10; });
      title = 'Algebra 1 Preview'; subtitle = 'A head start on next year';
    } else if (type === 'skill') {
      var sk = LOFT.skillById[opts.skillId]; pool = sk ? [sk] : [];
      title = sk ? sk.name : 'Practice'; subtitle = sk ? E.UNITS[sk.unit].name : '';
    } else if (type === 'unit') {
      pool = all.filter(function (s) { return s.unit === opts.unit; });
      title = E.UNITS[opts.unit].name; subtitle = 'Unit ' + opts.unit;
    } else if (type === 'drill') {
      var maxU = Math.max.apply(null, E.focusUnits());
      pool = all.filter(function (s) { return s.tags.indexOf(opts.tag) >= 0 && (s.unit <= maxU || skillState(s.id).n > 0); });
      if (!pool.length) pool = all.filter(function (s) { return s.tags.indexOf(opts.tag) >= 0; });
      len = 4; title = (LOFT.lessons && LOFT.lessons[opts.tag] ? LOFT.lessons[opts.tag].title : 'Drill') + ' drill'; subtitle = 'Four problems where this slip likes to hide';
    } else {
      pool = all.filter(function (s) { return skillState(s.id).n > 0 || s.unit <= Math.max.apply(null, E.focusUnits()); });
      title = 'Mixed Challenge'; subtitle = 'A bit of everything';
    }
    if (!pool.length) pool = all.filter(function (s) { return s.unit !== 10; });
    if (!pool.length) return null;

    var reviewPool = type === 'focus' ? all.filter(function (s) { var ss = skillState(s.id); return E.reviewUnits().indexOf(s.unit) >= 0 && ss.n > 0 && ss.due && Date.now() > ss.due; }) : [];
    var lastId = null;
    for (var i = 0; i < len; i++) {
      var useReview = reviewPool.length && (i + 1) % 3 === 0;
      var src = useReview ? reviewPool : pool;
      var cf = E.classFocus(), focusSkills = cf && cf.skills && cf.skills.length ? cf.skills : null;
      var s = src.length === 1 ? src[0] : weightedPick(src, function (x) { return needWeight(x) * (x.id === lastId ? 0.15 : 1) * (focusSkills && type === 'focus' && !useReview ? (focusSkills.indexOf(x.id) >= 0 ? 3 : 0.4) : 1); });
      var ss = skillState(s.id);
      var d = ss.d;
      if (i === 0 && type !== 'skill') d = Math.max(1, d - 1);           // warm-up start
      if (type === 'detective') d = Math.min(3, Math.max(1, d));
      var mode = type === 'detective' ? 'detective' : (typeof s.detective === 'function' && ss.p > 0.5 && rng.next() < 0.15 && type !== 'preview' ? 'detective' : 'gen');
      items.push({ skillId: s.id, d: d, mode: mode, review: !!useReview });
      lastId = s.id;
    }
    return { type: type, tag: opts.tag || null, title: title, subtitle: subtitle, items: items, startedAt: Date.now(), results: [] };
  };

  // Generates the problem for a quest item, avoiding repeats within the quest.
  E.makeProblem = function (quest, idx) {
    var it = quest.items[idx], s = LOFT.skillById[it.skillId], seen = quest.seen = quest.seen || {};
    var p = null;
    for (var tries = 0; tries < 12; tries++) {
      var seed = (Date.now() + tries * 7919 + idx * 104729) >>> 0;
      try { p = (it.mode === 'detective' && s.detective ? s.detective : s.gen)(it.d, U.makeRng(seed)); }
      catch (e) { p = null; }
      if (p && !seen[p.prompt]) break;
    }
    if (!p) return null;
    seen[p.prompt] = 1;
    p.skillId = s.id; p.d = it.d; p.mode = it.mode; p.review = it.review;
    if (p.answer.type === 'choice' && p.answer.shuffle !== false) {
      var order = U.shuffle(U.makeRng(Date.now() >>> 0), p.answer.options.map(function (_, i) { return i; }));
      var opts = order.map(function (i) { return p.answer.options[i]; });
      var remap = {}; order.forEach(function (orig, pos) { remap[orig] = pos; });
      p.answer = Object.assign({}, p.answer, { options: opts, correct: remap[p.answer.correct] });
      p.traps = (p.traps || []).map(function (t) { return Object.assign({}, t, { match: remap[t.match] }); });
    }
    return p;
  };

  // similar worked example for the "show me one like it" help mode
  E.workedExample = function (p) {
    var s = LOFT.skillById[p.skillId]; if (!s) return null;
    for (var t = 0; t < 10; t++) {
      var q = s.gen(p.d, U.makeRng((Date.now() + t * 31337) >>> 0));
      if (q && q.prompt !== p.prompt) return q;
    }
    return null;
  };

  /* ---------- recording attempts ---------- */
  function hourBucket() { var h = new Date().getHours(); return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; }
  function pushErr(tag) {
    var e = E.state.errors[tag] = E.state.errors[tag] || { n: 0, recent: [], caught: 0, spotted: 0, spottedMiss: 0 };
    e.n++; e.recent.push(Date.now()); if (e.recent.length > 60) e.recent.shift();
  }
  E.carelessTags = function () { return Object.keys(E.ERROR_TAGS).filter(function (t) { return E.ERROR_TAGS[t].careless; }); };

  // r: { problem, correct, attempts, hintsUsed, helpMode, secs, trapTag, checked, selfCaught, position, questLen }
  // returns { coins, breakdown:[{label, amt}], masteryBefore, masteryAfter, levelUp }
  E.recordAttempt = function (r) {
    var p = r.problem, ss = skillState(p.skillId), st = E.state;
    var isChoice = p.answer.type === 'choice', before = ss.p;
    var firstTry = r.correct && r.attempts === 1;
    ss.n++; ss.last = Date.now();
    if (r.correct) { ss.ok++; ss.streak = Math.max(1, ss.streak + 1); } else { ss.streak = Math.min(-1, ss.streak - 1); }
    if (p.mode !== 'detective') updateMastery(ss, r.correct && r.attempts <= 2, p.d, r.hintsUsed, isChoice);
    else {
      var e = st.errors[r.plantedTag || 'misread'] = st.errors[r.plantedTag || 'misread'] || { n: 0, recent: [], caught: 0, spotted: 0, spottedMiss: 0 };
      if (r.correct) e.spotted++; else e.spottedMiss++;
      if (r.correct) ss.p = Math.min(0.98, ss.p + 0.02);
    }
    // difficulty ladder
    if (p.mode !== 'detective') {
      if (firstTry && r.hintsUsed === 0 && ss.streak >= 3 && ss.p > 0.65 && ss.d < 3) { ss.d++; ss.streak = 0; }
      else if (!r.correct && ss.streak <= -2 && ss.d > 1) { ss.d--; ss.streak = 0; }
    }
    ss.due = Date.now() + intervalFor(ss.p) * DAY;
    ss.hist.push({ t: Date.now(), ok: r.correct ? 1 : 0, d: p.d, h: r.hintsUsed, s: Math.round(r.secs || 0), tag: r.trapTag || null, sc: r.selfCaught ? 1 : 0, m: p.mode === 'detective' ? 'd' : 'g' });
    if (ss.hist.length > 30) ss.hist.shift();
    // work log (her own written steps) for the grown-up view
    if (r.work && String(r.work).trim()) {
      st.worklog = st.worklog || [];
      st.worklog.push({ t: Date.now(), skill: p.skillId, prompt: String(p.prompt).replace(/<[^>]*>/g, '').replace(/\\\(|\\\)/g, '').slice(0, 160), work: String(r.work).slice(0, 600), ok: r.correct ? 1 : 0, tag: r.trapTag || null, answer: U.answerText(p.answer) });
      if (st.worklog.length > 40) st.worklog.shift();
    }

    // error bookkeeping
    if (r.trapTag && p.mode !== 'detective') pushErr(r.trapTag);
    if (r.selfCaught) { var tag = r.selfCaughtTag || r.trapTag || 'arithmetic'; var ce = st.errors[tag] = st.errors[tag] || { n: 0, recent: [], caught: 0, spotted: 0, spottedMiss: 0 }; ce.caught++; }
    // careless rate: wrong-then-right-fast, or a careless-tag trap
    var recent = st.adapt.recentCare = st.adapt.recentCare || [];
    var careless = (r.trapTag && E.ERROR_TAGS[r.trapTag] && E.ERROR_TAGS[r.trapTag].careless) || (r.correct && r.attempts === 2 && r.hintsUsed === 0 && (r.secs || 0) < 45) || r.selfCaught;
    recent.push(careless ? 1 : 0); if (recent.length > 20) recent.shift();
    st.adapt.careless = recent.reduce(function (a, b) { return a + b; }, 0) / recent.length;
    // help-mode bandit
    if (r.helpMode && st.prefs.help[r.helpMode]) { st.prefs.help[r.helpMode].n++; if (r.correct) st.prefs.help[r.helpMode].ok++; }
    // format stats
    var f = st.prefs.format[isChoice ? 'choice' : 'typed']; f.n++; if (firstTry) f.ok++;
    // time of day
    var hb = st.prefs.hours[hourBucket()] = st.prefs.hours[hourBucket()] || { n: 0, ok: 0 }; hb.n++; if (firstTry) hb.ok++;
    // position stats for pacing
    if (r.questLen) {
      var half = r.position < r.questLen / 2 ? 'a' : 'b';
      var ps = st.adapt.posStats; var cur = ps[ps.length - 1];
      if (!cur || cur.q !== r.questId) { cur = { q: r.questId, a: [0, 0], b: [0, 0] }; ps.push(cur); if (ps.length > 10) ps.shift(); }
      cur[half][0]++; if (firstTry) cur[half][1]++;
    }

    // coins
    var breakdown = [], coins = 0;
    if (r.correct) {
      var base = 10 * p.d + (p.mode === 'detective' ? 5 : 0);
      if (r.attempts === 1 && r.hintsUsed === 0) { base = Math.round(base * 1.5); breakdown.push({ label: 'First try, no hints', amt: base }); }
      else if (r.attempts === 1) { base = Math.round(base * 0.8); breakdown.push({ label: 'Solved with a hint', amt: base }); }
      else { base = Math.round(base * 0.5); breakdown.push({ label: 'Got there on try ' + r.attempts, amt: base }); }
      coins += base;
      if (r.checked) { coins += 3; breakdown.push({ label: 'Ran your check', amt: 3 }); }
      if (r.selfCaught) { coins += 8; breakdown.push({ label: 'Caught your own slip', amt: 8 }); }
      if (p.review) { coins += 4; breakdown.push({ label: 'Review bonus', amt: 4 }); }
    } else {
      coins += 2; breakdown.push({ label: 'Effort', amt: 2 });
    }
    var lvBefore = E.level();
    st.economy.coins += coins; st.economy.xp += coins;
    E.touchDay();
    E.save();
    return { coins: coins, breakdown: breakdown, masteryBefore: before, masteryAfter: ss.p, levelUp: E.level() > lvBefore, difficultyUp: ss.d > (p.d) };
  };

  // called when a quest finishes; returns {coins, breakdown, box:{...}|null, streak, firstToday}
  E.finishQuest = function (quest, summary) {
    var st = E.state, coins = 0, breakdown = [];
    var bonus = 15 + 2 * quest.items.length; coins += bonus; breakdown.push({ label: 'Quest complete', amt: bonus });
    if (summary.correct === quest.items.length) { coins += 20; breakdown.push({ label: 'Perfect quest!', amt: 20 }); }
    E.touchDay();
    var firstToday = st.daily.quests === 0;
    st.daily.quests++;
    if (firstToday) { coins += 25; breakdown.push({ label: 'First quest today', amt: 25 }); }
    if (st.economy.streak >= 3) { var sb = Math.min(30, 5 * st.economy.streak); coins += sb; breakdown.push({ label: st.economy.streak + '-day streak', amt: sb }); }
    st.adapt.questsPlayed++;
    var box = null;
    if (st.adapt.questsPlayed % 3 === 0 || rng.next() < 0.18) {
      var amt = 10 + Math.floor(rng.next() * 51);
      box = { coins: amt }; coins += amt; st.economy.boxes++;
    }
    st.economy.coins += coins; st.economy.xp += coins;
    st.sessions.push({ t: quest.startedAt, end: Date.now(), n: quest.items.length, ok: summary.correct, coins: coins + summary.coins, type: quest.type, hints: summary.hints || 0 });
    if (st.sessions.length > 200) st.sessions.shift();
    E.adaptPacing();
    E.save();
    return { coins: coins, breakdown: breakdown, box: box, streak: st.economy.streak, firstToday: firstToday };
  };

  E.adaptPacing = function () {
    var ps = E.state.adapt.posStats; if (ps.length < 4) return;
    var a = [0, 0], b = [0, 0];
    ps.slice(-6).forEach(function (q) { a[0] += q.a[0]; a[1] += q.a[1]; b[0] += q.b[0]; b[1] += q.b[1]; });
    if (a[0] < 8 || b[0] < 8) return;
    var accA = a[1] / a[0], accB = b[1] / b[0], len = E.questLen();
    if (accB < accA - 0.2 && len > 4) E.state.prefs.questLen = len - 1;
    else if (accA >= 0.75 && accB >= 0.75 && len < 10 && E.state.adapt.continued >= 3) { E.state.prefs.questLen = len + 1; E.state.adapt.continued = 0; }
  };

  E.touchDay = function () {
    var st = E.state, today = new Date().toDateString();
    if (st.daily.date !== today) {
      // streak logic with forgiving freezes
      if (st.economy.lastPlayDate) {
        var gap = Math.round((new Date(today) - new Date(st.economy.lastPlayDate)) / DAY);
        if (gap === 1) st.economy.streak++;
        else if (gap === 2 && st.economy.freezes > 0) { st.economy.freezes--; st.economy.streak++; }
        else if (gap > 1) st.economy.streak = 1;
      } else st.economy.streak = 1;
      if (st.economy.streak > 0 && st.economy.streak % 5 === 0 && st.economy.lastPlayDate !== today) st.economy.freezes = Math.min(3, st.economy.freezes + 1);
      st.economy.bestStreak = Math.max(st.economy.bestStreak, st.economy.streak);
      st.economy.lastPlayDate = today;
      st.daily = { date: today, quests: 0, bonus: false };
    }
  };

  /* ---------- derived insights ---------- */
  E.level = function () { return Math.floor(Math.sqrt((E.state.economy.xp || 0) / 60)) + 1; };
  E.xpForLevel = function (lv) { return 60 * (lv - 1) * (lv - 1); };
  E.tierUnlocked = function (tier) { var lv = E.level(); return tier <= 1 || (tier === 2 && lv >= 3) || (tier === 3 && lv >= 7) || (tier === 4 && lv >= 12); };
  E.tierLevel = function (tier) { return { 1: 1, 2: 3, 3: 7, 4: 12 }[tier] || 1; };

  E.slowModeOn = function () {
    var m = E.state.prefs.slowMode;
    if (m === 'on') return true; if (m === 'off') return false;
    return E.state.adapt.careless >= 0.25;
  };
  E.recommendHelp = function () {
    var h = E.state.prefs.help, best = 'nudge', bestV = -1;
    ['nudge', 'worked', 'walk'].forEach(function (k) { var v = (h[k].ok + 1) / (h[k].n + 2); if (v > bestV + 1e-9) { bestV = v; best = k; } });
    return best;
  };
  // top error tags in the last 14 days
  E.topErrors = function (days, limit) {
    var since = Date.now() - (days || 14) * DAY, out = [];
    Object.keys(E.state.errors).forEach(function (tag) {
      var e = E.state.errors[tag]; var n = e.recent.filter(function (t) { return t >= since; }).length;
      if (n) out.push({ tag: tag, n: n, caught: e.caught, spotted: e.spotted, spottedMiss: e.spottedMiss, name: E.ERROR_TAGS[tag].name });
    });
    out.sort(function (a, b) { return b.n - a.n; });
    return out.slice(0, limit || 3);
  };
  // which mini-lesson to recommend right now (a slip type seen 2+ times in the last 7 days), or null
  E.recommendLesson = function () {
    var top = E.topErrors(7, 3).filter(function (t) { return t.n >= 2 && LOFT.lessons && LOFT.lessons[t.tag]; })[0];
    return top ? top.tag : null;
  };
  E.errorTrend = function (tag) {
    var e = E.state.errors[tag]; if (!e) return null;
    var now = Date.now(), recent = e.recent.filter(function (t) { return t > now - 7 * DAY; }).length;
    var prior = e.recent.filter(function (t) { return t <= now - 7 * DAY && t > now - 14 * DAY; }).length;
    return { recent: recent, prior: prior };
  };
  E.todayStats = function () {
    var today = new Date().toDateString(), n = 0, ok = 0, mins = 0;
    E.state.sessions.forEach(function (s) { if (new Date(s.t).toDateString() === today) { n += s.n; ok += s.ok; mins += (s.end - s.t) / 60000; } });
    return { problems: n, correct: ok, minutes: Math.round(mins) };
  };
  E.needsBreak = function () {
    var st = E.state, today = new Date().toDateString(), recent = st.sessions.filter(function (s) { return new Date(s.t).toDateString() === today && Date.now() - s.end < 25 * 60000; });
    return recent.length >= 2 && Date.now() - st.adapt.lastBreakAt > 30 * 60000;
  };
  // "what the Loft has learned" sentences for the grown-up view
  E.insights = function () {
    var st = E.state, out = [];
    var h = st.prefs.help, hk = ['nudge', 'worked', 'walk'].filter(function (k) { return h[k].n >= 3; });
    if (hk.length) {
      var best = E.recommendHelp(); var names = { nudge: 'a quick nudge', worked: 'a worked example of a similar problem', walk: 'a step-by-step walkthrough' };
      out.push('When stuck, you succeed most often after ' + names[best] + ' (' + Math.round(100 * h[best].ok / Math.max(1, h[best].n)) + '% of the time).');
    }
    var f = st.prefs.format;
    if (f.choice.n >= 8 && f.typed.n >= 8) {
      var ac = f.choice.ok / f.choice.n, at = f.typed.ok / f.typed.n;
      out.push('First-try accuracy: ' + Math.round(100 * at) + '% on typed answers vs ' + Math.round(100 * ac) + '% on multiple choice' + (at < ac - 0.15 ? ' — typed answers are where slips show up; the self-check habit is aimed right at that.' : '.'));
    }
    var hrs = Object.keys(st.prefs.hours).filter(function (k) { return st.prefs.hours[k].n >= 10; });
    if (hrs.length >= 2) {
      hrs.sort(function (a, b) { return st.prefs.hours[b].ok / st.prefs.hours[b].n - st.prefs.hours[a].ok / st.prefs.hours[a].n; });
      out.push('You’re sharpest in the ' + hrs[0] + ' (' + Math.round(100 * st.prefs.hours[hrs[0]].ok / st.prefs.hours[hrs[0]].n) + '% first-try) and least sharp in the ' + hrs[hrs.length - 1] + '.');
    }
    if (st.adapt.posStats.length >= 4) out.push('Quest length has settled at ' + E.questLen() + ' problems; the engine shortens it when accuracy drops in the second half and lengthens it when you keep choosing “one more”.');
    if (st.adapt.recentCare && st.adapt.recentCare.length >= 10) out.push('Careless-slip rate over the last 20 problems: ' + Math.round(100 * st.adapt.careless) + '%' + (E.slowModeOn() ? ' — Check-First mode is on, so the check button pulses before you submit.' : '.'));
    var te = E.topErrors(14, 2);
    te.forEach(function (t) { var tr = E.errorTrend(t.tag); out.push(E.ERROR_TAGS[t.tag].name + ': ' + t.n + ' slips in 14 days' + (tr && tr.prior ? ' (' + tr.recent + ' this week vs ' + tr.prior + ' last week)' : '') + (t.spotted ? '; you spotted ' + t.spotted + ' of these in Detective mode' : '') + '.'); });
    return out;
  };
})(typeof window !== 'undefined' ? window : this);
