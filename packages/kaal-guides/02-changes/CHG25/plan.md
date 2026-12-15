## Intent

Owner (2026-12-13): RH2 stays accepted historical evidence but does not automatically qualify the release artifact. A targeted evaluation of the exact rc.0 tarball is required, covering the changed delivery surface and representative RH2 scenarios, not a full repetition. The Owner accepted the scope and the qualification rule ("RH3 scope and qualification rule") and gave the go to raise this PLAN. This Change defines that evaluation as the rehearsal RH3 and runs nothing: no evaluation, no evaluator, no Pick or Pack for release, no tag, no publication.

## Evidence for the scope (observed)

A file-by-file comparison of the Pick of the tree before CHG24 (the RH2 artifact) with the Pick that carries the CHG24 manifest: no file added or removed; only `package.json` and `identity.json` differ. Every file an agent reads or runs (`AGENTS.md`, the Skill and its references, the compiled scripts, `README.md`) is byte-identical. The comparison is repeated at the commit `M` that the release names, before anything runs; a difference in any agent-facing file widens the scope and returns to the Owner.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-targeted-rehearsal.md) | RH1 and RH2 only; RH2 evaluated an earlier artifact. | [REQ19](../../11-requirements/req19.md): `20-learnings/rehearsals/RH3/`, a targeted rehearsal of the exact release artifact: delivery-surface checks and twelve agent cells, a qualification rule declared before the run, HOLD on a miss. |
| [GAP2](gaps/GAP2-targeted-needs-declaration.md) | An authoring eval with fewer than three repeats is FAIL `REPEATS_TOO_FEW`; a deliberate narrowing cannot be declared. | REQ10 gains `kaal.targeted` (`against`, `reason`, `basis`, `approval`), with the safeguards of REQ19: the earlier evaluation is identifiable, the scope is justified by evidence, approved before execution, and never reported as a full evaluation. |

## What the DO does

- **GAP2 first.** Adds the rule to the definition gate (`eval-rules`) and the run check, and states it in REQ10. This is the only change to the command. Proposed split, for the CTO to confirm:
  - *Machine-verifiable (gate)*: `against` resolves to an existing rehearsal of the package that has a run and is not itself targeted; `basis.from` equals the digests that rehearsal pinned; `basis.changed` is non-empty and names no file an agent reads or runs; `reason` and `approval.by` and `approval.ref` are present; the result always carries `TARGETED_NOT_FULL`; a run under it records `targeted.equivalentToFull: false`.
  - *The earlier evaluation passes the standard*: `against` must itself pass the definition gate in full (`TARGETED_AGAINST_INVALID` otherwise), not merely exist with a run record (CPO, DO acceptance). The gate verifies the consistency of evidence; validating the scope, the evidence and the usefulness stays with the reviewer, the Owner and the evaluator.
  - *Approval and review controls (not checkable)*: that the listed changes are the real changes, which the comparison at `M` repeats before the run; that the approval is the Owner's; both are the review of the merging pull request by the CPO and the Owner's approval.
- **RH3** (`RH3.md`, `evals.json`, `files/`, `pilot/`), derived from RH2 and changing none of its tasks, criteria or scorer:
  - *Arms*: all four, `bare`, `agents`, `skill`, `script` (Owner, 12-13). `bare` does not use the artifact but is the contemporary control: without it a change in agent performance cannot be told from a change in the effectiveness of GUIDES under today's conditions. *Tasks*: RH2's three (author, improve, script). *Repeats*: 1, so twelve cells; `kaal.targeted` names RH2 and the observed difference as its reason.
  - *Scorer*: RH2's final scorer, all three corrections, and its pilot, reused byte for byte; the pilot shows the reference and the poor solution as for RH2. Blind second grader, retained `work/`, originals immutable, rescoring beside and never over.
  - *Delivery-surface checks* (no agent): a fresh consumer outside the repository installs the exact `.tgz` with the published SHARES and the lockfile shows the registry origin; the delivered files equal the Pick list; the file-by-file comparison with the RH2 artifact is stated; `help`, a valid Skill (PASS, exit 0), an invalid Skill (FAIL, exit 1) and a missing path (not PASS). These are the same execution as the consumer demonstration of the readiness record, **each outcome recorded separately** for the demonstration and for RH3.
  - *Qualification* (declared before the run): every delivery check passes; every cell is scorable; per arm and task of `agents`, `skill` and `script` the functional score is not below the lowest RH2 cell for that arm and task, and the blind grading shows no new fitness failure class. `bare` is recorded against RH2's `bare` range as a control and neither qualifies nor disqualifies the artifact. **Product value (Owner, 12-13):** because `bare` sets the baseline for whether GUIDES is useful at all, the report states each `agents`, `skill` and `script` cell explicitly against the contemporary `bare` cell of the same task. An arm that shows no gain over `bare` is reported to the Owner, never silently passed; this does not change the qualification of the artifact. A missed criterion is **HOLD pending the Owner's explicit decision, never automatic rejection or acceptance**. Any difference in an agent-facing file at `M` stops the run and returns to the Owner.
  - *Pin*: the definition pins the content and tarball digests of the artifact built at `M`, after CHG24 is on main and before the evaluation, by GUIDES with the Owner's authorization. The evaluator never re-pins; on a mismatch it stops and reports to GUIDES.
