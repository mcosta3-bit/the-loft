/* The Loft — screens and interaction. */
(function (root) {
  var LOFT = root.LOFT = root.LOFT || {};
  var E = LOFT.engine, U = LOFT.util, R = LOFT.rewards;
  var UI = LOFT.ui = {};
  var app, toastEl;
  var Q = null; // active quest runtime

  /* ---------- helpers ---------- */
  function h(s) { return U.esc(s == null ? '' : String(s)).replace(/"/g, '&quot;'); }
  function el(sel, ctx) { return (ctx || document).querySelector(sel); }
  function els(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function renderMath(node) {
    if (root.renderMathInElement) {
      try { root.renderMathInElement(node, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false }); } catch (e) { /* ignore */ }
    }
  }
  function toast(msg, kind) {
    toastEl.innerHTML = '<div class="toast ' + (kind || '') + '">' + msg + '</div>';
    var t = toastEl.firstChild; renderMath(t);
    requestAnimationFrame(function () { t.classList.add('in'); });
    setTimeout(function () { t.classList.remove('in'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300); }, 2600);
  }
  function coinFly(n, from) {
    if (E.state.prefs.reduceMotion) return;
    var target = el('#coins'); if (!target) return;
    var tr = target.getBoundingClientRect(), fr = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    for (var i = 0; i < Math.min(8, Math.max(3, Math.round(n / 6))); i++) {
      (function (i) {
        var c = document.createElement('div'); c.className = 'coin-fly'; c.textContent = '●';
        c.style.left = (fr.left + fr.width / 2 + (Math.random() - 0.5) * 60) + 'px'; c.style.top = (fr.top + fr.height / 2 + (Math.random() - 0.5) * 30) + 'px';
        document.body.appendChild(c);
        setTimeout(function () { c.style.transform = 'translate(' + (tr.left + 10 - parseFloat(c.style.left)) + 'px,' + (tr.top + 10 - parseFloat(c.style.top)) + 'px) scale(0.5)'; c.style.opacity = '0'; }, 30 + i * 60);
        setTimeout(function () { c.remove(); }, 900 + i * 60);
      })(i);
    }
  }
  /* sound: tiny synth */
  var actx = null;
  function beep(kind) {
    if (!E.state.prefs.sound) return;
    try {
      actx = actx || new (root.AudioContext || root.webkitAudioContext)();
      var now = actx.currentTime;
      var notes = kind === 'good' ? [523.25, 659.25, 783.99] : kind === 'coin' ? [1046.5, 1318.5] : kind === 'level' ? [523.25, 659.25, 783.99, 1046.5] : [330, 290];
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + i * 0.09); g.gain.exponentialRampToValueAtTime(0.12, now + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.25);
        o.connect(g); g.connect(actx.destination); o.start(now + i * 0.09); o.stop(now + i * 0.09 + 0.3);
      });
    } catch (e) { /* no audio */ }
  }

  function topbar() {
    var st = E.state, lv = E.level(), xp = st.economy.xp, lo = E.xpForLevel(lv), hi = E.xpForLevel(lv + 1);
    var pct = Math.round(100 * (xp - lo) / Math.max(1, hi - lo));
    return '<header class="top">' +
      '<button class="brand" data-go="home" aria-label="Home"><span class="logo">⌂</span> The Loft</button>' +
      '<div class="stats">' +
      '<div class="stat" title="Day streak">🔥 <b>' + st.economy.streak + '</b>' + (st.economy.freezes ? ' <span class="freeze" title="streak freezes">❄' + st.economy.freezes + '</span>' : '') + '</div>' +
      '<div class="stat level" title="Level"><span class="lv">Lv ' + lv + '</span><span class="xpbar"><i style="width:' + pct + '%"></i></span></div>' +
      '<div class="stat coins" id="coins" title="Coins"><span class="coin">●</span> <b id="coinval">' + U.commas(st.economy.coins) + '</b></div>' +
      '<button class="gear" data-go="grownup" aria-label="Stats and settings" title="Stats & settings">⚙</button>' +
      '</div></header>';
  }
  function refreshCoins() { var c = el('#coinval'); if (c) c.textContent = U.commas(E.state.economy.coins); }

  /* ---------- screens ---------- */
  UI.show = function (name, params) {
    window.scrollTo(0, 0);
    var html = UI.screens[name](params || {});
    app.innerHTML = html;
    app.setAttribute('data-screen', name);
    UI.applyLook();
    renderMath(app);
    if (UI.after[name]) UI.after[name](params || {});
  };
  UI.screens = {}; UI.after = {};
  // page tint follows the room's paint; appearance follows the setting (night by default)
  UI.applyLook = function () {
    var t = R.theme(E.state.economy.theme), rs = document.documentElement.style;
    rs.setProperty('--theme-wall', t.wall); rs.setProperty('--theme-wall2', t.wallAccent); rs.setProperty('--theme-floor', t.floor);
    document.documentElement.setAttribute('data-theme', E.state.prefs.appearance === 'day' ? 'light' : 'dark');
  };

  /* onboarding */
  UI.screens.onboard = function () {
    return '<div class="onboard"><div class="card big">' +
      '<h1>Welcome to <span class="accent">The Loft</span></h1>' +
      '<p>This is your space. Every math problem you solve earns coins. Spend them on furniture, plants, LED lights, pets, and an aquarium you can fill with fish.</p>' +
      '<p>The Loft pays attention to how you learn and adjusts to you: the kinds of hints that help, the slips you tend to make, how long a round should be. Mistakes here are information, not a grade.</p>' +
      '<label class="field">What should we call you?<input id="name" maxlength="20" placeholder="your name" autocomplete="off"></label>' +
      '<button class="btn primary big" id="start">Open my loft →</button>' +
      '</div></div>';
  };
  UI.after.onboard = function () {
    el('#start').onclick = function () {
      var n = el('#name').value.trim(); E.state.profile.name = n || 'you'; E.state.profile.onboarded = true;
      E.state.economy.coins = 120; E.state.economy.xp = 0; E.touchDay(); E.save(); UI.show('home');
      setTimeout(function () { toast('Here are <b>120 starter coins</b>. The shop is open.', 'good'); }, 400);
    };
    el('#name').focus();
  };

  /* home */
  UI.screens.home = function () {
    var st = E.state, fu = E.focusUnits(), ru = E.reviewUnits(), today = E.todayStats();
    var due = LOFT.skills.filter(function (s) { var ss = E.skillState(s.id); return ru.indexOf(s.unit) >= 0 && ss.n > 0 && ss.due && Date.now() > ss.due; }).length;
    var top = E.topErrors(14, 1)[0];
    var hasDetective = LOFT.skills.some(function (s) { return typeof s.detective === 'function'; });
    var greet = (function () { var hr = new Date().getHours(); return hr < 12 ? 'Morning' : hr < 17 ? 'Hey' : 'Evening'; })();
    var s = topbar() + '<main class="home">';
    if (E.needsBreak()) s += '<div class="banner">You’ve done two rounds in a row. A brain break is a real strategy, and your loft will still be here. <button class="btn small" id="brk">Took a break</button></div>';
    s += '<section class="hero"><div class="roomwrap" id="roomwrap">' + R.renderRoom({}) + '<button class="btn ghost over" data-go="decorate">Decorate</button></div>';
    s += '<div class="hello"><h1>' + greet + ', ' + h(st.profile.name) + '.</h1>';
    s += '<p class="muted">' + (today.problems ? 'Today: ' + today.correct + '/' + today.problems + ' solved · ' + today.minutes + ' min' : 'Nothing solved yet today. One quest is about 8 minutes.') + '</p>';
    s += '<button class="btn primary big" data-quest="focus">Today’s Quest <span class="sub">' + fu.map(function (u) { return E.UNITS[u].name; }).join(' · ') + '</span></button>';
    s += '</div></section>';
    var cf = E.classFocus();
    s += '<section class="classweek"><span class="ico">🏫</span><div><b>In class this week: ' + fu.map(function (u) { return E.UNITS[u].name; }).join(' · ') + '</b><span class="muted">' + (cf ? (cf.skills.length ? cf.skills.length + ' specific skill' + (cf.skills.length === 1 ? '' : 's') + ' picked · ' : '') + 'set ' + Math.round((Date.now() - cf.setAt) / 86400000) + ' days ago' : 'Following the FCPS calendar. Tell me if your class is somewhere else.') + '</span></div>' + (E.classFocusStale() ? '<button class="btn small" id="keepfocus">Still on this</button>' : '') + '<button class="btn small ghost" data-go="classweek">Change</button></section>';
    var rec = E.recommendLesson();
    if (rec) s += '<section class="recommend"><span class="ico">✎</span><div><b>Recommended: ' + h(LOFT.lessons[rec].title) + '</b><span class="muted">' + E.ERROR_TAGS[rec].name + ' showed up ' + E.topErrors(7, 12).filter(function (t) { return t.tag === rec; })[0].n + ' times this week. Two-minute lesson, then a 4-problem drill.</span></div><button class="btn primary" data-lesson="' + rec + '">Start</button></section>';
    s += '<section class="quests">';
    s += '<button class="qcard" data-quest="review"' + (ru.length ? '' : ' disabled') + '><span class="ico">↻</span><b>Review Round</b><span>' + (due ? due + ' skills due for a refresh' : (ru.length ? 'Keep earlier units sharp' : 'Nothing to review yet')) + '</span></button>';
    s += '<button class="qcard" data-quest="detective"' + (hasDetective ? '' : ' disabled') + '><span class="ico">🔍</span><b>Mistake Detective</b><span>' + (top ? 'Hunt for ' + E.ERROR_TAGS[top.tag].name.toLowerCase() + ' in worked solutions' : 'Spot the slip in someone else’s work') + '</span></button>';
    s += '<button class="qcard" data-quest="preview"><span class="ico">⚡</span><b>Algebra 1 Preview</b><span>Exponents, slope, systems, f(x)</span></button>';
    s += '<button class="qcard" data-go="skills"><span class="ico">☰</span><b>Pick a Skill</b><span>Choose exactly what to practice</span></button>';
    s += '<button class="qcard shop" data-go="shop"><span class="ico">●</span><b>Shop</b><span>' + U.commas(st.economy.coins) + ' coins to spend</span></button>';
    s += '<button class="qcard" data-quest="mixed"><span class="ico">✦</span><b>Mixed Challenge</b><span>A bit of everything you’ve seen</span></button>';
    s += '</section>';
    s += '</main>';
    return s;
  };
  UI.after.home = function () {
    var b = el('#brk'); if (b) b.onclick = function () { E.state.adapt.lastBreakAt = Date.now(); E.save(); UI.show('home'); };
    var k = el('#keepfocus'); if (k) k.onclick = function () { var cf = E.classFocus(); E.setClassFocus(cf.units, cf.skills); toast('Got it, same topics.'); UI.show('home'); };
  };

  /* what are you doing in class this week? */
  UI.screens.classweek = function () {
    var cf = E.classFocus(), units = cf ? cf.units : [], skills = cf ? cf.skills : [];
    var s = topbar() + '<main class="classweek-screen"><h1>What are you doing in class?</h1><p class="muted">Tap a unit, or specific skills inside it, and Today’s Quest will lean on those. Pick “Follow the calendar” to let the Loft guess from the FCPS schedule.</p>';
    s += '<button class="btn' + (cf ? '' : ' primary') + '" id="cw-auto">Follow the calendar (now: ' + E.focusUnits().map(function (u) { return E.UNITS[u].name; }).join(' · ') + ')</button>';
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (u) {
      var sk = E.unitSkills(u); if (!sk.length) return;
      var on = units.indexOf(u) >= 0;
      s += '<section class="cw-unit' + (on ? ' on' : '') + '"><label class="cw-head"><input type="checkbox" class="cw-u" value="' + u + '"' + (on ? ' checked' : '') + '> <b>Unit ' + (u === 10 ? 'A1' : u) + ' · ' + E.UNITS[u].name + '</b></label><div class="cw-skills">' + sk.map(function (k) { return '<label class="cw-skill' + (skills.indexOf(k.id) >= 0 ? ' on' : '') + '"><input type="checkbox" class="cw-s" value="' + h(k.id) + '" data-unit="' + u + '"' + (skills.indexOf(k.id) >= 0 ? ' checked' : '') + '><span><b>' + h(k.name) + '</b><small class="muted">' + h(k.blurb) + '</small></span></label>'; }).join('') + '</div></section>';
    });
    s += '<div class="fbactions sticky"><button class="btn primary big" id="cw-save">Save</button><button class="btn ghost" data-go="home">Cancel</button></div></main>';
    return s;
  };
  UI.after.classweek = function () {
    el('#cw-auto').onclick = function () { E.setClassFocus([], []); toast('Following the calendar.'); UI.show('home'); };
    els('.cw-s').forEach(function (c) { c.onchange = function () { c.closest('.cw-skill').classList.toggle('on', c.checked); if (c.checked) { var u = el('.cw-u[value="' + c.getAttribute('data-unit') + '"]'); u.checked = true; u.closest('.cw-unit').classList.add('on'); } }; });
    els('.cw-u').forEach(function (c) { c.onchange = function () { c.closest('.cw-unit').classList.toggle('on', c.checked); if (!c.checked) els('.cw-s[data-unit="' + c.value + '"]').forEach(function (x) { x.checked = false; x.closest('.cw-skill').classList.remove('on'); }); }; });
    el('#cw-save').onclick = function () {
      var units = els('.cw-u').filter(function (c) { return c.checked; }).map(function (c) { return parseInt(c.value, 10); });
      var skills = els('.cw-s').filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      E.setClassFocus(units, skills); toast(units.length ? 'Today’s Quest will lean on that.' : 'Following the calendar.', 'good'); UI.show('home');
    };
  };

  /* skills picker */
  UI.screens.skills = function () {
    var fu = E.focusUnits(), ru = E.reviewUnits(), up = E.upcomingUnits();
    var s = topbar() + '<main class="skills"><h1>Pick a skill</h1><p class="muted">Bars show how solid each skill looks right now. Everything is fair game.</p>';
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (u) {
      var sk = E.unitSkills(u); if (!sk.length) return;
      var tag = fu.indexOf(u) >= 0 ? 'now' : ru.indexOf(u) >= 0 ? 'review' : u === 10 ? 'preview' : 'coming up';
      s += '<section class="unit"><h2>Unit ' + (u === 10 ? 'A1' : u) + ' · ' + E.UNITS[u].name + ' <span class="tag ' + tag.replace(' ', '') + '">' + tag + '</span> <button class="btn small ghost" data-unit="' + u + '">Practice unit</button></h2><div class="skillgrid">';
      sk.forEach(function (k) {
        var ss = E.skillState(k.id), pct = Math.round(100 * ss.p);
        s += '<button class="skill" data-skill="' + h(k.id) + '"><b>' + h(k.name) + '</b><span class="blurb">' + h(k.blurb) + '</span><span class="bar"><i style="width:' + pct + '%"></i></span><span class="meta">' + (ss.n ? pct + '% · level ' + ss.d : 'new') + '</span></button>';
      });
      s += '</div></section>';
    });
    return s + '</main>';
  };

  /* quest */
  UI.startQuest = function (type, opts) {
    var quest = E.buildQuest(type, opts);
    if (!quest) { toast('Nothing to practice there yet.'); return; }
    quest.id = Date.now();
    Q = { quest: quest, idx: 0, correct: 0, coins: 0, hintsTotal: 0, wrongRun: 0 };
    UI.nextProblem();
  };
  UI.nextProblem = function () {
    var quest = Q.quest;
    if (Q.idx >= quest.items.length) return UI.endQuest();
    var p = E.makeProblem(quest, Q.idx);
    if (!p) { Q.idx++; return UI.nextProblem(); }
    Q.p = p; Q.attempts = 0; Q.hintsUsed = 0; Q.helpMode = null; Q.checked = false; Q.preCheck = null; Q.started = Date.now(); Q.stepsShown = 0; Q.done = false;
    UI.show('quest');
  };
  function inputArea(p) {
    var a = p.answer;
    if (a.type === 'choice') {
      return '<div class="choices">' + a.options.map(function (o, i) { return '<button class="choice" data-choice="' + i + '">' + o + '</button>'; }).join('') + '</div>';
    }
    var ph = a.type === 'point' ? '(x, y)' : a.type === 'inequality' ? 'like  x > 5' : a.type === 'expression' ? 'like  3x - 5' : 'your answer';
    var keys = a.type === 'inequality' ? ['<', '>', '≤', '≥', '−'] : a.type === 'expression' ? ['−', '^', '(', ')', '/'] : a.type === 'point' ? ['(', ',', ')', '−'] : ['−', '/', '.', '√'];
    return '<div class="answer"><div class="inputrow">' + (a.label ? '<span class="lbl">' + U.tex(a.label) + '</span>' : '') +
      '<input id="ans" class="ans" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + h(ph) + '">' + (a.unit ? '<span class="unitlbl">' + h(a.unit) + '</span>' : '') + '</div>' +
      '<div class="keys">' + keys.map(function (k) { return '<button class="key" data-key="' + h(k) + '">' + h(k) + '</button>'; }).join('') + '</div></div>';
  }
  UI.screens.quest = function () {
    var quest = Q.quest, p = Q.p, sk = LOFT.skillById[p.skillId], n = quest.items.length;
    var dots = ''; for (var i = 0; i < n; i++) dots += '<i class="' + (i < Q.idx ? (quest.results[i] && quest.results[i].ok ? 'ok' : 'miss') : i === Q.idx ? 'cur' : '') + '"></i>';
    var slow = E.slowModeOn();
    var s = topbar() + '<main class="quest">';
    s += '<div class="qhead"><button class="link" id="quit">← Loft</button><div class="dots">' + dots + '</div><span class="qtitle">' + h(quest.title) + '</span></div>';
    s += '<article class="card problem">';
    s += '<div class="chips"><span class="chip">' + h(sk.name) + '</span>' + (p.review ? '<span class="chip review">review</span>' : '') + (p.mode === 'detective' ? '<span class="chip det">detective</span>' : '') + '<span class="chip lvl">' + '●'.repeat(p.d) + '○'.repeat(3 - p.d) + '</span></div>';
    s += '<div class="prompt">' + p.prompt + '</div>';
    if (p.figure) s += '<div class="figure">' + p.figure + '</div>';
    s += inputArea(p);
    s += '<details class="workpad" id="workpad"' + (E.state.prefs.workOpen ? ' open' : '') + '><summary>Show your work <span class="muted small">(optional — I can check each line)</span></summary>' +
      '<textarea id="work" rows="4" placeholder="One step per line, like:&#10;3x - 7 = 11&#10;3x = 18&#10;x = 6" spellcheck="false"></textarea>' +
      '<div class="fbactions"><button class="btn small" id="checkwork">Check my steps</button></div><div id="workout"></div></details>';
    s += '<div class="checkbox" id="checkbox" hidden><div class="checkline"><b>Run your check:</b> ' + p.check + '</div><button class="btn small" id="checked">I checked ✓</button></div>';
    s += '<div class="helpbox" id="helpbox" hidden></div>';
    s += '<div class="actions">' +
      '<button class="btn ghost" id="check" title="Type your answer, then run the self-check before you submit">' + (slow ? '✓ Check my answer' : 'Check my answer') + '</button>' +
      '<button class="btn ghost" id="help">Help</button>' +
      '<button class="btn primary" id="submit">Submit</button></div>';
    s += '<div class="feedback" id="feedback" hidden></div>';
    s += '</article></main>';
    return s;
  };
  UI.after.quest = function () {
    var p = Q.p;
    el('#quit').onclick = function () { if (Q.idx === 0 && Q.attempts === 0) return UI.show('home'); UI.endQuest(true); };
    var input = el('#ans');
    if (input) {
      input.focus();
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      els('.key').forEach(function (k) { k.onclick = function () { var t = k.getAttribute('data-key'); var v = t === '−' ? '-' : t; var st = input.selectionStart || input.value.length; input.value = input.value.slice(0, st) + v + input.value.slice(st); input.focus(); input.setSelectionRange(st + v.length, st + v.length); }; });
    }
    els('.choice').forEach(function (c) { c.onclick = function () { if (Q.done) return; els('.choice').forEach(function (x) { x.classList.remove('sel'); }); c.classList.add('sel'); Q.choice = c.getAttribute('data-choice'); if (E.state.prefs.autoSubmitChoice === true) submit(); else el('#submit').classList.add('pulse'); }; });
    el('#check').onclick = function () {
      if (!currentInput().trim()) { toast('Type or pick an answer first, then check it.'); var i0 = el('#ans'); if (i0) i0.focus(); return; }
      var box = el('#checkbox'); box.hidden = false; renderMath(box);
      if (Q.preCheck == null) Q.preCheck = currentInput();
      el('#checked').onclick = function () { Q.checked = true; el('#checked').textContent = 'Checked ✓'; el('#checked').disabled = true; if (input) input.focus(); };
    };
    el('#help').onclick = showHelpMenu;
    el('#submit').onclick = submit;
    if (E.slowModeOn()) { el('#check').classList.add('pulse'); }
    var wp = el('#workpad'); wp.addEventListener('toggle', function () { E.state.prefs.workOpen = wp.open; E.save(); });
    el('#checkwork').onclick = function () { showWorkCheck(false); };
  };
  function workText() { var w = el('#work'); return w ? w.value : ''; }
  // renders line-by-line feedback on her written steps; afterMiss=true means the answer was already judged wrong
  function showWorkCheck(afterMiss) {
    var out = el('#workout'), txt = workText(); if (!out) return;
    if (!txt.trim()) { out.innerHTML = '<p class="muted small">Write your steps above first, one per line.</p>'; return; }
    var wc = LOFT.checkWork(Q.p, txt); Q.workChecked = true; Q.checked = true;
    var html = '<ol class="worklines">' + wc.lines.map(function (l, i) { return '<li class="' + (l.ok === true ? 'ok' : l.ok === false ? 'bad' : 'na') + '"><code>' + h(l.text) + '</code><span>' + (l.ok === true ? '✓' : l.ok === false ? '✗ ' + h(l.why || '') : '– couldn’t check') + '</span></li>'; }).join('') + '</ol>';
    if (wc.firstBad >= 0) html += '<p class="worknote"><b>Line ' + (wc.firstBad + 1) + '</b> is where things change' + (wc.firstBad > 0 ? '; lines 1–' + wc.firstBad + ' hold up' : '') + '. Compare it with the line above, term by term: every sign, every coefficient, every term distributed.</p>';
    else if (wc.checkedCount && afterMiss) html += '<p class="worknote">Every line you wrote holds up, so the slip is either in the final step you didn’t write down, or in what the question asked for. Re-read the last sentence of the problem.</p>';
    else if (wc.checkedCount) html += '<p class="worknote">Everything you wrote holds up. If you haven’t submitted yet, go for it.</p>';
    else html += '<p class="worknote muted">I couldn’t read those lines as math. Try one equation or expression per line, like <code>3x - 7 = 11</code>.</p>';
    out.innerHTML = html; renderMath(out);
    var wp = el('#workpad'); if (wp) wp.open = true;
  }
  function currentInput() { var i = el('#ans'); return i ? i.value : (Q.choice != null ? String(Q.choice) : ''); }
  function showHelpMenu() {
    if (Q.done) return;
    var box = el('#helpbox'); box.hidden = false;
    var rec = E.recommendHelp();
    var modes = [
      { k: 'nudge', t: 'Give me a nudge', d: Q.hintsUsed ? 'Next hint' : 'A hint about the strategy' },
      { k: 'worked', t: 'Show me one like it', d: 'A similar problem, worked out' },
      { k: 'walk', t: 'Walk me through it', d: 'Step by step, one line at a time' }
    ];
    if (Q.p.mode === 'detective') modes = modes.filter(function (m) { return m.k !== 'worked'; });
    box.innerHTML = '<div class="helpmenu">' + modes.map(function (m) { return '<button class="hm' + (m.k === rec ? ' rec' : '') + '" data-help="' + m.k + '"><b>' + m.t + '</b><span>' + m.d + (m.k === rec ? ' · usually works for you' : '') + '</span></button>'; }).join('') + '</div><div id="helpout"></div>';
    els('[data-help]', box).forEach(function (b) { b.onclick = function () { useHelp(b.getAttribute('data-help')); }; });
  }
  function useHelp(mode) {
    var p = Q.p, out = el('#helpout'); if (!out) return;
    if (!Q.helpMode) Q.helpMode = mode;
    if (mode === 'nudge') {
      if (Q.hintsUsed < p.hints.length) { Q.hintsUsed++; Q.hintsTotal = (Q.hintsTotal || 0) + 1; }
      out.innerHTML = '<div class="hint"><b>Hint ' + Q.hintsUsed + '</b>' + p.hints.slice(0, Q.hintsUsed).map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>';
    } else if (mode === 'worked') {
      var w = E.workedExample(p); Q.hintsUsed = Math.max(Q.hintsUsed, 2);
      out.innerHTML = w ? '<div class="hint worked"><b>One like it</b><div class="wprompt">' + w.prompt + '</div>' + (w.figure ? '<div class="figure small">' + w.figure + '</div>' : '') + '<ol>' + w.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="muted">Now yours: same moves, your numbers.</p></div>' : '<div class="hint">No sibling problem available. Try a nudge.</div>';
    } else if (mode === 'walk') {
      var shown = Math.min(p.steps.length - 1, (Q.stepsShown || 0) + 1); Q.stepsShown = shown; Q.hintsUsed = 3;
      out.innerHTML = '<div class="hint walk"><b>Step by step</b><ol>' + p.steps.slice(0, shown).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' + (shown < p.steps.length - 1 ? '<button class="btn small" id="morestep">Next step</button>' : '<p class="muted">Last step is yours: what’s the answer?</p>') + '</div>';
      var ms = el('#morestep'); if (ms) ms.onclick = function () { useHelp('walk'); };
    }
    renderMath(out);
    var i = el('#ans'); if (i) i.focus();
  }
  function trapFor(p, val) {
    for (var i = 0; i < (p.traps || []).length; i++) { try { if (U.matchesTrap(p.answer, p.traps[i], val)) return p.traps[i]; } catch (e) { /* ignore */ } }
    return null;
  }
  function submit() {
    if (Q.done) return;
    var p = Q.p, val = currentInput(), fb = el('#feedback');
    var res = U.checkAnswer(p.answer, val);
    if (res.nudge === 'empty') { toast('Type or pick an answer first.'); return; }
    if (res.nudge === 'format') { fb.hidden = false; fb.className = 'feedback note'; fb.innerHTML = '<p>I couldn’t read that as ' + ({ numeric: 'a number', expression: 'an expression', point: 'a point like (3, -2)', inequality: 'an inequality like x > 5', text: 'an answer' }[p.answer.type] || 'an answer') + '. Check the format and try again.</p>'; return; }
    if (res.nudge === 'simplify') { fb.hidden = false; fb.className = 'feedback note'; fb.innerHTML = '<p>That’s <b>equal</b> to the answer. Can you simplify it all the way? ' + (p.answer.type === 'numeric' ? '(Reduce the fraction to lowest terms.)' : '(Combine like terms or finish the arithmetic.)') + '</p>'; renderMath(fb); return; }
    Q.attempts++;
    var secs = (Date.now() - Q.started) / 1000;
    if (res.correct) {
      Q.done = true; beep('good');
      var selfCaught = false, scTag = null;
      if (Q.preCheck != null && Q.preCheck !== '' && Q.preCheck !== val && !U.checkAnswer(p.answer, Q.preCheck).correct && Q.attempts === 1) {
        var t0 = trapFor(p, Q.preCheck);                 // a recognisable slip she then fixed herself
        if (t0) { selfCaught = true; scTag = t0.tag; }
        Q.hintsUsed = Math.max(Q.hintsUsed, 1);          // changing the answer after reading the check counts as light help
      }
      var r = E.recordAttempt({ problem: p, correct: true, attempts: Q.attempts, hintsUsed: Q.hintsUsed, helpMode: Q.helpMode, secs: secs, trapTag: Q.firstTrap || null, checked: Q.checked, selfCaught: selfCaught, selfCaughtTag: scTag, position: Q.idx, questLen: Q.quest.items.length, questId: Q.quest.id, plantedTag: plantedTag(p), work: workText() });
      Q.correct++; Q.coins += r.coins; Q.wrongRun = 0;
      Q.quest.results[Q.idx] = { ok: true, coins: r.coins, tag: Q.firstTrap || null, sc: selfCaught };
      refreshCoins(); coinFly(r.coins, el('#submit')); setTimeout(function () { beep('coin'); }, 250);
      var msg = selfCaught ? 'You caught your own slip. That is the whole skill.' : Q.attempts === 1 && Q.hintsUsed === 0 ? U.pick(U.makeRng(Date.now()), ['Clean.', 'Yes.', 'Nailed it.', 'That’s the one.', 'Exactly.']) : Q.attempts > 1 ? 'There it is.' : 'Got it, with a hand.';
      fb.hidden = false; fb.className = 'feedback good';
      fb.innerHTML = '<div class="fbhead"><b>' + msg + '</b> ' + U.answerDisplay(p.answer) + '</div>' +
        '<div class="coinsline">' + r.breakdown.map(function (b) { return '<span class="cb">+' + b.amt + ' <small>' + h(b.label) + '</small></span>'; }).join('') + '</div>' +
        (r.levelUp ? '<div class="levelup">Level up! New things unlocked in the shop.</div>' : '') +
        (r.difficultyUp ? '<div class="muted">This skill just leveled up. Next one will be a notch harder.</div>' : '') +
        (Q.attempts > 1 || Q.hintsUsed > 0 ? '<details><summary>See the full solution</summary><ol>' + p.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></details>' : '') +
        '<button class="btn primary" id="next">Next →</button>';
      if (r.levelUp) beep('level');
    } else {
      beep('bad');
      var trap = trapFor(p, val);
      if (Q.attempts === 1) Q.firstTrap = trap ? trap.tag : null;
      Q.wrongRun++;
      fb.hidden = false; fb.className = 'feedback miss';
      var hasWork = workText().trim().length > 0;
      if (Q.attempts === 1) {
        fb.innerHTML = '<div class="fbhead"><b>Not yet.</b> ' + (trap ? trap.note : (hasWork ? 'Something slipped. I’ve marked your steps below.' : 'Something slipped. Re-read the question, then look at your first step.')) + '</div>' +
          '<div class="fbactions"><button class="btn primary" id="retry">Try again</button>' + (hasWork ? '' : '<button class="btn ghost" id="writework">Write out my steps</button>') + '<button class="btn ghost" id="hinthere">Give me a hint</button><button class="btn ghost" id="showme">Show me how</button></div>';
        if (hasWork) showWorkCheck(true);
      } else {
        Q.done = true;
        E.recordAttempt({ problem: p, correct: false, attempts: Q.attempts, hintsUsed: Q.hintsUsed, helpMode: Q.helpMode, secs: secs, trapTag: Q.firstTrap || (trap ? trap.tag : null), checked: Q.checked, position: Q.idx, questLen: Q.quest.items.length, questId: Q.quest.id, plantedTag: plantedTag(p), work: workText() });
        if (hasWork) showWorkCheck(true);
        Q.quest.results[Q.idx] = { ok: false, coins: 2, tag: Q.firstTrap || null };
        Q.coins += 2; refreshCoins();
        fb.innerHTML = '<div class="fbhead"><b>Let’s look at it together.</b> ' + (trap ? trap.note : '') + '</div>' +
          '<div class="solution"><div class="anshead">Answer: ' + U.answerDisplay(p.answer) + '</div><ol>' + p.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>' +
          '<div class="fbactions"><button class="btn primary" id="next">Next →</button><button class="btn ghost" id="similar">Try one like it</button></div>';
        if (Q.wrongRun >= 3) {
          // ease off: drop difficulty for the rest of the quest
          Q.quest.items.forEach(function (it, i) { if (i > Q.idx) it.d = Math.max(1, it.d - 1); });
          fb.innerHTML += '<p class="muted">Three in a row is a signal, not a verdict. The next ones ease off a notch so you can rebuild momentum.</p>';
          Q.wrongRun = 0;
        }
      }
    }
    renderMath(fb);
    fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    var nx = el('#next'); if (nx) { nx.onclick = function () { Q.idx++; UI.nextProblem(); }; nx.focus(); }
    var rt = el('#retry'); if (rt) rt.onclick = function () { fb.hidden = true; var i = el('#ans'); if (i) { i.select(); i.focus(); } els('.choice').forEach(function (c) { c.classList.remove('sel'); }); Q.choice = null; };
    var hh = el('#hinthere'); if (hh) hh.onclick = function () { fb.hidden = true; showHelpMenu(); useHelp('nudge'); };
    var ww = el('#writework'); if (ww) ww.onclick = function () { fb.hidden = true; var wp = el('#workpad'); wp.open = true; el('#work').focus(); };
    var sm = el('#showme'); if (sm) sm.onclick = function () { fb.hidden = true; showHelpMenu(); useHelp('walk'); };
    var sim = el('#similar'); if (sim) sim.onclick = function () { Q.quest.items.splice(Q.idx + 1, 0, { skillId: p.skillId, d: p.d, mode: 'gen' }); Q.idx++; UI.nextProblem(); };
  }
  function plantedTag(p) { if (p.mode !== 'detective') return null; var t = (p.traps || []).filter(function (x) { return x.tag !== 'misread'; })[0]; return t ? t.tag : 'misread'; }

  UI.endQuest = function (quit) {
    var quest = Q.quest;
    var n = quest.results.filter(Boolean).length;
    if (!n) { Q = null; return UI.show('home'); }
    if (quit) { quest.items = quest.items.slice(0, n); }
    var fin = E.finishQuest(quest, { correct: Q.correct, coins: Q.coins, hints: Q.hintsTotal || 0 });
    Q.fin = fin; UI.show('questEnd');
  };
  UI.screens.questEnd = function () {
    var quest = Q.quest, fin = Q.fin, n = quest.items.length;
    var sc = quest.results.filter(function (r) { return r && r.sc; }).length;
    var tags = {}; quest.results.forEach(function (r) { if (r && r.tag) tags[r.tag] = (tags[r.tag] || 0) + 1; });
    var tagKeys = Object.keys(tags).sort(function (a, b) { return tags[b] - tags[a]; });
    var s = topbar() + '<main class="qend"><div class="card big">';
    s += '<h1>' + (Q.correct === n ? 'Perfect round.' : Q.correct >= n * 0.7 ? 'Solid round.' : 'Round done. That counted.') + '</h1>';
    s += '<div class="bigstats"><div><b>' + Q.correct + '/' + n + '</b><span>solved</span></div><div><b>+' + (Q.coins + fin.coins) + '</b><span>coins</span></div><div><b>' + fin.streak + '</b><span>day streak</span></div></div>';
    s += '<div class="coinsline">' + fin.breakdown.map(function (b) { return '<span class="cb">+' + b.amt + ' <small>' + h(b.label) + '</small></span>'; }).join('') + '</div>';
    if (fin.box) s += '<button class="box" id="box">🎁 Mystery box — tap to open</button>';
    s += '<ul class="insights">';
    if (sc) s += '<li>You caught <b>' + sc + '</b> of your own slips before submitting. That habit is worth more than any single answer.</li>';
    tagKeys.slice(0, 2).forEach(function (t) { s += '<li>' + E.ERROR_TAGS[t].name + ': ' + tags[t] + ' time' + (tags[t] > 1 ? 's' : '') + ' this round — ' + E.ERROR_TAGS[t].kid + '. ' + (LOFT.lessons[t] ? '<button class="link" data-lesson="' + t + '">2-minute fix: ' + h(LOFT.lessons[t].title) + ' →</button>' : '') + '</li>'; });
    if (!sc && !tagKeys.length && Q.correct === n) s += '<li>No slips at all. The next round nudges difficulty up where you’re ready.</li>';
    s += '</ul>';
    s += '<div class="fbactions"><button class="btn primary" id="again">One more round</button><button class="btn ghost" data-go="shop">Spend coins</button><button class="btn ghost" data-go="home">Back to the Loft</button></div>';
    s += '</div></main>';
    return s;
  };
  UI.after.questEnd = function () {
    var type = Q.quest.type, opts = Q.quest.type === 'skill' ? { skillId: Q.quest.items[0].skillId } : Q.quest.type === 'unit' ? { unit: LOFT.skillById[Q.quest.items[0].skillId].unit } : Q.quest.type === 'drill' ? { tag: Q.quest.tag } : {};
    el('#again').onclick = function () { E.state.adapt.continued++; E.save(); UI.startQuest(type, opts); };
    var box = el('#box'); if (box) box.onclick = function () { box.classList.add('open'); box.innerHTML = '🎉 +' + Q.fin.box.coins + ' coins'; beep('coin'); coinFly(Q.fin.box.coins, box); box.onclick = null; };
    setTimeout(function () { beep('level'); }, 100);
  };

  /* mini-lesson */
  UI.screens.lesson = function (params) {
    var L = LOFT.lessons[params.tag]; if (!L) return UI.screens.home();
    var tr = E.errorTrend(params.tag), e = E.state.errors[params.tag];
    var s = topbar() + '<main class="lesson"><div class="card big">';
    s += '<span class="chip">2-minute fix</span><h1>' + h(L.title) + '</h1>';
    if (e) s += '<p class="muted">You’ve hit this ' + e.n + ' time' + (e.n === 1 ? '' : 's') + ' overall' + (tr ? ', ' + tr.recent + ' this week' : '') + (e.caught ? ', and caught it yourself ' + e.caught + ' time' + (e.caught === 1 ? '' : 's') : '') + '. Knowing the pattern is most of the fix.</p>';
    s += '<h2>The rule</h2><p>' + L.rule + '</p>';
    s += '<h2>Watch it work</h2>' + L.example;
    s += '<h2>The trap</h2><p>' + L.trap + '</p>';
    s += '<h2>Your check</h2><p class="checkline">' + L.check + '</p>';
    s += '<div class="fbactions"><button class="btn primary big" data-drill="' + params.tag + '">Start the 4-problem drill</button><button class="btn ghost" data-go="home">Later</button></div>';
    s += '</div></main>';
    return s;
  };

  /* shop */
  var shopTab = 'furniture';
  UI.screens.shop = function () {
    var tabs = [['furniture', 'Furniture'], ['decor', 'Decor'], ['plant', 'Plants'], ['tech', 'Tech'], ['pet', 'Pets'], ['aquarium', 'Aquarium'], ['paint', 'Paint']];
    var s = topbar() + '<main class="shop"><div class="shophead"><h1>Shop</h1><button class="btn ghost" data-go="decorate">Decorate →</button></div>';
    s += '<nav class="tabs">' + tabs.map(function (t) { return '<button class="tab' + (t[0] === shopTab ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</nav>';
    s += '<div class="grid">';
    if (shopTab === 'paint') {
      R.themes().forEach(function (t) {
        var owned = R.ownsTheme(t.id), cur = E.state.economy.theme === t.id, locked = !E.tierUnlocked(t.tier || 1);
        s += '<div class="item' + (locked ? ' locked' : '') + '"><div class="swatch" style="background:linear-gradient(' + t.wallAccent + ',' + t.wall + ' 65%,' + t.floor + ' 65%)"></div><b>' + h(t.name) + '</b><span class="desc">' + h(t.desc || '') + '</span>' +
          (cur ? '<span class="owned">In use</span>' : owned ? '<button class="btn small" data-theme="' + t.id + '">Use</button>' : locked ? '<span class="lock">Level ' + E.tierLevel(t.tier || 1) + '</span>' : '<button class="btn small primary" data-theme="' + t.id + '">● ' + t.price + '</button>') + '</div>';
      });
    } else {
      var list = R.items().filter(function (i) { return shopTab === 'aquarium' ? (i.cat === 'tank' || i.cat === 'fish') : i.cat === shopTab; });
      list.sort(function (a, b) { return a.tier - b.tier || a.price - b.price; });
      var hasTank = R.items().some(function (i) { return i.cat === 'tank' && R.owned(i.id) > 0; });
      list.forEach(function (i) {
        var locked = !E.tierUnlocked(i.tier), own = R.owned(i.id), needTank = i.cat === 'fish' && !hasTank;
        s += '<div class="item' + (locked ? ' locked' : '') + '"><div class="thumb">' + R.thumb(i, 84) + '</div><b>' + h(i.name) + '</b><span class="desc">' + h(i.desc) + '</span>' +
          (own ? '<span class="owned">Owned' + (own > 1 ? ' ×' + own : '') + '</span>' : '') +
          (locked ? '<span class="lock">Level ' + E.tierLevel(i.tier) + '</span>' : needTank ? '<span class="lock">Needs a tank</span>' : '<button class="btn small ' + (R.coins() >= i.price ? 'primary' : '') + '" data-buy="' + i.id + '">● ' + i.price + '</button>') + '</div>';
      });
    }
    s += '</div></main>';
    return s;
  };
  UI.after.shop = function () {
    els('[data-tab]').forEach(function (t) { t.onclick = function () { shopTab = t.getAttribute('data-tab'); UI.show('shop'); }; });
    els('[data-buy]').forEach(function (b) {
      b.onclick = function () {
        var r = R.buy(b.getAttribute('data-buy'));
        if (!r.ok) { toast(r.why, 'miss'); beep('bad'); return; }
        beep('coin'); toast(r.placed ? 'Bought and placed in your loft.' : 'Bought. Place it from Decorate.', 'good'); UI.show('shop');
      };
    });
    els('[data-theme]').forEach(function (b) {
      b.onclick = function () { var r = R.buyTheme(b.getAttribute('data-theme')); if (!r.ok) { toast(r.why, 'miss'); return; } beep('coin'); UI.show('shop'); };
    });
  };

  /* decorate */
  var sel = null;
  UI.screens.decorate = function () {
    var inv = R.inventoryList(), fish = R.fishOwned(), tank = R.tankPlaced();
    var kind = sel ? R.item(sel).slot : null;
    var s = topbar() + '<main class="decorate"><div class="shophead"><h1>Decorate</h1><button class="btn ghost" data-go="shop">Shop →</button></div>';
    s += '<p class="muted">' + (sel ? 'Tap a glowing spot to place <b>' + h(R.item(sel).name) + '</b>.' : 'Tap an item below, then a spot in the room. Tap a placed item to put it away.') + '</p>';
    s += '<div class="roomwrap edit" id="roomwrap">' + R.renderRoom({ editable: true, selectedKind: kind }) + '</div>';
    s += '<div class="inv"><h2>Your stuff</h2><div class="invgrid">' + (inv.length ? inv.map(function (x) { return '<button class="invitem' + (sel === x.item.id ? ' sel' : '') + (x.available ? '' : ' dim') + '" data-inv="' + x.item.id + '">' + R.thumb(x.item, 56) + '<span>' + h(x.item.name) + (x.owned > 1 ? ' ×' + x.available + '/' + x.owned : '') + '</span></button>'; }).join('') : '<p class="muted">Nothing yet. Solve a few problems and visit the shop.</p>') + '</div>';
    if (fish.length) s += '<p class="muted">' + fish.length + ' fish ' + (tank ? 'swimming in your ' + h(tank.item.name) : '— place a tank to see them swim') + '.</p>';
    s += '<h2>Paint</h2><div class="themes">' + R.themes().filter(function (t) { return R.ownsTheme(t.id); }).map(function (t) { return '<button class="sw' + (E.state.economy.theme === t.id ? ' on' : '') + '" data-settheme="' + t.id + '" title="' + h(t.name) + '" style="background:linear-gradient(' + t.wallAccent + ',' + t.wall + ' 65%,' + t.floor + ' 65%)"></button>'; }).join('') + '<button class="sw more" data-go="shop" title="More paint">+</button></div>';
    s += '</div></main>';
    return s;
  };
  UI.after.decorate = function () {
    els('[data-inv]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-inv'); sel = sel === id ? null : (R.available(id) > 0 ? id : sel); if (R.available(id) <= 0 && sel !== id) toast('All of those are already placed. Tap one in the room to put it away.'); UI.show('decorate'); }; });
    els('.slot').forEach(function (r) {
      r.onclick = function () {
        var id = r.getAttribute('data-slot');
        if (sel) { if (R.place(sel, id)) { beep('coin'); sel = null; UI.show('decorate'); } else toast('That doesn’t go there. Try a glowing spot.'); }
        else if (R.at(id)) { R.unplace(id); UI.show('decorate'); }
      };
    });
    els('[data-settheme]').forEach(function (b) { b.onclick = function () { R.setTheme(b.getAttribute('data-settheme')); UI.show('decorate'); }; });
  };

  /* grown-up view */
  UI.screens.grownup = function () {
    var st = E.state, week = Date.now() - 7 * 86400000;
    var ws = st.sessions.filter(function (s) { return s.t > week; });
    var mins = Math.round(ws.reduce(function (a, s) { return a + (s.end - s.t) / 60000; }, 0)), probs = ws.reduce(function (a, s) { return a + s.n; }, 0), oks = ws.reduce(function (a, s) { return a + s.ok; }, 0);
    var days = {}; ws.forEach(function (s) { days[new Date(s.t).toDateString()] = 1; });
    var s = topbar() + '<main class="grownup"><h1>Stats & settings</h1><p class="muted">Where you are, where the slips hide, and what the Loft has learned about how you learn. Content follows the FCPS Pre-Algebra unit order (Virginia 2023 Grade 8 standards) plus an Algebra 1 preview.</p>';
    s += '<section class="tiles"><div class="tile"><b>' + mins + '</b><span>minutes this week</span></div><div class="tile"><b>' + probs + '</b><span>problems</span></div><div class="tile"><b>' + (probs ? Math.round(100 * oks / probs) : 0) + '%</b><span>solved (≤2 tries)</span></div><div class="tile"><b>' + Object.keys(days).length + '</b><span>days active</span></div><div class="tile"><b>' + Math.round(100 * (st.adapt.careless || 0)) + '%</b><span>careless-slip rate</span></div></section>';
    s += '<section><h2>What the Loft has learned</h2>';
    var ins = E.insights();
    s += ins.length ? '<ul class="insights">' + ins.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '<p class="muted">Not enough data yet. After a few rounds this fills in: which kind of help works for you, your best time of day, your ideal round length, and how the careless-slip rate is trending.</p>';
    s += '</section>';
    s += '<section><h2>Slip tracker <span class="muted small">(last 14 days)</span></h2>';
    var te = E.topErrors(14, 12);
    s += te.length ? '<table class="tbl"><tr><th>Type</th><th>Slips</th><th>This week vs last</th><th>Caught yourself</th><th>Spotted in Detective</th></tr>' + te.map(function (t) { var tr = E.errorTrend(t.tag); return '<tr><td>' + t.name + '</td><td>' + t.n + '</td><td>' + (tr ? tr.recent + ' vs ' + tr.prior : '') + '</td><td>' + t.caught + '</td><td>' + t.spotted + (t.spottedMiss ? ' / missed ' + t.spottedMiss : '') + '</td></tr>'; }).join('') + '</table>' : '<p class="muted">No slips recorded yet.</p>';
    s += '</section>';
    var wl = (st.worklog || []).slice().reverse().slice(0, 10);
    s += '<section><h2>Recent written work <span class="muted small">(from the show-your-work pad)</span></h2>';
    s += wl.length ? wl.map(function (w) {
      var sk = LOFT.skillById[w.skill]; var fake = { answer: { type: 'numeric', value: U.parseNumber(w.answer) } };
      return '<div class="workentry ' + (w.ok ? 'ok' : 'miss') + '"><div class="wmeta"><b>' + (sk ? h(sk.name) : h(w.skill)) + '</b> · ' + new Date(w.t).toLocaleDateString() + ' · ' + (w.ok ? 'solved' : 'missed') + (w.tag ? ' · ' + E.ERROR_TAGS[w.tag].name.toLowerCase() : '') + '</div><div class="wprompt small">' + h(w.prompt) + '</div><pre>' + h(w.work) + '</pre><div class="small muted">Answer: ' + h(w.answer) + '</div></div>';
    }).join('') : '<p class="muted">No written work yet. The show-your-work pad is optional; when a slip is hard to explain, write the steps there and the Loft will point to the exact line.</p>';
    s += '</section>';
    s += '<section><h2>Mastery by unit</h2>';
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (u) {
      var sk = E.unitSkills(u); if (!sk.length) return;
      s += '<details class="unitrow"><summary><span>Unit ' + (u === 10 ? 'A1' : u) + ' · ' + E.UNITS[u].name + '</span><span class="bar wide"><i style="width:' + Math.round(100 * E.unitMastery(u)) + '%"></i></span></summary><div class="skillrows">';
      sk.forEach(function (k) { var ss = E.skillState(k.id); s += '<div class="skillrow"><span>' + h(k.name) + ' <small class="muted">' + h(k.sol) + '</small></span><span class="bar"><i style="width:' + Math.round(100 * ss.p) + '%"></i></span><small>' + (ss.n ? ss.ok + '/' + ss.n + ' · lvl ' + ss.d : 'not yet seen') + '</small></div>'; });
      s += '</div></details>';
    });
    s += '</section>';
    // settings
    var fu = st.prefs.focusUnits;
    s += '<section class="settings"><h2>Settings</h2>';
    s += '<div class="setrow"><label>Focus units <small class="muted">(what “Today’s Quest” draws from; auto follows the FCPS calendar: now ' + E.focusUnits().map(function (u) { return 'Unit ' + u; }).join(', ') + ')</small></label><div class="unitchecks"><label><input type="checkbox" id="fu-auto"' + (fu ? '' : ' checked') + '> Auto</label>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (u) { return E.unitSkills(u).length; }).map(function (u) { return '<label><input type="checkbox" class="fu" value="' + u + '"' + (fu && fu.indexOf(u) >= 0 ? ' checked' : '') + (fu ? '' : ' disabled') + '> ' + (u === 10 ? 'A1' : u) + '</label>'; }).join('') + '</div></div>';
    s += '<div class="setrow"><label>Round length</label><select id="qlen"><option value="auto">Auto (currently ' + E.questLen() + ')</option>' + [4, 5, 6, 7, 8, 10].map(function (n) { return '<option value="' + n + '"' + (st.prefs.questLenFixed === n ? ' selected' : '') + '>' + n + ' problems</option>'; }).join('') + '</select></div>';
    s += '<div class="setrow"><label>Check-First mode <small class="muted">(prompts a self-check before submitting; auto turns on when the careless rate passes 25%)</small></label><select id="slow"><option value="auto"' + (st.prefs.slowMode === 'auto' ? ' selected' : '') + '>Auto (' + (E.slowModeOn() ? 'on' : 'off') + ' right now)</option><option value="on"' + (st.prefs.slowMode === 'on' ? ' selected' : '') + '>Always on</option><option value="off"' + (st.prefs.slowMode === 'off' ? ' selected' : '') + '>Off</option></select></div>';
    s += '<div class="setrow"><label>Appearance</label><select id="look"><option value="night"' + (st.prefs.appearance !== 'day' ? ' selected' : '') + '>Night (default)</option><option value="day"' + (st.prefs.appearance === 'day' ? ' selected' : '') + '>Day</option></select></div>';
    s += '<div class="setrow"><label>Sound</label><select id="snd"><option value="1"' + (st.prefs.sound ? ' selected' : '') + '>On</option><option value="0"' + (!st.prefs.sound ? ' selected' : '') + '>Off</option></select></div>';
    s += '<div class="setrow"><label>Reduce motion</label><select id="rm"><option value="0"' + (!st.prefs.reduceMotion ? ' selected' : '') + '>Normal</option><option value="1"' + (st.prefs.reduceMotion ? ' selected' : '') + '>Reduced</option></select></div>';
    s += '<div class="setrow"><label>Name</label><input id="pname" value="' + h(st.profile.name) + '" maxlength="20"></div>';
    s += '<div class="setrow"><label>Back up progress <small class="muted">(copy this code to another device, then paste it there)</small></label><textarea id="export" readonly rows="3">' + E.exportState() + '</textarea><div class="fbactions"><button class="btn small" id="copy">Copy code</button><button class="btn small ghost" id="import">Paste a code…</button><button class="btn small danger" id="reset">Reset everything</button></div></div>';
    s += '</section>';
    s += '<section class="about"><h2>How the Loft adapts</h2><ul class="insights"><li><b>Mastery</b> per skill is estimated with a knowledge-tracing model; difficulty (3 levels) steps up after three clean first-try answers and down after two misses.</li><li><b>Spaced review</b>: each skill comes due again after 1, 3, 7 or 14 days depending on mastery; Today’s Quest mixes one due review into every three problems.</li><li><b>Slip detection</b>: every problem carries the typical wrong answers for specific careless errors (sign flips, partial distribution, unflipped inequalities…). Her wrong answers are matched against them so the feedback names the slip, not just “incorrect”.</li><li><b>Check-First</b> gating and <b>Detective</b> rounds train the habit of auditing work; catching her own slip earns more than a plain correct answer.</li><li><b>Help style</b>: three kinds of help (nudge, worked example, walkthrough) compete; the one that most often leads to a correct answer is highlighted first.</li><li><b>Pacing</b>: round length shrinks if second-half accuracy drops, grows if she keeps choosing “one more round”. Three misses in a row eases difficulty for the rest of the round.</li><li><b>Rewards</b>: coins scale with difficulty and independence; variable mystery boxes, daily first-quest bonus, forgiving streaks with earned freezes.</li></ul></section>';
    s += '</main>';
    return s;
  };
  UI.after.grownup = function () {
    var st = E.state;
    var auto = el('#fu-auto');
    function applyFocus() {
      if (auto.checked) { st.prefs.focusUnits = null; els('.fu').forEach(function (c) { c.disabled = true; }); }
      else { els('.fu').forEach(function (c) { c.disabled = false; }); var v = els('.fu').filter(function (c) { return c.checked; }).map(function (c) { return parseInt(c.value, 10); }); st.prefs.focusUnits = v.length ? v : null; if (!v.length) auto.checked = true; }
      E.save();
    }
    auto.onchange = applyFocus; els('.fu').forEach(function (c) { c.onchange = applyFocus; });
    el('#qlen').onchange = function (e) { var v = e.target.value; if (v === 'auto') { delete st.prefs.questLenFixed; } else { st.prefs.questLenFixed = parseInt(v, 10); st.prefs.questLen = parseInt(v, 10); } E.save(); };
    el('#slow').onchange = function (e) { st.prefs.slowMode = e.target.value; E.save(); };
    el('#snd').onchange = function (e) { st.prefs.sound = e.target.value === '1'; E.save(); };
    el('#look').onchange = function (e) { st.prefs.appearance = e.target.value; E.save(); UI.applyLook(); };
    el('#rm').onchange = function (e) { st.prefs.reduceMotion = e.target.value === '1'; document.body.classList.toggle('reduce', st.prefs.reduceMotion); E.save(); };
    el('#pname').onchange = function (e) { st.profile.name = e.target.value.trim() || st.profile.name; E.save(); };
    el('#copy').onclick = function () { var t = el('#export'); t.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ } if (navigator.clipboard) navigator.clipboard.writeText(t.value).catch(function () { }); toast('Copied.'); };
    el('#import').onclick = function () { var code = prompt('Paste the backup code:'); if (!code) return; try { E.importState(code); toast('Progress restored.', 'good'); UI.show('grownup'); } catch (e) { toast('That code didn’t work.', 'miss'); } };
    el('#reset').onclick = function () { if (confirm('Reset ALL progress, coins and the room? This cannot be undone.')) { E.reset(); UI.show('onboard'); } };
  };

  /* debug hook used by the browser test pass (harmless in production) */
  UI.debug = { quest: function () { return Q; }, state: function () { return E.state; } };

  /* ---------- boot ---------- */
  UI.init = function () {
    app = el('#app'); toastEl = el('#toasts');
    E.load();
    if (E.state.prefs.questLenFixed) E.state.prefs.questLen = E.state.prefs.questLenFixed;
    document.body.classList.toggle('reduce', !!E.state.prefs.reduceMotion);
    // global delegation for navigation
    app.addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]'); if (go) { if (go.getAttribute('data-go') === 'decorate') sel = null; UI.show(go.getAttribute('data-go')); return; }
      var q = e.target.closest('[data-quest]'); if (q && !q.disabled) { UI.startQuest(q.getAttribute('data-quest')); return; }
      var sk = e.target.closest('[data-skill]'); if (sk) { UI.startQuest('skill', { skillId: sk.getAttribute('data-skill') }); return; }
      var un = e.target.closest('[data-unit]'); if (un) { UI.startQuest('unit', { unit: parseInt(un.getAttribute('data-unit'), 10) }); return; }
      var ls = e.target.closest('[data-lesson]'); if (ls) { UI.show('lesson', { tag: ls.getAttribute('data-lesson') }); return; }
      var dr = e.target.closest('[data-drill]'); if (dr) { UI.startQuest('drill', { tag: dr.getAttribute('data-drill') }); return; }
    });
    if (!E.state.profile.onboarded) UI.show('onboard'); else { E.touchDay(); E.save(); UI.show('home'); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', UI.init); else UI.init();
})(window);
