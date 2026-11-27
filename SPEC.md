# The Loft — content module contract

The Loft is a browser math game for an 8th grader in FCPS Pre-Algebra (Virginia 2023 Grade 8 SOL)
with Algebra 1 concepts introduced. She makes careless errors (sign flips, skipped steps) and has mild ADHD.
Every problem must therefore: (1) be generated procedurally so practice is endless, (2) carry *traps* that
let the engine recognise WHICH careless error she made, (3) carry escalating hints and a full worked solution,
and (4) carry a one-line self-check she can run before submitting.

Files: plain browser JS (no modules, no imports, no Node APIs). Each skill module is one file in
`js/skills/` that calls `LOFT.registerSkill(...)` one or more times. Shared helpers live on `LOFT.util`
(see `js/core/util.js`; read it, do not duplicate it). Math is rendered by KaTeX: put TeX inside
`LOFT.util.tex('...')` (inline) or `LOFT.util.dtex('...')` (display). Anything outside tex() is HTML.

## registerSkill

```js
LOFT.registerSkill({
  id: 'eq.multistep',          // unique, dotted: <unitKey>.<skill>
  unit: 5,                     // FCPS PreAlgebra unit number (see table below); 10 = Algebra 1 preview
  name: 'Multi-step equations',
  sol: '8.PFA.4',              // Virginia SOL code(s)
  blurb: 'Solve 3(x − 4) + 2 = 20',       // one short example-style line, plain text
  tags: ['sign','distribute','like-terms','inverse'],  // which careless-error habits this skill exercises
  prereqs: ['expr.simplify'],  // optional skill ids
  gen(d, rng) { ... return problem; },     // d = 1 | 2 | 3
  detective(d, rng) { ... return problem; } // OPTIONAL "find the mistake" variant (see below)
});
```

Difficulty: 1 = positive integers, 1–2 steps, friendly numbers. 2 = negatives, 3–4 steps, variable on
both sides where relevant. 3 = rational coefficients (fractions/decimals), word problems, multi-part reasoning.
Never emit a problem that needs a calculator for the arithmetic unless the skill is about that (percent, Pythagorean
with non-perfect squares is fine at d=3 — then set a tolerance).

## Problem object

```js
{
  prompt: string,     // HTML + tex(). The QUESTION. Keep it short; one ask per problem. Say the form wanted
                      // ("Give your answer as a fraction in lowest terms", "Round to the nearest tenth").
  figure: string,     // OPTIONAL inline <svg> (use LOFT.util.svgGrid / svgNumberLine or hand-written SVG)
  answer: Answer,     // see below
  traps: [ { match: <same kind as answer.value>, tag: ErrorTag, note: string } ],  // 1–4 typical wrong answers
  hints: [ h1, h2, h3 ],  // escalating. h1 = nudge about strategy (no numbers), h2 = first step done, h3 = nearly the answer
  steps: [ s1, s2, ... ], // full worked solution, one line each, HTML+tex. Last line states the answer.
  check: string,      // one-line self-check she can do BEFORE submitting ("Substitute x = 4 back in: does 3(4) − 5 = 7?")
  tags: [ErrorTag]    // OPTIONAL override of skill tags for this particular problem
}
```

### Answer kinds

```js
{ type:'numeric', value: 12, tolerance?: 0.01, unit?: 'cm²', label?: 'x =' }
   // user may type 12, 12.0, 24/2, -3/4, 2 1/2, $12.50, 25%  (parseNumber handles). Percent answers: give the
   // percent NUMBER (25 for 25%). Money: a number (12.5). Integers are exact; non-integers default tolerance 0.01.
{ type:'expression', value: '3x + 5', vars?: ['x'], mustSimplify?: true, label?: '' }
   // value in PLAIN calculator syntax (x^2, 3x, (x+1)(x-2), 1/2x means (1/2)*x). Engine compares numerically.
   // mustSimplify: equal-but-longer answers get a "can you simplify?" nudge instead of a wrong.
{ type:'choice', options: ['<html>', ...], correct: 0, shuffle?: true }   // traps[].match is an option INDEX
{ type:'point', value: [3, -2] }                 // user types (3, -2) or 3, -2
{ type:'inequality', value: 'x > 5' }            // ops: < > <= >= ; user may type ≤ ≥ or write 5 < x
{ type:'text', accept: ['irrational', 'not rational'] }  // case/space-insensitive exact match; use rarely
```

### Error tags (use ONLY these)

| tag | meaning |
|---|---|
| sign | lost or flipped a negative |
| distribute | multiplied only the first term, or forgot the sign when distributing a negative |
| like-terms | combined unlike terms, or added coefficients wrong |
| inverse | used the wrong inverse operation / undid steps in the wrong order |
| ineq-flip | forgot to flip the inequality when multiplying/dividing by a negative |
| order-ops | order of operations |
| arithmetic | plain computation slip |
| misread | answered a different question than asked (gave x when asked for 2x, area instead of perimeter) |
| place-value | decimal, percent or scientific-notation place error |
| fraction | fraction operation error |
| formula | wrong or misapplied formula (used diameter as radius, etc.) |
| units | missing/incorrect unit conversion or dimension (cm vs cm²) |

