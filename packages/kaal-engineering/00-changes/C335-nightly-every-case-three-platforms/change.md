# C335 change

PLAN only. No DO and no activation: a workflow placed under `.github/workflows/` is active, so activation is a separate WIRE with its own Owner go. The DO places the workflow only as a template beside the other wiring templates.

## Baseline (verified 3 Dec)

- CI executes Cases in three places: the Hosting lane per OS, the Workspaces lane (ten workspaces on Linux), and `engineering/cases/cases.test.mjs` over `engineering/<scope>/0n-*/` on Linux. `packages/kaal-engineering` is not a workspace, so its 89 `.test.mjs` Cases (and the parked `.red.mjs` files) execute nowhere; the C329 and C332 PLAN Cases are among them (that is why their workflows were GREEN: Case not executed).
- Only `branching-audit.yml` and `codeql.yml` have a schedule; no job runs a Case on a schedule or on macOS and Windows beyond the Hosting and Acceptance lanes.

## The design (the same concept as every KAAL Control)

1. **A detective Control, Verify Platform Coverage.** It answers whether every KAAL Case was observed on every configured platform, for the same revision and run, with intact observations. Engineering owns it (a delivery-specific Control); its record sits with the other release Controls (its CTL number is allocated by Core), as a detective Control that is not required.
2. **One executable, every way of running it.** `engineering/controls/platform-coverage.mjs` takes the consumer setup and a folder of per-platform observations and prints the verdict. The same executable runs by hand, in the pre-push hook, in CI and from Cron; what differs is only who starts it.
3. **Guard wires it; Cron triggers Guard.** The check is declared for Guard in `.kaal/config/guard/Platform-Coverage.md` (`type: Guard/Check`, like Branching-audit and the others). The nightly workflow is the pattern of `branching-audit.yml`: a schedule starts the platform jobs, and `kaal-guard run --check Platform-Coverage` judges what they observed. Guard's `verify` sees that a workflow declares the check. The workflow is a template here (below); installing it is the WIRE.
4. **Scope and platforms are the consumer's setup:** `engineering/14-operations/controls/platform-coverage.json` (`kaal-engineering/platform-coverage@1`: `platforms` linux, macos, windows and `scope: every-case`), read by the Control; the Guard declaration says how it runs. No second list of platforms exists.
5. **Testing executes and observes; nothing parallel is built.** The per-platform observation is Testing's, in the shape hold Act already consumes (`observed` states, `evidence.revision`, `evidence.catalog`, `evidence.execution`). The catalog of Cases is the one Testing's observation reports, not a new discovery script, and the integrity check is the existing `observationOf`. The Control adds only the comparison across platforms.
6. **Coverage requires intact observations of the same revision and run.** An observation that is missing, not intact, of another revision or of another run is UNKNOWN. PASS only when each platform's observation is intact and every Case has a GREEN or RED result on every platform; a Case missing or skipped on a platform is UNKNOWN. RED is reported as an investigation signal and judged by Controls (ART), not here.
7. **Declared plan versus observed execution:** the setup file declares what Engineering intends (C329); the observations are the evidence; acceptance reads only the observations.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO; not executed by CI today, see C329)

- T2306: the consumer setup names exactly linux, macos and windows with scope every-case, the Guard declaration `Platform-Coverage.md` is a `Guard/Check` that runs the Control executable and runs in CI, and the executable exists.
- T2307: the Control answers PASS for intact observations of the same revision and run that cover every Case on the three platforms (a RED is reported as a signal), and UNKNOWN for a platform without observation, an observation that is not intact, a revision or run that differs, and a Case missing or skipped on a platform.
- T2308: the nightly workflow template triggers on schedule and manual dispatch only, runs Testing on exactly the three platforms, ends with `kaal-guard run --check Platform-Coverage`, has read-only contents permission and no secret, and is not installed under `.github/workflows/`.

## Not in this Change

Activation (the WIRE), any ruleset or required check, a change to Testing or to the Hosting lane, the judgement of RED, retiring OS declarations (C329). The sweep of existing Guard, station and Control setups is reported separately and any Change it proposes is its own.
