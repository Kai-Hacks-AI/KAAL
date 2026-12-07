# C59 change

Found while building C57 (the lane): the Engineering lane cannot see the D4 layout folders. Raised as a defect behind delivery; this is its PLAN.

## Design

`cases.test.mjs` walks folders named `0[0-6]-*` or `1[0-5]-*` (D4: `10-intent` to `15-defects`). One expression, no per-scope list. Nothing else changes. Observed counts, not estimates: 30 Cases are added, all GREEN by hand today.

## One new Case

T1921 (F253), RED in this PLAN (`.red.mjs`): the walker accepts both folder ranges, and every `T<n>.test.mjs` of `engineering/testing` is reached by it. The DO shows the lane run with the 30 added.

## Not here

No Case moves, no layout migration of any scope (each is its own Change), no workflow, WIRE, flag or ruleset change. Behind the delivery chain.
