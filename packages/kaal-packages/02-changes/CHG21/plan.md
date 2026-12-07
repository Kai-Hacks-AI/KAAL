# PLAN - CHG21, the PACKAGES suite stops repeating work

## Intent

Kai (12-07) asked for the PACKAGES testing to be optimised after measuring it. A manual serial run of the 33 Case files that run on main (evidence: `/mnt/project-files/packages/chg21/per-file-durations-2026-12-07.tsv`) took 1,629 s (27 min). The measurement shows where the time goes.

| Cause | Measured | Remedy |
| --- | --- | --- |
| Every Case that calls `setup` copies the package, runs `npm ci`, `npm pack` and installs the tool itself, in its own process: 24 of the files. A file with a single Case still pays about 45 s. | 10+ files at 45 to 60 s, and the heavy files repeat it per test | Build and pack the tool once per run with the test runner's own global setup (`node --test --test-global-setup`, Node 24) and hand the tarball to every Case through the environment. |
| `verifyTarball` starts `tar -xOf` once per selected file (backlog item 1 of the 12-07 evaluation). | The Ship and Confirm Cases (C8 G1 135 s, G2 271 s, C10 GAP1 273 s, GAP2 183 s) repeat Pick and Pack many times | Read the tarball in one pass. |
| No Case says whether it is cheap. 12 files take under 1 s and 6 more under 10 s, yet a change must run all 33. | 1,629 s for every change | One declaration classifies each file fast or slow, and the fast set runs on its own. |

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-tool-built-once.md) | Each Case file builds and packs the tool. | The runner's global setup (`11-requirements/suite-setup.mjs`, run once by `node --test --test-global-setup`) builds and packs the tool once, publishes the tarball as `KAAL_PACKAGES_TOOL_TARBALL` and removes it in its teardown. A Case that finds the variable uses the tarball as it is: no `npm ci`, no `npm pack` of the package. A single file run without the setup builds its own, as today. |
| [GAP2](gaps/GAP2-tarball-read-once.md) | Pack starts `tar` once per selected file. | Pack starts `tar` a fixed small number of times, however many files the package selects, and the checks it makes (paths, sizes, integrity) stay. |
| [GAP3](gaps/GAP3-cases-classified.md) | No Case is classified. | `11-requirements/suite.json` lists every Case file once as fast or slow, a fast file does not import the build fixture, and `npm run test:fast` runs the fast set. |

Change Cases: [TC51](gaps/GAP1-tool-built-once.case.test.mjs), [TC52](gaps/GAP2-tarball-read-once.case.test.mjs) and [TC53](gaps/GAP3-cases-classified.case.test.mjs). Permanent target Case: [T19](../../11-requirements/T19-suite-speed.test.mjs) (TC54, REQ22). All are executable and RED until the DO.

## Scope

PLAN only. The DO changes the fixture (`fixtures/pick-pack.mjs`) to honour the prepared tarball, `pack.mjs` `verifyTarball` to one extraction, adds `suite.json` and the `test` scripts, and sets CI to run `node --test --test-global-setup=11-requirements/suite-setup.mjs`, the fast set first. This is the framework's standard mechanism (verified on Node 24: the environment the setup sets reaches every file process, and the teardown runs at the end), so there is no home-made cache or prepare script. The DO does not change what any Case asserts. Where the slow set runs (CI, nightly, a computer) is decided by the measured times and the project's rule on long runs, not by this Change. Concurrency across files (`node --test` runs files in parallel by default) is left as the runner does it. No WIRE, publication, permission or ruleset change.

## Order

CHG21 is independent of the TypeScript move and of the CHG20 amendment. Its DO should land before the TypeScript DO, so that the move is checked against a fast suite and the suite is not converted twice in a slow shape.

## Open question for the CPO

All 20 change Case files of finished Changes (C4 to C14, CHG18) still run, 7 of them duplicate a requirement Case (about 530 s), and by the truth model a change Case dies with its Change. Retiring them is not part of this PLAN, because it removes evidence and needs its own decision: which of them are promoted to permanent Cases (the C4 standard checks and the Observer-report readers are cheap and look like conformance) and which are deleted. Measured effect of retiring only the 7 duplicates: the serial run falls from about 27 to about 18 minutes.
