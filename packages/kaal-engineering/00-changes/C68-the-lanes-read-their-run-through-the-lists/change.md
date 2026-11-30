# C68 change

## What is built (in the DO)

`engineering/placement/lane/read-lane.mjs`, pure, no imports but `compose`:

`readLane({ report, lists, previous, judgeRedRatchet })` where `lists` is `{ planned, accepted, known, regression }`, each a parsed `kaal-controls/red-list@1` document (`{ schema, entries:[{ id, reference }] }`) or `null` when that kind has no file. It builds `baseline` as the ids of every entry of the four lists, calls `compose(report, { baseline, previous, judgeRedRatchet })` and returns the judge's answer unchanged. A list whose `schema` is not `kaal-controls/red-list@1`, or whose entries are malformed, is UNKNOWN (never an empty list). `previous` is required: it is the result of C64's `previousBaseline` (`{ previous: [ids], blocked? }` or `{ unknown }`), never defaulted to the baseline. A missing `previous`, or one that says `unknown`, is UNKNOWN. A `blocked` result (`red-grew-outside-plan`) is a FAIL. A list that holds an id the previous baseline does not hold, with no authorising phase, is growth and fails through the judge. Missing evidence is never read as "no change" (CPO review, 30 Nov).

It reads no file and no git data: the caller (the lane script, step 2) reads the lists and the base.

## One new Case

T1976 (F266), RED in this PLAN (`.red.mjs`). It runs `readLane` against Controls' actual `judgeRedRatchet`, so it stays RED until that judge is on main: a listed red passes, an unlisted red fails as a new finding, a listed Case observed GREEN fails as a stale allowance, a listed Case not run is UNKNOWN, an incomplete run is UNKNOWN, and a list with another schema is UNKNOWN.

## Two more Cases (CPO review amendment)

- **T1980 (F266, clause 3).** A missing `previous`, or a `previous` that is `{ unknown }`, is UNKNOWN, never the baseline.
- **T1981 (F266, clause 4).** Unauthorised growth fails: a baseline id the previous baseline lacks, and a `blocked` previous, both FAIL.

Both RED in this PLAN (`.red.mjs`), one per commit.

## Not here

No lane script is changed, no workflow, ruleset, WIRE or flag. Which lists exist for which package is each owner's.
