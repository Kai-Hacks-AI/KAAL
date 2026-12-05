# PLAN - kaal-controls rc0: one check command over a TESTS observation

## Why

Engineering judges TESTS results with an interim judge that lives in Engineering, so no other consumer can use it and nothing states what a verdict means. The bootstrap PLAN (#3792) fixed the direction: one consumer-owned detective control with verdicts `PASS`, `FAIL`, `UNKNOWN`. This Change makes that the first publishable scope, so rc.0 is coherent, verified and useful on its own.

## What

One command and one Skill, in the package-standard layout:

```sh
kaal-controls check <rule.json> <report.json>
```

- **Rule** (consumer-owned JSON): the accepted report schema (`kaal-tests/observer@1`) and the Case guids that must be `GREEN`.
- **Report**: read as plain JSON. CONTROLS never runs a test and never imports TESTS.
- **Verdict** ([REQ1](11-requirements/REQ1.md) to [REQ3](11-requirements/REQ3.md)):
  - `PASS`: every required guid is `GREEN`, its execution `succeeded`, and `complete` is `true`.
  - `FAIL`: valid, complete evidence and a successful observation shows a required guid `RED`. A `RED` beside a failed execution or an incomplete run is not `FAIL`.
  - `UNKNOWN`: everything else, including a missing, unreadable or foreign report and an absent or `UNKNOWN` guid. Invalid or incomplete evidence never gives a conclusive verdict.
- **Result** ([REQ4](11-requirements/REQ4.md)): the SHARES result `kaal-shares/result@1` (`tool`, `kind: deterministic`, `execution`, `outcome`, `diagnostics`), printed as the last line of stdout, with the exit code from SHARES (0 PASS, 1 FAIL, 2 UNKNOWN, 3 execution failed). What was found per required Case goes in the opaque `detail` field. CONTROLS has no result envelope and no exit-code mapping of its own: it builds the result with the SHARES library (`createResult`, `serialize`, `exitCodeOf`). **The DO waits on the SHARES DO** (PLAN #3993); there is no temporary local implementation.
- **Decisions come from KAAL content and the declared rule** ([REQ6](11-requirements/REQ6.md)): no pull request metadata, branch, working directory or Git state.
- **No enforcement.** CONTROLS does not decide what a boundary does with a verdict. Engineering owns wiring and enforcement and may wire `check` directly at any station or through GUARDS. GUARDS captures the exit code and the result without interpreting CONTROLS semantics.

## Where

`packages/kaal-controls`: `02-changes/CHG1` holds the intent, requirements, gaps and Cases below; `13-source` is TypeScript built to `dist` by PACKAGES; `14-operations` holds the release readiness record. `@kaihacksai/kaal-shares` is a runtime dependency; other foundational packages (Foundation, Hosting) are permitted; no other KAAL capability package is imported, and nothing is OS-specific or uses Git or GitHub directly ([REQ5](11-requirements/REQ5.md)). File access goes through the foundational file access. `package.json` declares the `kaal-controls` bin, becomes `0.0.1-rc.0`, public, dist-tag `next`, by the DO, and `files` lists only the built Skill.

## Enduring requirements, gaps and Cases

[10-intent](10-intent/intent.md) and REQ1 to REQ6 are written as they hold after the Change. [gaps/](gaps/) GAP1 to GAP6 state current (main) against target, one per requirement. Each requirement has an executable target Case in [11-requirements/test-cases](11-requirements/test-cases/) that reaches CONTROLS only through the built command. All six are RED today because the command does not exist (REQ6 included: it asserts a `PASS` first). A gap is open while its Case is RED. CI checks this package contributes are named `KAAL controls - <specific name>`, for example `KAAL controls - check verdicts`.

## Legacy Controls: a separate Change

CHG1 deletes, moves and rewires nothing, and existing enforcement stays on its present wiring. A separate Change (CHG2, planned after CHG1 merges) moves the legacy content out of `packages/kaal-controls`. Before any move it must record:

1. **The exact recoverable snapshot**: the main commit sha of the legacy tree and an annotated tag naming it, plus a manifest of the paths and their digests.
2. **A verified recovery procedure**: restoring the tree from that tag into a clean checkout reproduces the manifest digests, shown by a Case that runs the procedure before the move is allowed.
3. **Enforcement preserved**: each legacy enforcement use (Engineering's interim judge `packages/kaal-engineering/13-source/controls/judge-run.mjs` and the callers of legacy scripts) stays wired until `kaal-controls check` replaces it in an Engineering Change.

## Out of scope

Other strategies (ratchet, drift, routing, actors), enforcement and wiring, running tests, SHARES itself, the legacy move, the Ship, tag and CI gates (referenced in `14-operations/release-readiness.md`), and publication. No WIRE is authorized by this PLAN.
