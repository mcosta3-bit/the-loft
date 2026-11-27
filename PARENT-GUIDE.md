# The Loft — parent guide

A math practice game for FCPS Pre-Algebra (8th grade, Virginia 2023 standards) with an Algebra 1 preview.
She solves problems, earns coins, and decorates her own loft: furniture, plants, LED lights, pets, and an
aquarium she stocks with fish. Progress saves in the browser on the device she uses.

## Opening it

* Open `index.html` in any modern browser (Chrome, Safari, Edge, Firefox). Phone, tablet and laptop all work.
* It needs internet the first time for the math font (KaTeX) and the display font; after that it is light.
* The live site is the Netlify deployment of the GitHub repo `mcosta3-bit/the-loft`; every push to `main`
  redeploys it in about 30 seconds. Opening `index.html` from the folder also works.
* Progress lives in that browser's storage. To move it to another device, open the **gear icon → Stats &
  settings → Back up progress**, copy the code, and paste it on the other device with **Paste a code…**.

## What she sees

| Screen | What it does |
|---|---|
| **Today's Quest** | 6-ish problems from the units her class is in right now (auto-tracks the FCPS quarter calendar; you can override in settings). One due review problem is mixed into every three. |
| **Review Round** | Earlier units, prioritising skills that are "due" (spaced repetition: 1, 3, 7 or 14 days depending on mastery). |
| **Mistake Detective** | Worked solutions with one planted error; she finds the step. Trains the habit of auditing work, and tells us which slip types she can *spot* vs. which she *makes*. |
| **Algebra 1 Preview** | Exponent laws, slope from two points, function notation, simple systems, literal equations. |
| **Pick a Skill** | Every skill, by unit, with a mastery bar. |
| **Shop / Decorate** | Spend coins; place items; paint the walls. Fish need a tank first. |
| **Recommended lesson** | Appears on the home screen when one slip type has shown up 2+ times this week: a two-minute rule/example/trap card, then a 4-problem drill on exactly that slip. |
| **In class this week** | A card on the home screen. She (or you) taps Change and picks the unit or the specific skills her class is on; Today's Quest leans on those for ten days, then asks whether she is still on them. "Follow the calendar" returns to the FCPS schedule. |
| **Gear icon → Stats & settings** | Written to her, but this is your page too: time, accuracy, careless-slip rate, the slip tracker, her written work, mastery by unit, what the engine has learned, and all settings (appearance, round length, Check-First mode, sound, backup, reset). There is deliberately no "parents" label anywhere she can see. |

## How it responds to *her*

* **Named slips, not "wrong".** Every problem ships with the typical wrong answers for specific careless errors
  (sign flipped when a term crossed the equals sign, distributed to only the first term, forgot to flip the
  inequality, used the diameter as the radius…). Her wrong answer is matched against them so the feedback says
  what happened. If nothing matches, she gets a neutral nudge and a retry.
* **Show your work.** An optional pad under every problem. Each line she writes is checked against the true
  solution, so the feedback can say "lines 1–2 hold up, line 3 is where things change." Her written work is
  kept in the grown-up view so you can look at the actual steps.
* **Check-First.** A "Check first" button shows a problem-specific self-check ("plug x = 4 back in: does
  3(4) − 5 = 7?"). Running it earns a small bonus; catching her own slip because of it earns more than a plain
  correct answer. When her careless-slip rate passes 25% the button starts pulsing (auto mode; you can force
  it on or off).
* **Help that learns.** Three help styles compete: a nudge, a worked example of a similar problem, and a
  step-by-step walkthrough. The one that most often leads to her getting the answer is highlighted first.
* **Difficulty per skill** (3 levels) steps up after three clean first-try answers and down after two misses.
  Three misses in a row in one round eases off for the rest of that round, with a message that says so.
* **Round length** starts at 6 and adapts: shorter if her accuracy drops in the second half, longer if she
  keeps choosing "one more round". Warm-up: the first problem of a round is one notch easier.
* **Rewards** (coins = XP): scaled by difficulty and independence, bonus for self-checks and self-catches,
  quest-completion bonus, first-quest-of-the-day bonus, forgiving streaks (every 5-day streak earns a "freeze"
  that covers one missed day), and random mystery boxes. Levels unlock shop tiers (level 3, 7, 12).

## Suggested routine

* One quest a day (about 8 minutes) beats a long weekend session. Two quests is plenty; the game suggests a
  break after two in a row.
* Let her pick the quest. Autonomy matters more than coverage; the engine keeps the coverage honest.
* When a slip type keeps appearing, do the recommended two-minute lesson together once, then let her drill alone.
* Look at the gear icon page once a week: the slip tracker, "what the Loft has learned", and her written work.

## Curriculum mapping

Based on the FCPS Pre-Algebra curriculum page (unit order for 2025–26) and the Virginia 2023 Grade 8 standards:

| Unit | Topic | Standards |
|---|---|---|
| 1 | Data & boxplots | 8.PS.1 |
| 2 | Real numbers, square roots, ordering | 8.NS.1, 8.NS.2 |
| 3 | Percents (discount, tax, tip, change), compound probability | 8.CE.1, 8.PS.3 |
| 4 | Linear functions: function/relation, slope, y = mx + b | 8.PFA.1–3 |
| 5 | Expressions and multi-step equations | 8.PFA.4 |
| 6 | Inequalities | 8.PFA.5 |
| 7 | Angles, Pythagorean theorem, transformations | 8.MG.3–5 |
| 8 | Composite area, volume & surface area | 8.MG.1–2 |
| 9 | Scatterplots & best-fit lines | 8.PS.2 |
| A1 | Algebra 1 preview | A.EO.1, A.F.1, A.EI.1–2 |

Quarter windows used for "Today's Quest" (approximate FCPS 2026–27): Q1 Aug 24–Oct 30 (units 1–3),
Q2 Nov 2–Jan 22 (units 4–5), Q3 Jan 25–Apr 2 (units 6–8), Q4 Apr 5–Jun 12 (units 8–9). If her class is
ahead or behind, use the **In class this week** card on the home screen (or Focus units under the gear icon).

## Updating the game

The code lives at github.com/mcosta3-bit/the-loft and Netlify deploys `main` automatically.
Working loop: describe the change (her complaints are the best input) → Claude edits and runs the content tests
(`osascript -l JavaScript test/run-tests.js js/skills/*.js` and `test/smoke.js`) → commit → push → she refreshes.
Bigger features go on a branch; turn on Netlify branch deploys to get a preview URL per branch. Ideas go in `TODO.md`.

## Files

* `index.html` — open this.
* `js/skills/*.js` — problem generators per unit cluster. Each skill carries its traps, hints, worked steps and self-check.
* `js/core/engine.js` — mastery model, scheduling, adaptivity, rewards logic.
* `js/core/lessons.js` — the twelve mini-lessons and the line-by-line work checker.
* `js/items/catalog.js` — room items, fish and paint themes.
* `SPEC.md` — the content contract, if you ever want to add skills.
* `test/run-tests.js` — content test harness (`osascript -l JavaScript test/run-tests.js js/skills/<file>.js`).
