# C87 interface

Drafts of the files the DO places under `engineering/testing/`. Each draft matches its placed file after the DO.

## Draft of I55.md

`````
---
id: testing/I55
title: Coverage tooling resolves glob outside the advisory range
---
# testing/I55 Coverage tooling resolves glob outside the advisory range

Contract: the coverage tooling Testing depends on resolves no `glob` inside a known advisory range, and the lock file is the evidence of what resolves. The range is data in the Case that checks it; a later advisory is a later Change.
`````

## Draft of F186.md

`````
---
id: testing/F186
title: lock resolves glob outside the advisory range
kind: functional
serves: [testing/I55]
---
# testing/F186 lock resolves glob outside the advisory range

In `package-lock.json` every `glob` entry has a version below `13.0.5` or above `14.0.5`. Every `minimatch` entry that a `glob` entry resolves to satisfies the range that `glob` declares for `minimatch`. The root `package.json` `overrides` for `glob` and `minimatch`, where present, name versions that are themselves outside the advisory range and not below what the resolved `glob` declares. The check compares plain `x.y.z` versions and treats any other form as unknown, which fails it.
`````
