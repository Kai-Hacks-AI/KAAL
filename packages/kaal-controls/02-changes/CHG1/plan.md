# PLAN - kaal-controls rc0: one check command over a TESTS observation

## Why

Engineering judges TESTS results with an interim judge that lives in Engineering, so no other consumer can use it and nothing states what a verdict means. The bootstrap PLAN (#3792) fixed the direction: one consumer-owned detective control with verdicts `PASS`, `FAIL`, `UNKNOWN`. This Change makes that the first publishable scope, so rc.0 is coherent, verified and useful on its own.

## What

One command and one Skill, in the package-standard layout:

```sh
kaal-controls detect required <rule.json> <report.json>
```

Command vocabulary (Owner and CPO, 7 Dec): an individual control is invoked by its type, `direct <name>`, `prevent <name>`, `detect <name>` or `correct <name>`; `check <name>` is reserved for predefined composed control strategies (`debt`, and later ratchet, drift, soak). TESTS keeps `verify`. This Change delivers the command and its first control, `required`: a detective primitive, the Case guids that must be `GREEN`, judged by `detect` against the consumer's rule and the Observer report. Strategies reuse it; they are their own Changes (CHG3 `check debt`).

- **Rule** (consumer-owned JSON): the accepted report schema (`kaal-tests/observer@1`) and the Case guids that must be `GREEN`.
- **Report**: read as plain JSON. CONTROLS never runs a test and never imports TESTS.
- **Verdict** ([REQ1](11-requirements/REQ1.md) to [REQ3](11-requirements/REQ3.md)):
  - `PASS`: every required guid is `GREEN`, its execution `succeeded`, and `complete` is `true`.
  - `FAIL`: a required guid reported `RED` with its execution `succeeded` is an established failure and gives `FAIL`, whatever else is unusable (unrelated missing or `UNKNOWN` evidence, an incomplete run); this is the same precedence as the `debt` strategy. A `RED` beside a failed execution of the same Case is not established and is `UNKNOWN`.
  - `UNKNOWN`: everything else, including a missing, unreadable or foreign report and an absent or `UNKNOWN` guid. Invalid or incomplete evidence never gives a conclusive verdict.
- **Result** ([REQ4](11-requirements/REQ4.md)): the SHARES result and exit code, built with the SHARES library, as the SHARES contract defines them (PLAN #3993 and its amendment #4006). CONTROLS restates none of the contract's vocabulary or exit-code mapping: it only supplies its evidence outcomes `PASS`, `FAIL` or `UNKNOWN` and, per required Case, what was found in the opaque `detail`. **The DO waits on the SHARES DO**; there is no temporary local implementation.
- **Decisions come from KAAL content and the declared rule** ([REQ6](11-requirements/REQ6.md)): no pull request metadata, branch, working directory or Git state.
- **No enforcement.** CONTROLS does not decide what a boundary does with a verdict. Engineering owns wiring and enforcement and may wire `check` directly at any station or through GUARDS. GUARDS captures the result as SHARES defines it, without interpreting CONTROLS semantics.

## Where

`packages/kaal-controls`: `02-changes/CHG1` holds the intent, requirements, gaps and Cases below; `13-source` is TypeScript built to `dist` by PACKAGES; `14-operations` holds the release readiness record. `@kaihacksai/kaal-shares` is a runtime dependency. The only foundational KAAL dependencies permitted are HOSTS and SHARES, and no other KAAL package is imported; no other KAAL capability package is imported, and nothing is OS-specific or uses Git or GitHub directly ([REQ5](11-requirements/REQ5.md)). File and platform access goes through HOSTS. `package.json` declares the `kaal-controls` bin, becomes `0.0.1-rc.0`, public, dist-tag `next`, by the DO, and `files` lists only the built Skill.

## Enduring requirements, gaps and Cases

[10-intent](10-intent/intent.md) and REQ1 to REQ7 are written as they hold after the Change. [gaps/](gaps/) GAP1 to GAP7 state current (main) against target, one per requirement. Each requirement has an executable target Case in [11-requirements/test-cases](11-requirements/test-cases/) that reaches CONTROLS only through the built command. All seven are RED today because the command does not exist (REQ6 included: it asserts a `PASS` first). Each gap has its own Case in `gaps/` that verifies the delta independently, on its own fixture; it never executes the target Cases. A gap is open while its own Case is RED.

## Blocks (supplier needs)

[blocks/](blocks/) states what CONTROLS needs from SHARES, one block per need, each with a change Case that reads the supplier's `kaal-tests/observer@1` report (`KAAL_OBSERVER_REPORT`) and never inspects the SHARES package: BLK1 is SHARES's Case TC302 (guid `2380de1b-e90c-4dbf-bbf2-f761082c26be`), BLK2 is SHARES's Case TC308 (guid `1ee08847-558a-4328-ad90-83e79bc1dc1e`, RED until the SHARES DO), so it is UNKNOWN until observed. Missing, incomplete or unobserved evidence is UNKNOWN (a skipped Case), never RED or GREEN. BLK1 the `kaal-shares/result@1` library (`createResult`, `serialize`, `exitCodeOf`), BLK2 the mandatory `help` facility, BLK3 the packaged `kaal-controls` bin from PACKAGES (PACKAGES Case TC2, guid `1b38d485-293b-4a9c-9e02-ae21ea1ba3b8`, verifies its REQ2: the public entry is the package.json `bin`). The CHG1 DO stays blocked until all block Cases are GREEN. CI checks this package contributes are named `KAAL controls - <specific name>`, for example `KAAL controls - check verdicts`.

## Legacy Controls: a separate Change

CHG1 deletes, moves and rewires nothing, and existing enforcement stays on its present wiring. A separate Change (CHG2, planned after CHG1 merges) moves the legacy content out of `packages/kaal-controls`. Before any move it must record:

1. **The exact recoverable snapshot**: the main commit sha of the legacy tree and an annotated tag naming it, plus a manifest of the paths and their digests.
2. **A verified recovery procedure**: restoring the tree from that tag into a clean checkout reproduces the manifest digests, shown by a Case that runs the procedure before the move is allowed.
3. **Enforcement preserved**: each legacy enforcement use (Engineering's interim judge `packages/kaal-engineering/13-source/controls/judge-run.mjs` and the callers of legacy scripts) stays wired until `kaal-controls check` replaces it in an Engineering Change.

## Out of scope

Other strategies (ratchet, drift, routing, actors), enforcement and wiring, running tests, SHARES itself, the legacy move, the Ship, tag and CI gates (referenced in `14-operations/release-readiness.md`), and publication. No WIRE is authorized by this PLAN.
