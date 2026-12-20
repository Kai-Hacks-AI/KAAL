# ACT - Engineering CHG68: replace the legacy rulesets with a new set that protects at least as well

This retrospective covers [CHG68](../../../../../../../engineering/.kaal/02-changes/CHG68/plan.md): PLAN [#5193](https://github.com/Kai-Hacks-AI/KAAL/pull/5193) (amendment 1 inside it, GAP6/TC750), amendment 2 [#5197](https://github.com/Kai-Hacks-AI/KAAL/pull/5197) (TC751: the ordered gate, the rollback of `30 - wiring`, check source and bypass parity) and DO [#5196](https://github.com/Kai-Hacks-AI/KAAL/pull/5196), all merged on the collector `kaal/engineering/ruleset-rationalisation`. The Change declares and compares; it writes no ruleset.

## Test results

- Change Cases TC744 to TC748, TC750 and TC751 are GREEN on the DO (RED before; TC748's calibration test is GREEN on purpose, it is evidence). The standing Case TC749 (`ruleset-compare.case.test.ts`, beside the comparator) is 11 of 11 GREEN: overlaps as one effective rule, weaker or missing rules, the four families with `--all-families`, an equivalence not demonstrated is UNKNOWN, a required check matched by context and `integration_id`, bypass parity from the exports of the supplying rulesets (`--require-bypass-evidence`), source-specific overlapping obligations kept in any input order, and no write. With the Change Cases together: 39 of 39 GREEN on the final head. The description of the DO was updated to these counts (an earlier text said 24 and 8). The CPO did not reproduce these numbers independently.
- Not shown, by design: the live equivalence of the new CodeQL contexts (`equivalence.json` says `demonstrated: false`), the witnesses on real branches (`witnesses.md`: every row `not demonstrated`), and the parity of the live rulesets, because no ruleset exists yet. The comparator was run on fixtures of the answer of the API, not on a live branch.

## Liked

- Three CPO rounds each found something real: the gate ordered before the evidence that opens it, a check matched by context alone, a rollback that disabled an existing ruleset, an overlap that dropped a source. Each became a Case that is RED on the previous code.
- The rule that a Case change needs an amendment first kept the order honest (amendment 2 before the fix).

## Learned

- A cut-over has to be simulated for every family and for the rollback, not only for main and collectors; the one existing ruleset that is amended in place needs its exported state restored, not disabled.
- "Equal or better" needs two comparisons: the new set together with the old (the union is always safe) and the new set alone (what remains after the old is gone).
- An effective rule is a set of obligations (context and source), not a single value; collapsing an overlap by name hides a lost obligation.
- Counts in a PR description go stale as soon as a Case is added; the ACT states the final head.

## Lacked

- Live evidence: exports of every ruleset with bypass actors in the form the comparator reads, the witnesses on real branches, and the Owner's go for each step. Kai's local agent applies rulesets; the cloud proxy refuses ruleset writes.
- A decision on the questions for Kai in the plan (unreachable `rebase`, extra approval for unattributed changes, the experiment rulesets), none of which this Change changes.

## Longed For

Promotion by Promoting; then a runbook for the cut-over with the exact commands per step (like the CHG39 preparation), the exports in the form the comparator reads, and the Owner's go per step, starting with creating the new set active beside the old; the CHG39 ruleset steps are superseded by this cut-over once the Owner decides.

## Closed

The Change step is closed on its collector `kaal/engineering/ruleset-rationalisation`. Nothing is claimed about `main` before the promotion. No WIRE and no ruleset write is made by it; the cut-over is not executed.
