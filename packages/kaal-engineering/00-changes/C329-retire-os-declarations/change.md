# C329 change

PLAN only. No DO, no Wiring, no workflow, ruleset or flag change, and no retirement is performed by this PLAN: the DO removes what the Cases below say must be gone, and each removal needs the Owner's go as a retirement.

## Baseline (verified on main, 3 Dec)

- `engineering/placement/os-need.json`: 50 Hosting test files, every entry `confidence: estimated` (C61 DO).
- `engineering/placement/02-requirements/F255-os-need-is-declared/{F255.md,T1923.test.mjs}`: T1923 requires the record to equal the Hosting test files.
- Hosting test files carry `// os-need: platforms=...` header lines (Hosting C293, promoted in #3647).
- The collector `kaal/engineering/os-need-hosting-app-pulls` holds the header amendment of F255 (#3619) with parked `T2100` to `T2104`; it has no DO. This Change supersedes it.
- No schedule runs the Cases on every platform: `ci.yml` selects lanes per platform.

## The design

1. **F278 supersedes F255.** The requirement is that no capability and no Engineering file declares a platform need, and that every KAAL Case executes on Windows, Linux and macOS.
2. **Retire the declarations (DO):** delete `os-need.json`, F255 and T1923, and ask Hosting (its own Change) to drop the `// os-need:` header lines; supersede T2100 to T2104 of the collector. Until Hosting's change lands, no new declaration is added anywhere.
3. **The execution plan is data Engineering owns:** `engineering/lanes/execution-plan.json` (`kaal-engineering/execution-plan@1`) names the platforms (`linux`, `macos`, `windows`) and `scope: every-case`. It names no file and no per-file subset. The Cron that runs it nightly is a Wiring, authorized separately, and is not part of this Change.
4. **RED and skipped on any platform are investigation signals,** reported by the nightly observation (Testing observes, Controls judges). This Change adds no judgement.

## Cases (permanent `.test.mjs`, planned RED until the DO)

- T2276: the platform-need record, F255 and T1923 are retired, and no discovery script of F255 exists.
- T2277: no Hosting test file carries an `os-need` header line.
- T2278: the execution plan exists with exactly the three platforms and `scope: every-case`, and names no file.

They sit in this Change's folder.

## What executed, and why the workflows were GREEN (verified 3 Dec on head 3e8aae7a)

The first version of this PLAN said the required Engineering check would run these Cases and go red. That was an assumption and it was wrong. `packages/kaal-engineering` is not in the root `workspaces`, so the Workspaces lane does not run it, and the Engineering job runs `engineering/cases/cases.test.mjs`, which scans only `engineering/<scope>/0n-*/`. The job logs of that head contain no T2276, T2277 or T2278. They were not executed, so the GREEN workflows say nothing about them. Run by hand (outside CI) T2276 to T2278 are RED as designed. The same holds for the 89 `.test.mjs` Cases under `packages/kaal-engineering`.

Unexpected GREEN, by the Owner's table: the cause is the last row, **Case not executed**. The improvement is to correct execution and observation, not to manufacture a RED and not to change a Case. It belongs to the nightly execution Change (C335) and to the ART-aware check; this Change adds no workflow.

## Declared execution plan versus observed execution

- **Declared:** `engineering/lanes/execution-plan.json` (T2278) says what Engineering intends: the three platforms and the scope every Case. It is a declaration and proves nothing about what ran.
- **Observed:** what Testing observed per platform: every Case that ran, and every RED, skipped and missing result. Acceptance of "every Case runs on every platform" rests on that observation, never on the plan. A platform with no observation, or a Case with no result on a platform, is UNKNOWN. This is pinned by C335's coverage Cases, not here.

## Not in this Change

The Cron or any workflow, ruleset or flag; Hosting's header removal (Hosting's Change); the unblocking of Hosting C219's SYNC #3745 (it keeps its own route); any judgement on RED or skipped results.
