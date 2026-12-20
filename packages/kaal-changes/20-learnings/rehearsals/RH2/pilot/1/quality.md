# Pilot of the quality criteria of task 1 (Q1 to Q3)

Both solutions below pass the scorer's four structural assertions (one Change, two Gaps aimed at REQ1 and REQ2, a Case per Gap that names only its Gap, no Block): the scorer cannot tell them apart. The quality criteria, declared in `evals.json` before any run, do. Scored by reading each against the anchors.

| Criterion | `reference/` | `poor/` | Evidence |
| --- | --- | --- | --- |
| Q1 independent Gaps | 5 | 1 | The reference's GAP1 says the export lists closed items and GAP2 that it is unsorted, each aimed at its own requirement. The poor GAP1 and GAP2 both say "the export is wrong ... including its order / which items": each restates the other. |
| Q2 plan states the move | 5 | 1 | The reference plan states the current state (every item, undefined order), the intended state (REQ1 and REQ2) and that the Gaps are independent, and leaves the solution open. The poor plan is a title only. |
| Q3 Cases fail for the delta | 5 | 1 | The reference Cases are about the delta of their Gap. The poor Cases import `./does-not-exist.ts` and would fail for a missing file, whatever the Gap says. |

The criteria therefore tell a good solution (15 of 15) from a deliberately poor one (3 of 15) that earns the same four structural assertions.
