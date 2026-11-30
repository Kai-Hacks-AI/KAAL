# C67 do

- `13-source/workflows/ci.yml`: `name: KAAL` becomes `name: KAAL tests`. The five job names, which are the check contexts, are unchanged.
- T1975 renamed `.red.mjs` to `.test.mjs`: GREEN (was RED on the bare name).
- T1592 (amended in #3483) stays GREEN: the source and the installed copy differ by exactly the pending rename pair, which it tolerates. Release's rename WIRE installs the name, and its source change deletes the allowance.
- Coverage: F101 and F102 Cases all GREEN; `packages/kaal-engineering/test/cases.test.mjs` 90 pass, 0 fail.
- References to the old workflow name: I searched the tree for the bare workflow name `KAAL` used as a workflow or check reference and found no consumer, only prose. Check contexts are job names, not the workflow name, and are preserved. The installed copy is not touched here (no WIRE).