Every trap `note` is written TO her, kindly and specifically, e.g. "Looks like the −7 became +7 when it crossed
the equals sign. Moving a term flips its sign." Never say "wrong"/"incorrect" in notes; the engine handles that.

### Detective problems (optional, strongly encouraged for Units 5, 6, 3)

A worked solution with ONE planted error. `prompt` shows the original problem and 3–5 numbered steps (as an
HTML `<ol class="work">`), and asks "Which step has the mistake?". `answer` is type 'choice' with options
'Step 1'…'Step n' (shuffle:false). `traps` tag the step that was planted (so the engine learns which error
types she can SPOT vs. which she makes). `steps` explains the error and the fix. `check` is the generic habit
("Re-read each line asking: did the sign survive?").

## Unit table (FCPS PreAlgebra 2025-26 order)

| unit | key | content | SOL |
|---|---|---|---|
| 1 | data | boxplots: 5-number summary, IQR, outliers, compare two boxplots, misleading graphs | 8.PS.1 |
| 2 | num | real-number subsets; estimate/compare square roots; order mixed real numbers incl. sci notation & π | 8.NS.1, 8.NS.2 |
| 3 | ratio | discount/markup, tax/tip/total, percent change; independent vs dependent probability | 8.CE.1, 8.PS.3 |
| 4 | fn | relation vs function; domain/range; slope & y-intercept; graph/table/equation of y=mx+b; real-life | 8.PFA.1–3 |
| 5 | eq | simplify expressions (distribute, like terms, rational coefficients); multistep equations ≤4 steps, var both sides; write equations from stories | 8.PFA.4 |
| 6 | ineq | multistep inequalities, graph on number line, write from stories, test solutions | 8.PFA.5 |
| 7 | geo | angle pairs (vertical/adjacent/complementary/supplementary); Pythagorean thm + converse; translations & reflections of coordinates | 8.MG.3, 8.MG.4, 8.MG.5 |
| 8 | meas | composite area/perimeter; volume of cones & square pyramids; surface area of square pyramids | 8.MG.1, 8.MG.2 |
| 9 | biv | scatterplots: trend, line of best fit, predict | 8.PS.2 |
| 10 | alg1 | Algebra 1 preview: exponent laws, scientific notation ops, slope from two points, function notation f(x), systems by substitution (simple), literal equations | A.EO.1, A.F.1, A.EI.2 |

## Quality bar (the test harness enforces most of this)

* `gen` never throws for d ∈ {1,2,3} across 300 seeds; no `NaN`, `undefined`, `null`, `Infinity` in any string.
* The canonical answer passes `LOFT.util.checkAnswer(answer, <its own text form>)`.
* No trap equals the answer. Traps are the *actual* mistakes a student makes, not random numbers.
* 3 hints, ≥2 steps, non-empty check.
* Numbers in prompts are "nice": avoid answers like 7.142857 unless the prompt says to round.
* Variety: randomise names, contexts, variable letters (x, n, t, m…) and which side the variable sits on.
* Word problems use neutral, modern contexts a 13-year-old would recognise (streaming, sneakers, bubble tea, concerts,
  phone storage, bike rides, babysitting money). No references to real brands.
* Each skill module exposes 3–6 skills. Keep the file self-contained.

## Test

```
osascript -l JavaScript loft/test/run-tests.js loft/js/skills/<your-file>.js
```
It prints one line per skill per difficulty and exits non-zero on failure. Fix everything it reports and run it
until clean. Also eyeball 3 sample problems it prints for each skill.

## Notes learned from the first build (read before adding skills)

* `type:'text'` normalisation strips signs and braces, so it cannot distinguish {-2, 1} from {2, 1}. Use `choice` for set-valued or signed text answers.
* `U.poly`/`U.linear` treat a string coefficient as literal TeX ("1" → "1x"); pass numbers for numeric coefficients.
* The engine shuffles `choice` options at display time and remaps `traps[].match` through the shuffle, so write `match` against your ORIGINAL option order. Set `shuffle:false` only when order is meaningful (Step 1…Step n).
* Prompt variety is measured on the prompt text, so restate something from the figure in the prompt (a coordinate, a value) rather than asking a fixed question over a varying picture.
* Numeric answers show as fractions in the "answer was…" reveal when they are exact fractions with denominator ≤ 400; a user who types an unreduced fraction gets a "lowest terms" nudge, not a wrong.
* Labels on numeric answers are wrapped in TeX: money labels must be `'\\$'`.
* Non-terminating trap values must be pre-rounded to what she would actually type (tenths or hundredths), or they will never match.
* The `check` line is shown only after she has an answer typed, but write it so it does NOT state the final value when avoidable ("Substitute your answer for m: does 15 + 4m come out to 23?"). Checks that name the answer turn the button into a peek.
