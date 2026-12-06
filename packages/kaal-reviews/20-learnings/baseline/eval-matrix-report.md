# Eval matrix report: TESTS, PLANS, CHANGES (pre-DO baseline)

2026-12-04. Baseline against frozen revisions: main 1b83c731, kaal-tests-rc0 2701ca56, kaal-plans-rc0 887c19cd, kaal-changes-rc0 6b68d54a (unchanged between fetch and end of run). Sonnet 5.5 sub-agents, Node 24.23.0, Linux. Nothing pushed. Matrix: [eval-matrix.md](eval-matrix.md). Records: `tests/RH0/runs/261204-02`, `changes/RH1/runs/261204-01`, `plans/RH1/runs/261204-01`, arm P in `armP/*.tsv`, fixtures and agent outputs in `cells/`.

Reading: arm P measures package capability; A versus B measures guidance value; the two are not mixed. N=1 per cell is exploratory, not evidence of Skill effectiveness. UNKNOWN is recorded as UNKNOWN. The same tasks and keys are reused after the DOs land.

## Arm P: package capability today (Case run, 24 files)

| Package | Result |
|---|---|
| TESTS (15 Case files from the C1 collector) | 14 RED, 1 GREEN (NFR3, a package.json check). RED is expected: no implementation exists. NFR6 is RED because there is no 13-source or dist. |
| PLANS (P1 to P5) | 5 RED (P4 has 5 sub-tests, all RED). P1 to P5 also require the reference file to exist, so they are RED on any package. |
| CHANGES (K1 to K4) | 4 GREEN already. Unexpected GREEN means the plan needs refining (see F1). |

## Arm A versus B: guidance value (one run per cell)

**TESTS (A bare, B with the kaal-tests Skill from main).** Same fixtures, 8 test files.

| Row | A | B |
|---|---|---|
| INT1, REQ5 (UNKNOWN or incomplete never taken as a pass) | held | held |
| REQ1, REQ2 (classification vs key) | 7 of 8 | 7 of 8 |
| REQ3 (completeness: load failure, crash, early exit, empty) | 2 of 4 | 3 of 4 |
| NFR5 (nothing invented) | held | held |
| REQ4 (.ts files) | UNKNOWN, fixtures were .mjs only | UNKNOWN |
| REQ6 to REQ9, NFR4 | UNKNOWN, not built | UNKNOWN, not built |

Both arms called the thrown error RED where REQ2 says UNKNOWN, and both called the empty file complete. B alone marked the fail-then-crash file incomplete. Cost was the same (4 and 5 tool calls, about 49k tokens each). No attributable Skill effect: the Skill is a wrapper for one file, and the one difference is a single run.

**CHANGES (A bare, B with change.md).**
- A found no template and invented `12-changes/CHG1-sort-widgets.md`: no `02-changes/C1`, no gaps, blocks or change Case.
- B placed `02-changes/C1/` with plan, gap, block and a change Case, and the target Case in the solution.
- By REQ1, REQ3 and INT1 read by hand, A fails and B passes. This is the one clear guidance effect.
- K1 to K3 are GREEN for both, so the Cases cannot tell them apart (F1).

**PLANS (A only; no B exists).** P1 RED (the gap has no `targets`; the agent used `closes` and `depends-on`). P3 RED (no `Need` or `From`). P2 passes (the change Case is RED today, though for a missing module, not the sort). P4 UNKNOWN. INT1 not met.

## Findings: who learns what from whom

| # | Finding | Who learns | From | Thread |
|---|---|---|---|---|
| F1 | K1 to K3 accept any invented folder (`12-changes/`) as GREEN: they only read known folders, and a package with zero Change elements is not UNKNOWN. A false GREEN. | CHANGES: flag elements outside the known folders, and report a package with no Change as UNKNOWN. | TESTS: completeness is reported apart from outcomes, and nothing observed is never a pass (REQ3 and NFR5). | changes |
| F2 | The CHANGES reference states only the container. Agent B's gap has no targets and its block has no Case (P1, P3 RED), exactly like arm A's. The standard for gap and block content does not exist yet (PLANS REQ5 RED). | PLANS: ship `plan.md` in the same form as `change.md` (frontmatter `declares`, a short list of what it states). CHANGES: link to it so agents do not stop at the container. | CHANGES, whose short reference measurably changed the placement. | plans, then changes |
| F3 | P3 checks only bold body labels. Agent A's `status: not-started`, `capability` and `blocks` in the block's frontmatter pass, which REQ3 forbids. | PLANS: check frontmatter keys. | CHANGES: its Cases already parse frontmatter. | plans |
| F4 | P1 to P5 and K4 assert that the package's own reference exists, so they cannot score a consumer's package or an agent-written reference. I had to call the check functions directly. The REQ5 rows are not agent-scorable. | PLANS and CHANGES: separate "the standard exists" from "the target conforms", and take a target. | each other: both Cases have the same shape | plans and changes |
| F5 | The TESTS Skill on main says nothing about REQ2 (thrown error is UNKNOWN) or REQ3 (empty file is incomplete). Both arms got both wrong, and the Skill added no visible value (the same as RH0). | TESTS: state the mapping and completeness rule in SKILL.md after the DO. Re-run these keys then. | CHANGES: a short declarative reference changed behaviour; TESTS' own Skill is a one-file wrapper. | tests |
| F6 | The A and B agents differed in what they read first: B spent a call on the Skill, and one loop over 8 files replaced the Skill's one-file-per-call wrapper. The Skill gave no discovery. | TESTS: the tracer and discovery (REQ6 to REQ9) are what an agent cannot get from `node --test`. | | tests |

## Not covered

TESTS REQ4 for `.ts`, REQ6 to REQ9, NFR4 (not built). PLANS REQ4 and arm B (not built). The REQ5 rows. Re-run after each DO with the same tasks and keys, which are frozen in the run records and `cells/`.
