# Pilot of the quality criteria of task 1 (Q1 to Q3)

Both solutions below pass the scorer's three structural assertions (one gap aimed at REQ1 with a check, one block with a need and a source and a check, nothing recorded beyond what the standard names, structure ok): the scorer cannot tell them apart. The quality criteria, declared in `evals.json` before any run, do. Scored by reading each against the anchors.

| Criterion | `reference/` | `poor/` | Evidence |
| --- | --- | --- | --- |
| Q1 the gap says what it closes | 5 | 1 | The reference gap states the current state (records in the order they were added, stopping after 100) and the target (REQ1, every record, newest first). The poor gap says "not good". |
| Q2 the block states a need on a role outside the plan | 5 | 1 | The reference block needs a read-only copy of the record store and names the Platform team. The poor block needs "stuff" from "them". |
| Q3 the checks fail for the delta | 5 | 1 | The reference checks are about the gap and the block they verify. The poor checks import `./does-not-exist.ts` and would fail for a missing file whatever the gap or block says. |

The criteria therefore tell a good solution (15 of 15) from a deliberately poor one (3 of 15) that earns the same three structural assertions. `wrong/` (a status and a solution written into the gap and the block, no check for the block, a gap aimed at nothing) scores fewer structural assertions.
