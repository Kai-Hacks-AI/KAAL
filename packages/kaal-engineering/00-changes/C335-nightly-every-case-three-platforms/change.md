# C335 change

PLAN only. No DO and no activation: a workflow placed under `.github/workflows/` is active, so activation is a separate WIRE with its own Owner go. The DO places the workflow only as a template beside the other wiring templates.

## Baseline (verified 3 Dec)

- CI executes Cases in three places: the Hosting lane per OS, the Workspaces lane (ten workspaces on Linux), and `engineering/cases/cases.test.mjs` over `engineering/<scope>/0n-*/` on Linux. `packages/kaal-engineering` is not a workspace, so its 89 `.test.mjs` Cases (and the parked `.red.mjs` files) execute nowhere; the C329 and C332 PLAN Cases are among them (that is why their workflows were GREEN: Case not executed).
- Only `branching-audit.yml` and `codeql.yml` have a schedule; no job runs a Case on a schedule or on macOS and Windows beyond the Hosting and Acceptance lanes.

## The design

1. **The catalog of every Case is discovered from content.** `engineering/lanes/catalog.mjs` walks the tree and lists every Case file (`T<n>.test.mjs` and the parked `T<n>.red.mjs`) of every capability, with its id and whether it is parked. No list of files is maintained by hand and no package is skipped.
2. **Testing executes and observes** every catalogued Case on each platform and writes one observation per platform. Testing's run is used as it is; this Change adds no runner and no judgement.
3. **Coverage is established from the observation, never from the plan.** `engineering/lanes/coverage.mjs` takes the catalog and the observations of the three platforms and reports per platform the executed, RED, skipped and missing Cases. The verdict is PASS only when every catalogued Case has an observed GREEN or RED result on every platform; a platform without an observation, a missing Case, a skipped Case or a Case that did not run to its assertion makes it UNKNOWN. RED is reported as an investigation signal; whether a RED is acceptable is Controls' ART judgement, not this script's.
4. **The nightly workflow is a template** `engineering/release-management/05-src/wiring/workflows/nightly-cases.yml` (beside the other wiring templates): `schedule` and `workflow_dispatch` only, a matrix of `ubuntu-latest`, `macos-latest` and `windows-latest`, `contents: read` only, no secret, one observation artifact per platform and a final job that runs the coverage script. It is not installed here.
5. **Declared plan versus observed execution:** `execution-plan.json` (C329) is the declaration; the observation is the evidence; acceptance reads only the observation.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO; not executed by CI today, see C329)

- T2306: `catalog.mjs` lists every Case file of every capability, including those under `packages/kaal-engineering`, with parked ones marked, and names a Case file that cannot be read.
- T2307: `coverage.mjs` answers UNKNOWN for a platform with no observation, a missing Case or a skipped Case, PASS only when every Case has a GREEN or RED result on all three platforms, and reports RED as a signal.
- T2308: the workflow template exists, runs on schedule and manual dispatch only, over exactly the three platforms, with read-only contents permission and no secret, and is not under `.github/workflows/`.

## Not in this Change

Activation (the WIRE), any ruleset or required check, a change to Testing or to the Hosting lane, the judgement of RED, retiring OS declarations (C329).