- The procedure (`/mnt/project-files/guides/rc0/pick-pack-demo-procedure.md`) follows the Owner's order: (1) Pick and Pack at `M`, both digests established; (2) evaluate and demonstrate that exact artifact; (3) the Owner authorizes the qualified artifact; (4) the protected tag at `M`; (5) the controlled handoff reproduces or retrieves the artifact and verifies exact integrity correspondence; (6) manual publication and Confirm. The evaluation precedes the handoff; the integrity digests bind the two.

## Not this Change

No run, no evaluator (the Owner chooses it), no Pick or Pack for release, no demonstration, no tag, no publication, no WIRE. RH1, RH2 and their runs are not touched. `verify kaal-guides` stays red by design (TC64's RH1 test, UNKNOWN TC46, TC47, TC55).

## Block

None. CHG24 is on main; the pin at `M` is made by the DO's follow-up after the DO is merged and promoted.

## Test Cases

**TC88 (GAP1)** is RED today: no RH3, so it has no definition that passes the gate, no `kaal.targeted`, no twelve cells, no Qualification chapter. **TC89 (GAP2)** is RED today in seven of its eight tests: a targeted declaration is not read, so a conforming one is still `REPEATS_TOO_FEW`, and none of the safeguard diagnostics (unknown or targeted earlier evaluation, basis missing or mismatching, an agent-facing change, approval missing, `TARGETED_NOT_FULL`, `RUN_TARGETED_MISSING`) exists. Its guard that one repeat without the declaration stays FAIL passes and stays.

## Scope

GUIDES only. REQ10 is amended by the DO to state `kaal.targeted`.

## Amendment 1: two fixture and wording corrections found by running the DO's rule against the Cases

The DO started and the gate rule, written to the PLAN, disagreed with two details of the Cases. Neither changes a requirement; both are the Cases' own.

- **TC88**: the marker standard (REQ10) admits one chapter, `Evaluator`, so a `## Qualification` chapter would be FAIL `MARKER_SHAPE`. The qualification rule is stated inside the Evaluator chapter, as RH2's rules are; the Case reads it there.
- **TC89**: the earlier evaluation the declaration names must pass the full gate, so the fixture builds it as a conforming rehearsal (the same fixture as any eval folder, copied beside the targeted one) instead of two bare files.

## Amendment 2: the instrument is not the target (Owner, 12-13)

The DO's gate rule lives in the shipped scripts. Merged to main before the release commit `M`, it would change the artifact RH3 qualifies, which is the change in the agent-facing files that the targeted scope excludes. The Owner: do not change the product to accommodate its evaluation; separate the evaluation instrument from the evaluation target.

- **Target**: the exact rc.0 artifact built at `M`, without the `kaal.targeted` gate. RH3 pins its content and tarball digests (`kaal.digests`), as RH2 does.
- **Instrument**: the development GUIDES that carries the targeted standard (`verify eval`, the gate). The run records its commit as `instrument.commit` in `run.json`, and the Evaluator chapter names it as separate from the target. The evaluator changes neither.
- **Order, so that `M` has no gate**: Pick and Pack, the evaluation and the tag at `M` come before CHG25 is promoted to main. The DO merges into the collector and is used from there; its promotion to main waits until the rc.0 tag exists at `M`. The gate is a candidate for rc.1 and receives its own verification and validation before it is published.
- **No change to the gate rule or to REQ19's safeguards.** `TARGETED_AGENT_FACING_CHANGE` still compares the target with the earlier artifact, and now has the property that holds. The comparison at `M` is repeated, as before, and a difference widens the scope.
- **TC88** gains one assertion: the RH3 marker names the instrument and the target as separate and pinned apart.
## Amendment 3: where the earlier evaluation's run is kept (found while writing RH3)

TC89 and REQ19 say the earlier rehearsal "has a run". RH2's run (261212-01, with its rescoring rounds) is accepted by the Owner but is kept on the permanent draft #5027, never on main, so RH2 on main has a definition and no run. A gate that insisted on a run beside the definition could never accept RH3's `against: RH2`. The earlier evaluation must still be identifiable and its evidence reachable.

- The gate accepts either a run under the earlier rehearsal's own folder, or `basis.run.ref`, a non-empty reference to where its accepted run is kept (for RH3: pull request #5027, run 261212-01, and the Owner's acceptance comment). With neither it is FAIL `TARGETED_AGAINST_UNKNOWN`, as before. Everything else in REQ19 stands: the earlier definition passes the full gate, is not targeted, and `basis.from` equals its pinned digests.
- What the gate cannot establish, that the reference is real and the run was accepted, stays a review control (CPO and Owner).
- **TC89** gains one test: an earlier rehearsal without a run is accepted when `basis.run.ref` is present and still FAIL `TARGETED_AGAINST_UNKNOWN` without it. The existing "never run" test is unchanged: it names no reference.

## Amendment 4: the earlier evaluation must PASS, and a run names the approved earlier evaluation (CPO HOLD on the DO)

- The earlier rehearsal must **PASS** the definition gate: an UNKNOWN outcome does not qualify, not only a FAIL (`TARGETED_AGAINST_INVALID` otherwise).
- A run under a targeted definition records `targeted.against` equal to the definition's `kaal.targeted.against`, as well as `equivalentToFull: false`; any other value is UNKNOWN `RUN_TARGETED_MISSING`, so a run cannot point at an evaluation the Owner did not approve.
- **TC89** gains two tests, RED against the DO as raised (it accepts an UNKNOWN earlier definition, and a run that names another rehearsal).
