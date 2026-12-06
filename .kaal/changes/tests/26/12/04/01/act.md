# ACT - kaal-tests C2, C4 and C5

This retrospective covers the C2, C4 and C5 Changes of kaal-tests, delivered in [#3845](https://github.com/Kai-Hacks-AI/KAAL/pull/3845), [#3898](https://github.com/Kai-Hacks-AI/KAAL/pull/3898), [#3900](https://github.com/Kai-Hacks-AI/KAAL/pull/3900) and [#3906](https://github.com/Kai-Hacks-AI/KAAL/pull/3906).

## Liked

Retained eval runs made the Skill testable without testing its wording: the same frozen key, read again after each change (runs 261204-03 to 261204-05, N=1 per arm, exploratory). The skill arm reads all eight rows as the key says in the last run; the bare arm scored 3/8 in the run it was last observed. The rule that a Case reaches only into its own package kept the Observer's report, not a Case, as the interface.

## Learned

- "Executes nothing" was too strong. A Case exercises the capability it verifies, and it does not execute or read another Case. The wording was corrected in the Skill and then in REQ13 and the plans (#3906, #3908).
- An arm with no file results is not complete evidence, and a pass beside a skip is not GREEN. Both surfaced only when the record was read as data.
- A fresh agent per arm in a scrubbed directory is cheap enough to re-run after every Skill edit.

## Lacked

The C1 DO (discovery, the tracer, the shippable package) and the C3 DO (observing an eval for REVIEWS) are not authorized. The older block-Case helpers and TC46 still execute other Cases and stay transitional until the Runner and Observer replace them. No run was repeated beyond N=1 per arm.

## Longed For

The TESTS promotion to `main`, then the C1 DO and the rework of the transitional helpers as their own small Change.

## Closed

C2, C4 and C5 are closed on their collector. What `main` teaches after the promotion is not claimed here. No npmjs publication, ruleset, WIRE or migration of other packages was done or implied.
