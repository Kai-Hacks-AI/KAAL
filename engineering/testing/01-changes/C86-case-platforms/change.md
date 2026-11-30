# C86 change

## Finding

The OS-need trial (read-only, 30 Nov, `/mnt/project-files/testing/os-need-per-case-trial.md`): only `ci.yml` uses macOS and Windows; about a third of Hosting's files, all of Acceptance and Guard's outer tests need a real operating system, and about two thirds of the Hosting and Guard time spent on Windows and macOS looks OS-independent, but "looks" is a reading of file shape. Hosting's portability test has a per-Case `applicability.platforms` and only four declarations use it; nothing declares "needs Windows" or "needs macOS", so the need is assumed. The trial names Testing's follow-up: a per-Case OS-need declaration (`platforms` data on the Case, default all), plus the evidence that a Linux-only run found nothing the three-OS run found.

What `main` has (read 30 Nov): `readCase` reads `id` and `tests` from a Case file as text; `collectCases` lists `{ id, file, tests, parked }`; a run report's `execution` has `complete`, `timeoutMs`, `node`, `files` and `problems` and no platform; `compareReports(base, head)` lists changed, added and removed results with provisional marks and says nothing of where either run happened; `observeCases` reads `report.execution.files` and marks a Case whose file was not run UNKNOWN (`the file was not run`).

## PLAN

1. The declaration (`I54`, `F182`): a Case file may export `platforms`, a non-empty list of platform names. A name is an opaque non-empty string of lower-case letters and digits, compared by equality with a platform name, and Testing knows none (Node's `process.platform` names are what a producer will write, and Testing assumes no list). `readCase` reads it as text, like `tests`. `collectCases` lists `platforms` for each Case: the declared list, or `null` when the Case declares none, which means all. An invalid declaration (empty, not a list of such names, declared twice) is a finding `invalid-platforms` and the Case is listed with `platforms: null`, the safe side: it runs everywhere. A Case is never skipped by Testing because of what it declares.
2. Which Cases apply (`F183`): `casesFor(cases, platform)` in `kaal-testing/cases`, pure, returns the Cases whose `platforms` is `null` or includes `platform`, in the order given. It lists and places nothing.
3. A report says where it ran (`F184`): the run report's `execution` gains `platform`, the `process.platform` of the run. `compareReports` gains `platforms: { base, head }`, taken from the two reports (`null` for a report that states none), so a consumer comparing a Linux run with a Windows run of the same files can see that it did, and the comparison's `changed` is what the other platform found. Nothing else in either document changes.
4. An observation says what did not apply (`F185`): when the report states a platform, a Case that declares platforms without it is not applicable: it is left out of `observed` and listed in `evidence.notApplicable` as `{ id, platforms }`, and its file not having been run is not a reason for UNKNOWN. A Case that declares nothing, or declares the platform, is observed as today. A report that states no platform leaves every Case applicable, as today.
5. Cases `testing/T433` to `testing/T437`, plain `.test.mjs` in their destination folders (the `C84` precedent), RED on this tree and GREEN in place in the DO:
   - `T433` (`testing/I54`, `F182` to `F185`, `A65`): each placed file equals its draft in `interface.md`.
   - `T434` (`testing/F182`): `readCase` and `collectCases` give the declared list; a Case with none has `null`; an empty list, a list of non-names, a duplicated name and two declarations are each a finding `invalid-platforms` with `platforms: null`; a `platforms` in a comment or a string is not a declaration.
   - `T435` (`testing/F183`): `casesFor` keeps the Cases that declare nothing or declare the platform, keeps their order, changes nothing it was given and is equal for equal input.
   - `T436` (`testing/F184`): `runCases` on a fixture gives `execution.platform` equal to `process.platform`; `compareReports` of two reports gives `platforms: { base, head }` and `null` for a report with none; nothing else of the report or the comparison differs from today.
   - `T437` (`testing/F185`): on a report that states `linux`, a Case declaring only `win32` is not in `observed` and is in `evidence.notApplicable`, and the others are observed as before; on a report with no platform every Case is observed; on a report of `win32` the Case is observed.
6. Evidence: all five RED on this tree; GREEN against a throwaway reference outside the repository, with mutants.

## Boundary with the other capabilities

- **Testing** owns the declaration form, the list of Cases that apply, and the platform fact in its documents. It does not decide which platforms matter, where a Case runs or whether a run on one platform is enough.
- **Engineering** places the operating-system matrix from the declarations and runs the Linux-only trial (the trial's follow-up owner). The trial's evidence, that a Linux-only run found nothing the three-platform history found, is a comparison of reports that this Change makes possible and Engineering performs.
- **Release** owns how often the operating-system lanes run, the path filter, the nightly backstop and which routes may skip them. Nothing here changes a lane, a gate or a route.
- **Hosting** keeps its portability facts table and its four `applicability.platforms` declarations; moving them to the Case form is Hosting's later and separate choice. This Change does not touch Hosting.

## Design questions

1. **Platform names.** Opaque strings, compared by equality (the `C84` identity precedent), so Testing assumes no list of operating systems. The alternative, a fixed list (`linux`, `darwin`, `win32`), is simpler to read and wrong the day a runner is FreeBSD or an architecture matters. Proposed: opaque.
2. **Architecture and runner.** `platforms` is the operating system only. A second declaration for architecture or Node version is not here; the trial found no need.
3. **Where a not-applicable Case goes.** Out of `observed` and into `evidence.notApplicable`, not UNKNOWN: UNKNOWN means Testing could not show something it should have, and a Case that does not apply is not that. Proposed. A consumer that wants every Case in one map reads both.
4. **`collectCases` field.** A new `platforms` on each listed Case. `C85` adds `fingerprint` to the same entries and the same module; the second of the two to land takes a SYNC.

## Residual risks, kept visible

- A declaration is a claim by the Case's author. Nothing here checks that a Case that declares `linux` really is OS-independent of Windows; that is what comparing a Linux-only run with a three-platform history is for, and it is the consumer's trial.
- The trial's savings estimate is low confidence (no per-file timings) and none of it is established here.
