# C315 change

## Finding

Read on `origin/main` (2 Dec):

- `packages/kaal-testing/package.json` has `name: "kaal-testing"`, `version: "0.0.1"`, `private: false`, with 15 `exports` subpaths (`./acceptance`, `./run`, `./cases`, `./observe`, `./identity` and others). Ten sibling packages already carry `@kaihacksai/`; `kaal-core`, `kaal-review`, `kaal-graph`, `kaal-architecture`, `kaal-backlog`, `kaal-engineer-skill` do not (Core is the other capability named by the Owner; the others are not named and are not in this Change).
- 54 files outside `packages/kaal-testing` name the package with the bare specifier (`'kaal-testing'` or `'kaal-testing/<subpath>'`), counted by directory: `packages/kaal-change` 12, `packages/kaal-graph` 3, `packages/kaal-review` 3, `packages/kaal-core` 2, `packages/kaal-engineer-skill` 1, `packages/kaal-engineering` 1, `package-lock.json` 1, and the Engineering instance under `engineering/` about 31 (11 of them under `engineering/testing`). Two packages (`kaal-review`, `kaal-graph`) declare it in `devDependencies` (`"kaal-testing": "0.0.1"`), and the lock links `node_modules/kaal-testing` to `packages/kaal-testing` by workspace.
- Paths do not change: `packages/kaal-testing/...` (the folder), the `bin` command `kaal-testing`, and the workflow `controls-act.yml` that runs `node packages/kaal-testing/bin/kaal-testing.mjs` all name the folder and stay valid. Only the package name and the specifier change.
- C85 DO (#3361) edits the same `package.json` (it adds the `./interfaces` export) and is on hold; whichever lands second takes a SYNC.

## PLAN

1. The intent (`I57`): the Testing package is addressed by its scoped name everywhere, so it can be published as one of the `@kaihacksai/*` packages, and nothing resolves it by a name that the registry will not carry.
2. The requirement (`F188`):
   1. `packages/kaal-testing/package.json` has `name` `@kaihacksai/kaal-testing`; version, `files`, `exports` and `bin` are unchanged.
   2. No file in the repository outside `node_modules` imports, requires or declares the bare name `kaal-testing` or `kaal-testing/<subpath>` as a package. A path (`packages/kaal-testing/...`), the `bin` command name and prose are not package names and are not counted.
   3. `package-lock.json` has no `node_modules/kaal-testing` entry and has the scoped entry linked to `packages/kaal-testing`.
   4. Every moved consumer still resolves the same subpath: a Case imports each `exports` subpath through the scoped name and gets a function or object.
3. Cases (plain `.test.mjs` in their destination folders, the `C84` and `C87` precedent):
   - `T2188` (`testing/I57`, `F188`): each placed file equals its draft in `interface.md`.
   - `T2189` (`testing/F188.1`): the package name is `@kaihacksai/kaal-testing` and `version`, `exports`, `files` and `bin` equal their values at the base (read from a reference file that the Case names, so a change to them is a failure).
   - `T2190` (`testing/F188.2 to .4`): the repository scan finds no bare specifier, the lock names no unscoped entry, and each `exports` subpath loads through the scoped name. `KAAL_TESTING_ROOT` points the Case at a reference tree.
4. The DO, after this PLAN is reviewed and the design question is settled:
   1. Rename the package and regenerate the lock with `npm install --package-lock-only --ignore-scripts` (no registry fetch of the package itself: it is a workspace).
   2. Replace the specifier in every file the scan finds, in one mechanical pass per owner (see the question), with the file list in the evidence.
   3. Run `npm ci` and the Testing package tests, and the consumers' own tests that import the package.
   4. Place `I57`, `F188` and the three Cases.
5. The ACT, a normal Testing ACT after the DO: the observed RED of `T2189` and `T2190` on `main` and their GREEN on the collector.

## Boundary with the other capabilities

- **Testing** owns the package name, the Cases and its own files (`packages/kaal-testing`, `engineering/testing`).
- **Change, Core, Graph, Review, Engineer-skill, Engineering** own the consumer files in their packages; the Engineering instance owns its own Cases under `engineering/` (excluding `engineering/testing`).
- **Release** coordinates the order and owns anything about publication. No publication, version, workflow, WIRE or ruleset change here; `controls-act.yml` names the folder and is not touched.
- Core's own rename is Core's Change, not this one.

## Design questions

1. **How do the consumers move without turning main red?** Moving the name breaks every unscoped import at once, so the rename and all 54 consumer edits must reach `main` together, or the old specifier must keep resolving until the consumers are moved. Options: (a) one collector with the rename and the consumer edits, each capability owner adding its own sub-PR into that collector (the edits are mechanical, one line each), promoted as a single unit; (b) a transition alias, each consumer declaring `"kaal-testing": "npm:@kaihacksai/kaal-testing@0.0.1"` so the old specifier keeps working while each capability moves, with the alias removed later; (c) Testing edits every consumer file itself. Proposed: (a), because the edits are mechanical, each owner reviews its own files, and there is no alias to forget. (c) crosses capability ownership; (b) leaves a temporary state that the registry-readiness check will need to exclude. Release decides the order.
2. **The `engineering/` instance files** (about 31) belong to Engineering's instance, 11 of them to Testing's own content. Proposed: Testing moves its own 11 and Engineering moves the rest in its sub-PR.
3. **C85 (#3361).** It adds an `exports` entry in the same file. Proposed: this Change does not wait for it; the second to land takes a SYNC, and `T2189` compares `exports` to the base of its own branch.

## Residual risks, kept visible

- A scan for a bare specifier by text can miss a name built at run time or a Markdown snippet; it counts only `from`, `import(`, `require(` and JSON `dependencies`, `devDependencies` and `workspaces`, and says so.
- Until the first publication, nothing proves that the scoped name is available on the registry; that is Release's step, not this Change's.
