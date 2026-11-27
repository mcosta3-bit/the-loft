// Headless smoke test of engine + rewards + lessons with whatever skill modules exist.
// usage (from loft/): osascript -l JavaScript test/smoke.js
ObjC.import('Foundation');
function readFile(p) { var s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null); if (s.isNil()) throw new Error('cannot read ' + p); return ObjC.unwrap(s); }
function exists(p) { return $.NSFileManager.defaultManager.fileExistsAtPath(p); }
function run(argv) {
  var here = $.NSFileManager.defaultManager.currentDirectoryPath.js;
  var g = this; g.window = g;
  var store = {};
  g.localStorage = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } };
  g.btoa = function (s) { return $.NSString.alloc.initWithUTF8String(s).dataUsingEncoding($.NSUTF8StringEncoding).base64EncodedStringWithOptions(0).js; };
  g.atob = function (s) { var d = $.NSData.alloc.initWithBase64EncodedStringOptions(s, 1); return ObjC.unwrap($.NSString.alloc.initWithDataEncoding(d, $.NSUTF8StringEncoding)); };
  var files = ['js/core/util.js', 'js/items/catalog.js', 'js/skills/numbers.js', 'js/skills/linear.js', 'js/skills/equations.js', 'js/skills/geometry.js', 'js/skills/alg1.js', 'js/core/lessons.js', 'js/core/engine.js', 'js/core/rewards.js'];
  var loaded = [];
  files.forEach(function (f) { var p = here + '/' + f; if (!exists(p)) { console.log('skip (missing) ' + f); return; } (0, eval)(readFile(p)); loaded.push(f); });
  var LOFT = g.LOFT, E = LOFT.engine, R = LOFT.rewards, U = LOFT.util, fails = 0;
  function ok(c, m) { if (!c) { fails++; console.log('FAIL ' + m); } else console.log('ok   ' + m); }
  E.load(); E.state.profile.onboarded = true; E.state.economy.coins = 500; E.touchDay();
  ok(LOFT.skills.length > 0, LOFT.skills.length + ' skills registered');
  ok((LOFT.items || []).length > 0, (LOFT.items || []).length + ' items, ' + (LOFT.themes || []).length + ' themes');
  console.log('focus units: ' + E.focusUnits().join(',') + '  review: ' + E.reviewUnits().join(',') + '  upcoming: ' + E.upcomingUnits().join(','));
  var types = ['focus', 'review', 'detective', 'preview', 'mixed'];
  var rng = U.makeRng(42), totalProblems = 0, questId = 1;
  types.forEach(function (t) {
    var q = E.buildQuest(t); if (!q) { console.log('     no quest for ' + t); return; }
    q.id = questId++;
    var correct = 0, coins = 0, hints = 0;
    for (var i = 0; i < q.items.length; i++) {
      var p = E.makeProblem(q, i); if (!p) { fails++; console.log('FAIL makeProblem ' + t + ' #' + i + ' ' + q.items[i].skillId); continue; }
      totalProblems++;
      var right = rng.next() < 0.65, trap = !right && p.traps.length ? p.traps[0].tag : null;
      var r = E.recordAttempt({ problem: p, correct: right, attempts: right ? 1 : 2, hintsUsed: rng.next() < 0.3 ? 1 : 0, helpMode: rng.next() < 0.3 ? ['nudge', 'worked', 'walk'][i % 3] : null, secs: 20 + rng.next() * 60, trapTag: trap, checked: rng.next() < 0.5, selfCaught: rng.next() < 0.1, position: i, questLen: q.items.length, questId: q.id, plantedTag: p.mode === 'detective' ? 'sign' : null, work: i % 2 ? '3x - 7 = 11\n3x = 18\nx = 6' : '' });
      ok(typeof r.coins === 'number' && r.coins >= 0, t + ' #' + i + ' ' + p.skillId + ' d' + p.d + (p.mode === 'detective' ? ' (det)' : '') + ' → coins ' + r.coins + ' mastery ' + r.masteryBefore.toFixed(2) + '→' + r.masteryAfter.toFixed(2));
      if (right) correct++; coins += r.coins;
    }
    var fin = E.finishQuest(q, { correct: correct, coins: coins, hints: hints });
    ok(fin && typeof fin.coins === 'number', t + ' finished: +' + fin.coins + ' (' + fin.breakdown.map(function (b) { return b.label; }).join(', ') + ')' + (fin.box ? ' box ' + fin.box.coins : ''));
  });
  // drill & lesson
  var tag = E.recommendLesson(); console.log('recommended lesson: ' + tag);
  var dq = E.buildQuest('drill', { tag: tag || 'sign' }); ok(dq && dq.items.length === 4, 'drill quest for ' + (tag || 'sign') + ': ' + (dq ? dq.items.map(function (i) { return i.skillId; }).join(', ') : 'none'));
  // economy
  var coinsBefore = R.coins();
  var buyable = R.items().filter(function (i) { return i.cat !== 'fish' && E.tierUnlocked(i.tier) && i.price <= R.coins(); }).sort(function (a, b) { return a.price - b.price; });
  if (buyable.length) { var res = R.buy(buyable[0].id); ok(res.ok && R.coins() === coinsBefore - buyable[0].price, 'bought ' + buyable[0].name + ' for ' + buyable[0].price + (res.placed ? ' (auto-placed)' : '')); }
  var tank = R.items().filter(function (i) { return i.cat === 'tank'; })[0];
  if (tank) { E.state.economy.coins += tank.price + 1000; ok(R.buy(tank.id).ok, 'bought tank ' + tank.name); var fish = R.items().filter(function (i) { return i.cat === 'fish'; }).slice(0, 3); fish.forEach(function (f) { ok(R.buy(f.id).ok, 'bought fish ' + f.name); }); ok(R.tankPlaced() !== null, 'tank is placed'); }
  var room = R.renderRoom({ editable: true, selectedKind: 'floor' });
  ok(room.indexOf('<svg class="room"') === 0 && room.indexOf('</svg>') > 0, 'room renders (' + room.length + ' chars, ' + (room.match(/class="fish"/g) || []).length + ' fish, ' + (room.match(/class="slot/g) || []).length + ' slots)');
  ok(!/NaN|undefined/.test(room), 'room has no NaN/undefined');
  var th = R.themes().filter(function (t) { return t.id !== 'theme-cream'; })[0]; if (th) { E.state.economy.coins += 5000; ok(R.buyTheme(th.id).ok && E.state.economy.theme === th.id, 'bought theme ' + th.name); }
  // persistence
  var code = E.exportState(); E.state.economy.coins = 1; E.importState(code); ok(E.state.economy.coins !== 1, 'export/import round-trips (' + code.length + ' chars)');
  console.log('insights:\n  - ' + E.insights().join('\n  - '));
  console.log('top errors: ' + JSON.stringify(E.topErrors(14, 3)));
  console.log('\n' + totalProblems + ' problems simulated, ' + fails + ' failures');
  return fails ? 1 : 0;
}
