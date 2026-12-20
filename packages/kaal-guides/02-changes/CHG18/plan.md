# PLAN - RH1's UNKNOWN: not run under this definition

## Intent

Main holds run 261210-01 under RH1 (the exploratory two-arm run, #4810). It predates the standard: no snapshot, no `definition.digest`. Since CHG17 the run is attributed to its definition outside the run (the ACT, #4825), and `kaal-guides verify eval RH1` reads **UNKNOWN `RUN_DEFINITION_CHANGED`**: the current definition has not been run. That is the intended state until a four-arm run exists. Two Test Cases still say the old thing, that RH1 may read only `RUN_MISSING`, so they are RED on the collector and on every PR that carries main (the BOOTS SYNC #4855 showed it). The CPO ruled that this is a separate reviewed Change, not part of the SYNC (SYNC first, Change second), and that the requirement's Cases are reconciled with a PLAN first. This Change touches no product code. It runs no eval, chooses no evaluator and wires nothing.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-eval-unknown-reads-run-missing-only.md) | [REQ15](../../11-requirements/req15.md) says a definition without a run is UNKNOWN with only `RUN_MISSING`; [TC63](../CHG16/gaps/GAP1-no-guides-eval.case.test.ts) and [TC64](../../11-requirements/test-cases/TC64-guides-eval.test.ts) accept only that code. With run 261210-01 on main both are RED. | REQ15: a definition that has not been run under it is UNKNOWN, never PASS and never FAIL, because no run exists (`RUN_MISSING`) or the latest run was made under another definition or before runs carried theirs (`RUN_DEFINITION_CHANGED`). TC64 accepts exactly those two codes. TC63 is retired, as its checks are in TC64. |

## What the DO does

- **REQ15** (`11-requirements/req15.md`): the second paragraph states the UNKNOWN as above; its last sentence no longer points at a change Case (TC64 stays its permanent Test Case).
- **TC64**: the first test never accepts FAIL, and accepts UNKNOWN only when its diagnostics are `RUN_MISSING` or `RUN_DEFINITION_CHANGED`; PASS only with no diagnostics at all (a run under the current definition exists). It keeps working when the four-arm run lands. Nothing else in TC64 changes.
- **TC63** is retired ([retired.md](retired.md)); the DO removes its file.
- **TC71** (GAP1's change Case) is new in this PLAN: RH1 reads UNKNOWN and only a run under its definition is missing; and a definition whose latest run predates the standard reads UNKNOWN `RUN_DEFINITION_CHANGED`, never FAIL.

## Order

RH1's `evals.json` is re-applied first, in its own PR on the collector (#4884; the SYNC took main's two-arm file on its one conflicted path). With it merged, nothing else is missing for TC71.

## Not this Change

No eval run, evaluator choice, WIRE, ruleset or publication. `verify eval` and the standard are unchanged. TC46, TC47 and TC55 stay UNKNOWN by design; no RED or UNKNOWN is waived.

## No block

CHG17 is closed on this collector and the SYNC with main has merged. Not blocked.

## Test Cases

What is RED, and what is not:

- **RED today, and the reason for this Change: TC63 and TC64.** Both expect only `RUN_MISSING`, while RH1 reads UNKNOWN `RUN_DEFINITION_CHANGED`. They are RED on the collector (verified in CI run 48802610060 after #4884) and go GREEN or are retired by the DO.
- **TC71 (GAP1) is not RED.** It states the product behaviour that already holds and that the DO does not change: RH1 reads UNKNOWN whose only codes are `RUN_MISSING` or `RUN_DEFINITION_CHANGED`, and a latest run that predates the standard reads UNKNOWN `RUN_DEFINITION_CHANGED`, never FAIL. It was RED only while `evals.json` was still the two-arm file taken by the SYNC (`ARMS_BASS`); with #4884 merged it is GREEN, and it stays GREEN through the DO. It is the Case that shows the corrected expectation is the product's real behaviour, so that the obsolete Cases are reconciled to it, not to a guess.
- **TC64 keeps its other assertions.** Only its first test's accepted codes change; its second test (the marker names the subject, both digests are pinned, at least two arms and three tasks, no evaluator or model named) is unchanged. TC63's checks (RH1's two files; subject, pinned artifact, no evaluator or model) are covered by TC64 (the second test, and the first for conformance).

## Scope

GUIDES only. No product code, no eval run, no WIRE, no publication.
