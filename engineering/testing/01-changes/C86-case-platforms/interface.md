# C86 interface

Drafts of the files the DO places under `engineering/testing/`, following `packages/kaal-engineering/skills/kaal-engineering/references/package-layout.json`. Each draft matches its placed file after the DO.

## Draft of I54.md

`````
---
id: testing/I54
title: A Case declares the platforms it needs
---
# testing/I54 A Case declares the platforms it needs

Contract: which platforms a Case needs is stated by the Case as data, and what a Case does not state is not assumed to be narrower than all of them. A consumer that places runs reads the statement, lists the Cases that apply to a platform and finds out from the documents Testing produces where a run happened and which Cases did not apply to it. Testing declares and reports; it does not choose platforms, place lanes, skip a Case or say whether a run on one platform is enough. A platform is a name Testing does not interpret.
`````

## Draft of F182.md

`````
---
id: testing/F182
title: Case platforms declaration
kind: functional
serves: [testing/I54]
---
# testing/F182 Case platforms declaration

A Case file may export `platforms`, a non-empty list of platform names, each a non-empty string of lower-case letters and digits that Testing compares by equality and does not interpret. `readCase` reads the declaration as text, as it reads `tests`, and `collectCases` lists `platforms` on each Case: the declared list, or `null` when the Case declares none, which means every platform. A declaration that is empty, is not a list of such names, repeats a name or appears twice is a finding `invalid-platforms` of the file and the Case is listed with `platforms: null`, so that a doubtful declaration never narrows where a Case runs. Text that only looks like a declaration, in a comment or a string, is not one. Testing never skips or reorders a Case because of what it declares.
`````

## Draft of F183.md

`````
---
id: testing/F183
title: Cases that apply to a platform
kind: functional
serves: [testing/I54]
---
# testing/F183 Cases that apply to a platform

`kaal-testing/cases` exports `casesFor(cases, platform)`, pure, which returns the Cases of the list whose `platforms` is `null` or includes `platform`, in the order given. It does not change its input, does no I/O and gives equal output for equal input. It lists what applies and places nothing.
`````

## Draft of F184.md

`````
---
id: testing/F184
title: a report says where it ran
kind: functional
serves: [testing/I54]
---
# testing/F184 a report says where it ran

The `execution` of a run report (`kaal-testing/run-report@1`) states `platform`, the platform name of the run (Node's `process.platform`). `compareReports(base, head)` states `platforms: { base, head }`, each the platform its report states or `null` when it states none, so that a comparison of runs on different platforms says that it is one. Nothing else in either document changes.
`````

## Draft of F185.md

`````
---
id: testing/F185
title: an observation says what did not apply
kind: functional
serves: [testing/I54]
---
# testing/F185 an observation says what did not apply

When the run report states a platform, an observation leaves out of `observed` every Case that declares platforms without it, and lists it in `evidence.notApplicable` as `{ id, platforms }`; the Case's file not having been run is then not a reason for UNKNOWN. A Case that declares nothing, or declares the platform, is observed as before. A report that states no platform leaves every Case applicable, as before. A Case that does not apply is not UNKNOWN: UNKNOWN is what Testing could not show of a Case that should have been shown.
`````

## Draft of A65.md

`````
---
id: testing/A65
title: platforms
serves: [testing/F182, testing/F183, testing/F184, testing/F185]
---
# testing/A65 platforms

`lib/cases.mjs` reads the declaration with the same text reading as the `tests` list and gains `casesFor`, a pure filter; `readCase` and `collectCases` carry `platforms`. `lib/run.mjs` adds `platform` to the `execution` of the report and `platforms` to the result of `compareReports`; both are values the process already has. `lib/observe.mjs` takes the platform from the report it is given, and the Cases that do not apply from the Cases it is given, so it reads nothing else and runs nothing. No module learns an operating system by name, no module chooses where a Case runs, and the platform of a run is a fact in a document and never an input a caller can contradict. The package gains no export: `casesFor` joins the existing `./cases`.
`````
