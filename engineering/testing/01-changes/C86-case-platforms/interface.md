# C86 interface

Drafts of the files the DO places under `engineering/testing/`, following `packages/kaal-engineering/skills/kaal-engineering/references/package-layout.json`. Each draft matches its placed file after the DO.

## Draft of I54.md

`````
---
id: testing/I54
title: A run report says where it ran
---
# testing/I54 A run report says where it ran

Contract: a Test Case is OS agnostic and declares no platform, except Hosting's own, which Hosting owns. Testing does not choose, scope or skip Cases by platform. What Testing states is a fact: the documents it produces say on which platform a run happened, so a consumer comparing runs from different platforms can see that it does. A platform is a name Testing does not interpret.
`````

## Draft of F182.md

Withdrawn in Amendment 1: the DO removes F182.md and its Cases; no placed file remains.

## Draft of F183.md

Withdrawn in Amendment 1: the DO removes F183.md and its Cases; no placed file remains.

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

Withdrawn in Amendment 1: the DO removes F185.md and its Cases; no placed file remains.

## Draft of A65.md

`````
---
id: testing/A65
title: platform of a run
serves: [testing/F184]
---
# testing/A65 platform of a run

`lib/run.mjs` adds `platform` to the `execution` of the report and `platforms` to the result of `compareReports`; both are values the process already has until Hosting supplies the platform, after which the value is read through Hosting. No module learns an operating system by name, no module scopes, filters or skips a Case by platform, and the platform of a run is a fact in a document, never an input a caller can contradict. The package gains no export.
`````

