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

They sit in this Change's folder. The required Engineering check walks the package and runs them, so this PLAN's PR is red by design until the ART-aware check of the transition (C324, #3731) exists; the PR is not to merge before that.

## Not in this Change

The Cron or any workflow, ruleset or flag; Hosting's header removal (Hosting's Change); the unblocking of Hosting C219's SYNC #3745 (it keeps its own route); any judgement on RED or skipped results.
