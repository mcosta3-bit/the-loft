// JXA test harness for Loft skill modules.
// usage: osascript -l JavaScript loft/test/run-tests.js loft/js/skills/<file>.js [more files...] [--seeds N] [--quiet]
ObjC.import('Foundation');
ObjC.import('stdlib');

function readFile(p) {
  var s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null);
  if (s.isNil()) throw new Error('cannot read ' + p);
  return ObjC.unwrap(s);
}
function dirOf(p) { return p.replace(/\/[^\/]*$/, ''); }

function run(argv) {
  var files = [], seeds = 300, quiet = false;
  for (var i = 0; i < argv.length; i++) {
    if (argv[i] === '--seeds') { seeds = parseInt(argv[++i], 10); continue; }
    if (argv[i] === '--quiet') { quiet = true; continue; }
    files.push(argv[i]);
  }
  if (!files.length) { console.log('usage: run-tests.js <skill-file.js> ...'); return 2; }
  var here = $.NSFileManager.defaultManager.currentDirectoryPath.js;
  var abs = function (p) { return p.charAt(0) === '/' ? p : here + '/' + p; };
  var loftRoot = dirOf(dirOf(abs(files[0]))).replace(/\/skills$/, '');
  // find util.js relative to the skill file: <root>/js/skills/x.js -> <root>/js/core/util.js
  var utilPath = dirOf(dirOf(abs(files[0]))) + '/core/util.js';
  var g = this;
  g.window = g;
  (0, eval)(readFile(utilPath));
  var LOFT = g.LOFT, U = LOFT.util;
  var before = LOFT.skills.length;
  files.forEach(function (f) { (0, eval)(readFile(abs(f))); });
  var skills = LOFT.skills.slice(before);
  if (!skills.length) { console.log('FAIL: no skills registered by ' + files.join(', ')); return 1; }

  var TAGS = ['sign', 'distribute', 'like-terms', 'inverse', 'ineq-flip', 'order-ops', 'arithmetic', 'misread', 'place-value', 'fraction', 'formula', 'units'];
  var failures = 0, total = 0;
  function bad(sk, d, seed, msg, p) {
    failures++;
    if (failures <= 40) console.log('  FAIL ' + sk.id + ' d=' + d + ' seed=' + seed + ': ' + msg + (p && failures <= 6 ? '\n      ' + JSON.stringify(p).slice(0, 600) : ''));
  }
  function badStr(s) { return /\b(NaN|undefined|null|Infinity)\b/.test(String(s)) || /\[object Object\]/.test(String(s)); }
  function stripTex(s) { return String(s).replace(/<[^>]*>/g, ''); }

  skills.forEach(function (sk) {
    if (!sk.unit || !sk.name || !sk.sol || !sk.blurb) bad(sk, 0, 0, 'missing unit/name/sol/blurb');
    sk.tags.forEach(function (t) { if (TAGS.indexOf(t) < 0) bad(sk, 0, 0, 'unknown tag ' + t); });
    ['gen', 'detective'].forEach(function (fnName) {
      if (typeof sk[fnName] !== 'function') return;
      [1, 2, 3].forEach(function (d) {
        var seen = {}, distinct = 0, answers = {}, nonChoice = 0;
        for (var seed = 1; seed <= seeds; seed++) {
          total++;
          var p;
          try { p = sk[fnName](d, U.makeRng(seed * 7919 + d)); }
          catch (e) { bad(sk, d, seed, fnName + ' threw: ' + (e && e.message || e) + (e && e.line ? ' line ' + e.line : '')); continue; }
          if (!p || typeof p !== 'object') { bad(sk, d, seed, 'no problem returned'); continue; }
          if (!p.prompt || badStr(p.prompt)) bad(sk, d, seed, 'bad prompt', p);
          if (p.figure && badStr(p.figure)) bad(sk, d, seed, 'bad figure');
          if (!p.answer || !p.answer.type) { bad(sk, d, seed, 'missing answer', p); continue; }
          var a = p.answer;
          if (a.type === 'numeric' && (typeof a.value !== 'number' || !isFinite(a.value))) bad(sk, d, seed, 'numeric answer not finite', p);
          if (a.type === 'choice' && (!Array.isArray(a.options) || a.options.length < 2 || a.correct == null || !a.options[a.correct])) bad(sk, d, seed, 'bad choice options', p);
          if (a.type === 'choice' && a.options.some(badStr)) bad(sk, d, seed, 'bad option text', p);
          if (a.type === 'choice') { var uniq = {}; a.options.forEach(function (o) { uniq[stripTex(o).replace(/\s+/g, '')] = 1; }); if (Object.keys(uniq).length !== a.options.length) bad(sk, d, seed, 'duplicate choice options', p); }
          if (a.type === 'expression' && (typeof a.value !== 'string' || !U.compileExpr(a.value))) bad(sk, d, seed, 'expression answer does not parse: ' + a.value, p);
          var txt = U.answerText(a);
          if (badStr(txt)) bad(sk, d, seed, 'answer text bad: ' + txt, p);
          var chk = U.checkAnswer(a, txt);
          if (!chk.correct) bad(sk, d, seed, 'canonical answer "' + txt + '" fails its own check' + (chk.nudge ? ' (' + chk.nudge + ')' : ''), p);
          if (!Array.isArray(p.hints) || p.hints.length < 3) bad(sk, d, seed, 'need 3 hints', p);
          else p.hints.forEach(function (h) { if (!h || badStr(h)) bad(sk, d, seed, 'bad hint', p); });
          if (!Array.isArray(p.steps) || p.steps.length < 2) bad(sk, d, seed, 'need >=2 steps', p);
          else p.steps.forEach(function (h) { if (!h || badStr(h)) bad(sk, d, seed, 'bad step', p); });
          if (!p.check || badStr(p.check)) bad(sk, d, seed, 'missing check', p);
          if (!Array.isArray(p.traps)) bad(sk, d, seed, 'traps must be an array', p);
          else p.traps.forEach(function (t) {
            if (!t || TAGS.indexOf(t.tag) < 0) { bad(sk, d, seed, 'trap with unknown tag ' + (t && t.tag), p); return; }
            if (!t.note || badStr(t.note)) bad(sk, d, seed, 'trap missing note', p);
            var mtxt = a.type === 'point' ? '(' + t.match[0] + ',' + t.match[1] + ')' : String(t.match);
            if (a.type === 'numeric' && (typeof t.match !== 'number' || !isFinite(t.match))) { bad(sk, d, seed, 'numeric trap match must be a number', p); return; }
            if (badStr(mtxt)) bad(sk, d, seed, 'trap match bad', p);
            if (U.checkAnswer(a, mtxt).correct) bad(sk, d, seed, 'trap equals the answer: ' + mtxt + ' [' + t.tag + ']', p);
          });
          if (p.tags) p.tags.forEach(function (t) { if (TAGS.indexOf(t) < 0) bad(sk, d, seed, 'unknown problem tag ' + t); });
          var key = stripTex(p.prompt).slice(0, 200); if (!seen[key]) { seen[key] = 1; distinct++; }
          if (a.type !== 'choice') { answers[txt] = (answers[txt] || 0) + 1; nonChoice++; }
          if (seed <= 2 && !quiet) {
            console.log('  [' + sk.id + ' ' + fnName + ' d' + d + ' #' + seed + '] ' + stripTex(p.prompt).replace(/\s+/g, ' ').slice(0, 170));
            console.log('      answer: ' + txt + '   traps: ' + p.traps.map(function (t) { return (a.type === 'point' ? JSON.stringify(t.match) : t.match) + '[' + t.tag + ']'; }).join(' ') + '   check: ' + stripTex(p.check).slice(0, 80));
          }
        }
        var variety = Math.round(100 * distinct / seeds);
        var topAns = Object.keys(answers).sort(function (x, y) { return answers[y] - answers[x]; })[0];
        var topShare = nonChoice >= 20 && topAns != null ? Math.round(100 * answers[topAns] / nonChoice) : 0;
        if (variety < 40 && fnName === 'gen') bad(sk, d, 0, 'low variety: only ' + variety + '% distinct prompts over ' + seeds + ' seeds');
        if (topShare > 35 && fnName === 'gen') bad(sk, d, 0, 'answer "' + topAns + '" appears in ' + topShare + '% of non-choice problems');
        console.log((failures ? 'ok?' : 'ok ') + ' ' + sk.id + ' ' + fnName + ' d=' + d + '  variety=' + variety + '%');
      });
    });
  });
  console.log('\n' + skills.length + ' skills, ' + total + ' problems generated, ' + failures + ' failures');
  return failures ? 1 : 0;
}
