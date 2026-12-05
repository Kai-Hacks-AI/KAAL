# PLAN - kaal-controls rc0: one judge command over a TESTS observation

## Why

Engineering judges TESTS results with an interim judge that lives in Engineering, so no other consumer can use it and nothing states what a verdict means. `kaal-controls` on main holds the legacy Controls, which is not the bootstrap scope. The bootstrap PLAN (#3792) fixed the direction: one consumer-owned detective control, verdicts `PASS`, `FAIL`, `UNKNOWN`. This Change makes that the first publishable scope, so rc.0 is coherent, verified and useful on its own.

## What

One command and one Skill, with no dependency on other KAAL packages:

```sh
node .kaal/kaal-controls/scripts/kaal-controls.mjs judge <rule.json> <report.json>
```

- **Rule** (consumer-owned JSON): the report schema it accepts (`kaal-tests/observer@1`) and the Case guids that must be `GREEN`.
- **Report**: read as plain JSON. CONTROLS never imports TESTS and never runs a test.
- **Verdict**, as one JSON line on stdout and as the exit code: `PASS` (0), `FAIL` (1), `UNKNOWN` (2), tool failure (3).
  - `PASS`: every required guid is `GREEN`, its execution `succeeded`, and `complete` is `true`.
  - `FAIL`: a required guid is `RED`.
  - `UNKNOWN`: everything else: report missing, unreadable or of another schema, a required guid absent or `UNKNOWN`, execution `failed` or `not-run`, or `complete` not `true`. `UNKNOWN` is never `PASS`.
- The verdict is evidence for the consumer. It enforces nothing: GUARDS decides what a boundary does with it.

## Where

`packages/kaal-controls`, in the package-standard layout (`02-changes`, `10-intent`, `11-requirements`, `13-source` in TypeScript built to `dist` by PACKAGES, `14-operations`). The legacy content is neither reused nor shipped by rc.0: `files` lists only the built Skill. Moving or retiring the legacy folders is a separate Change and needs the Owner's decision. `package.json` becomes `0.0.1-rc.0`, public, dist-tag `next`, by the DO.

## Test Cases

Through the packaged command only, in a clean fixture: a GREEN complete report gives `PASS`; a RED report gives `FAIL`; a missing file, a foreign schema, an incomplete report and a required guid absent each give `UNKNOWN`. A second Case checks that the package imports no KAAL package and reads no file the rule does not name. Cases check the verdict, never wording.

## Contracts to confirm before the DO

- **TESTS (in)**: the fields read are `schema`, `cases`, `execution` and `complete` of `kaal-tests/observer@1`, as on `kaal/engineering/kaal-tests`.
- **GUARDS (out)**: the exit codes and the one JSON line above (#3795, CHG1).
- **Engineering**: replaces its interim judge by this command in its own Change.

## Out of scope

Other strategies (ratchet, drift, routing, actors), enforcement, running tests, legacy Controls migration or retirement, the Ship, tag and CI gates (referenced in `14-operations/release-readiness.md`), and publication.

## CI check names

Every CI check this package contributes is named `KAAL controls - <specific name>`, for example `KAAL controls - judge verdicts`.
