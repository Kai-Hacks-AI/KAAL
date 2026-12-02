# C315 interface

Drafts of the files the DO places under `engineering/testing/`. Each draft matches its placed file after the DO.

## Draft of I57.md

`````
---
id: testing/I57
title: The Testing package is addressed by its scoped name
---
# testing/I57 The Testing package is addressed by its scoped name

Contract: the Testing package carries the `@kaihacksai/` scope, like the other KAAL packages, and nothing in the repository resolves it by an unscoped name. The scope is a naming decision of the Owner; this contract does not publish or version anything.
`````

## Draft of F188.md

`````
---
id: testing/F188
title: kaal-testing carries the @kaihacksai scope
kind: functional
serves: [testing/I57]
---
# testing/F188 kaal-testing carries the @kaihacksai scope

1. `packages/kaal-testing/package.json` has `name` `@kaihacksai/kaal-testing`; `version`, `files`, `exports` and `bin` are unchanged.
2. No file in the repository outside `node_modules` imports, requires or declares the bare package name `kaal-testing` or `kaal-testing/<subpath>`. A path, the `bin` command name and prose are not package names.
3. `package-lock.json` has no `node_modules/kaal-testing` entry and has the scoped entry linked to `packages/kaal-testing`.
4. Every `exports` subpath loads through the scoped name, in the workspace and from a packed candidate.
5. A release candidate of the package, stamped `<version>-rc.N` in a clean copy and never committed, is packed, installed into an empty project outside the workspace with its dependencies resolved from the registry, every `exports` subpath loads and `kaal-testing run` gives GREEN on a trivial Case. Missing evidence is UNKNOWN, not GREEN.
6. Nothing is published, tagged or committed as a candidate.
`````
