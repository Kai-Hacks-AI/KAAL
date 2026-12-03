# C335 change

PLAN only. No DO and no activation: a workflow placed under `.github/workflows/` is active, so activation is a separate WIRE with its own Owner go. The DO places the workflow only as a template beside the other wiring templates.

## Baseline (verified 3 Dec)

- CI executes Cases in three places: the Hosting lane per OS, the Workspaces lane (ten workspaces on Linux), and `engineering/cases/cases.test.mjs` over `engineering/<scope>/0n-*/` on Linux. `packages/kaal-engineering` is not a workspace, so its 89 `.test.mjs` Cases (and the parked `.red.mjs` files) execute nowhere; the C329 and C332 PLAN Cases are among them (that is why their workflows were GREEN: Case not executed).
- Only `branching-audit.yml` and `codeql.yml` have a schedule; no job runs a Case on a schedule or on macOS and Windows beyond the Hosting and Acceptance lanes.

## The design (the same concept as every KAAL Control)

1. **A detective Control, Verify Platform Coverage.** It answers whether every KAAL Case was observed on every configured platform, for the same revision and run, with intact observations. Engineering owns it as consumer configuration of Controls' judgement; its record (`engineering/CTL4`, Engineering's own sequence) sits with the other Engineering Controls in `engineering/14-operations/controls/`.
2. **Cron triggers Guard, and only Guard.** The schedule starts `kaal-guard`; Guard wires the Control; the Control utilizes Testing. The workflow never starts Testing itself and never calls Guard afterwards.
3. **Two Guard checks, one executable.** `engineering/14-operations/controls/platform-coverage.mjs` has two modes, each declared as its own Guard check: `Platform-Observation` (`.kaal/config/guard/Platform-Observation.md`) runs on one platform and utilizes Testing to execute and observe the Cases there, writing the observation for the revision and run; `Platform-Coverage` (`.kaal/config/guard/Platform-Coverage.md`) judges the observations of all platforms. The same executable runs by hand, on hook, in CI and from Cron.
4. **One authoritative platform configuration.** `engineering/14-operations/controls/platform-coverage.json` (`kaal-engineering/platform-coverage@1`) lists each platform with its runner (linux/ubuntu-latest, macos/macos-latest, windows/windows-latest) and `scope: every-case`. The Control reads it, and the workflow template derives its matrix from it (a step reads the file and passes the platforms on); neither the template nor the Control holds a platform list of its own.
5. **Coverage compares against the expected Cases, not against what was observed.** The expected catalog is the one Testing reports for the revision (its discovery of every Case), read independently of the observations. A Case that is in the catalog and missing from every platform's observation is UNKNOWN: a Case omitted on all platforms is detected, which a union of the observations could never do.
6. **Observations are Testing's,** in the shape hold Act already consumes (`observed`, `evidence.revision`, `evidence.catalog`, `evidence.execution`), validated by the existing `observationOf`. Coverage requires intact observations of the same revision and run. PASS only when every platform's observation is intact and every Case of the expected catalog has a GREEN result on every platform. When coverage is complete but a Case is RED on any platform, the verdict is REPORT naming the RED Cases per platform: coverage never disguises RED as PASS. A missing or non-intact observation, another revision or run, or a Case missing or skipped on a platform is UNKNOWN. Whether a RED is authorized is Controls' (ART) judgement, not this Control's; this Control only refuses to hide it.
7. **Declared plan versus observed execution:** the configuration declares what Engineering intends (C329 points here, not at a file of its own); the observations are the evidence; acceptance reads only the observations.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO; not executed by CI today, see C329)

- T2306: the platform configuration lists linux, macos and windows each with a runner and `scope: every-case`; Guard declares both checks (`Platform-Observation` and `Platform-Coverage`, `type: Guard/Check`, running the executable in CI); the executable exists.
- T2307: the Control answers PASS for intact observations of the same revision and run that cover every Case of the expected catalog on the three platforms (and REPORT, naming the Cases, when coverage is complete but a Case is RED), and UNKNOWN for a platform without observation, an observation that is not intact, a revision or run that differs, a Case missing or skipped on a platform, and a Case of the expected catalog omitted on all platforms.
- T2308: the nightly workflow template triggers on schedule and manual dispatch only, runs only `kaal-guard run --check Platform-Observation` per platform and `kaal-guard run --check Platform-Coverage` after, never starts Testing directly, holds no literal platform or runner list (the matrix comes from the platform configuration), has read-only contents permission and no secret, and is not installed under `.github/workflows/`.

## Not in this Change

Activation (the WIRE), any ruleset or required check, a change to Testing or to the Hosting lane, the judgement of RED, retiring OS declarations (C329). The sweep of existing Guard, station and Control setups is reported separately and any Change it proposes is its own.
