# C315 change

## Finding

Read on `origin/main` (2 Dec):

- `packages/kaal-testing/package.json` has `name: "kaal-testing"`, `version: "0.0.1"`, `private: false`, with 15 `exports` subpaths (`./acceptance`, `./run`, `./cases`, `./observe`, `./identity` and others). Ten sibling packages already carry `@kaihacksai/`; `kaal-core`, `kaal-review`, `kaal-graph`, `kaal-architecture`, `kaal-backlog`, `kaal-engineer-skill` do not (Core is the other capability named by the Owner; the others are not named and are not in this Change).
- 54 files outside `packages/kaal-testing` name the package with the bare specifier (`'kaal-testing'` or `'kaal-testing/<subpath>'`), counted by directory: `packages/kaal-change` 12, `packages/kaal-graph` 3, `packages/kaal-review` 3, `packages/kaal-core` 2, `packages/kaal-engineer-skill` 1, `packages/kaal-engineering` 1, `package-lock.json` 1, and the Engineering instance under `engineering/` about 31 (11 of them under `engineering/testing`). Two packages (`kaal-review`, `kaal-graph`) declare it in `devDependencies` (`"kaal-testing": "0.0.1"`), and the lock links `node_modules/kaal-testing` to `packages/kaal-testing` by workspace.
- Paths do not change: `packages/kaal-testing/...` (the folder), the `bin` command `kaal-testing`, and the workflow `controls-act.yml` that runs `node packages/kaal-testing/bin/kaal-testing.mjs` all name the folder and stay valid. Only the package name and the specifier change.
- Read on npmjs (read only): `@kaihacksai/kaal-testing` is not there (404); `@kaihacksai/kaal-hosting` has `0.0.1` and `0.0.0-stage`, and `0.0.1` is the runtime dependency of Testing (`dependencies`: `c8` and `@kaihacksai/kaal-hosting` `0.0.1`).
- `package.json` `scripts.pretest` names `-w kaal-core`, which moves with Core's own rename (core/C314); `devDependencies` name three unscoped KAAL packages that are not part of this Change.
- C85 DO (#3361) edits the same `package.json` (it adds the `./interfaces` export) and is on hold; whichever lands second takes a SYNC.

## PLAN

1. The intent (`I57`): the Testing package is addressed by its scoped name everywhere, so it can be published as one of the `@kaihacksai/*` packages, and nothing resolves it by a name that the registry will not carry.
2. The requirement (`F188`):
   1. `packages/kaal-testing/package.json` has `name` `@kaihacksai/kaal-testing`; version, `files`, `exports` and `bin` are unchanged.
   2. No file in the repository outside `node_modules` imports, requires or declares the bare name `kaal-testing` or `kaal-testing/<subpath>` as a package. A path (`packages/kaal-testing/...`), the `bin` command name and prose are not package names and are not counted.
   3. `package-lock.json` has no `node_modules/kaal-testing` entry and has the scoped entry linked to `packages/kaal-testing`.
   4. Every `exports` subpath loads through the scoped name, in the workspace and from a packed candidate.
   5. **Independent consumption of a release candidate.** From a clean copy of the package with the version stamped `<version>-rc.N` (stamped in the copy, never committed, as release/C313 step 2), `npm pack` gives a tarball whose file list is the `files` of the package. Installed into an empty project outside the workspace, with its declared dependencies resolved from the registry, every `exports` subpath loads and `kaal-testing run` on one trivial Case gives GREEN. Missing evidence (the registry cannot be reached, a dependency is not published) is UNKNOWN, never GREEN.
   6. Nothing is published, tagged or committed as a candidate by this Change or its Cases.
3. Cases (plain `.test.mjs` in their destination folders, the `C84` and `C87` precedent):
   - `T2188` (`testing/I57`, `F188`): each placed file equals its draft in `interface.md`.
   - `T2189` (`testing/F188.1 to .3`): the package name is `@kaihacksai/kaal-testing`; `version`, `exports`, `files` and `bin` equal their values at the base (read from a reference file that the Case names); the repository scan finds no bare specifier outside `node_modules`; the lock names no unscoped entry. `KAAL_TESTING_ROOT` points the Case at a reference tree.
   - `T2190` (`testing/F188.4 to .6`): the candidate consumption of item 5, run in a temporary directory (stamp, pack, install outside the workspace, load every subpath, run the trivial Case), and the check that the working tree is unchanged afterwards. It is UNKNOWN, not GREEN, when the registry is unreachable.
4. The DO, after this PLAN is reviewed and the design question is settled:
   1. Rename the package and regenerate the lock with `npm install --package-lock-only --ignore-scripts` (no registry fetch of the package itself: it is a workspace).
   2. Replace the specifier in every file the scan finds, in one mechanical pass per owner (see the question), with the file list in the evidence.
   3. Run `npm ci` and the Testing package tests, and the consumers' own tests that import the package.
   4. Place `I57`, `F188` and the three Cases.
5. The ACT, a normal Testing ACT after the DO: the observed RED of `T2189` and `T2190` on `main` and their GREEN on the collector.

## Boundary with the other capabilities

- **Testing** owns the package name, the Cases and its own files (`packages/kaal-testing`, `engineering/testing`).
- **Change, Core, Graph, Review, Engineer-skill, Engineering** own the consumer files in their packages; the Engineering instance owns its own Cases under `engineering/` (excluding `engineering/testing`).
- **Release** (C312, C313) coordinates the order and owns publication, the tag, the candidate workflow and the common bootstrap route. This Change contributes the package correctness: a name, an unchanged interface, and a candidate that a consumer outside the workspace can install and use. No publication, tag, version, workflow, WIRE or ruleset change; `controls-act.yml` names the folder and is not touched. Release's own Case drafts (`T2100` to `T2102`) and this Change's Cases overlap on the old-name search; the DO uses one search (Release's or this one's, by Release's choice) and does not keep two.
- Core's own rename is Core's Change, not this one.

## Design questions

1. **How do the consumers move without turning main red?** Settled in direction by release/C312 (its option 1, which this PLAN adopts, subject to the Owner's choice): one collector for the rename with each consumer owner's mechanical sub-PR (its own files only) inside it, promoted as one unit and strictly sequential with Core's unit. A temporary npm alias and the renamer editing every consumer are rejected there, and here. The consumers are found by searching the tree in the DO, never from the list in this PLAN.
2. **The `engineering/` instance files** (about 31) belong to Engineering's instance, 11 of them to Testing's own content. Proposed: Testing moves its own 11 and Engineering moves the rest in its sub-PR.
3. **C85 (#3361).** It adds an `exports` entry in the same file. Proposed: this Change does not wait for it; the second to land takes a SYNC, and `T2189` compares `exports` to the base of its own branch.

## Residual risks, kept visible

- A scan for a bare specifier by text can miss a name built at run time or a Markdown snippet; it counts only `from`, `import(`, `require(` and JSON `dependencies`, `devDependencies` and `workspaces`, and says so.
- That the scoped name is free is read (404), not reserved; whether the Owner's account may publish it is Release's step.
- `@kaihacksai/kaal-hosting` `0.0.1` on the registry is what the consumption check resolves; whether it equals the workspace's Hosting is not shown here, and a mismatch would make the check misleading. The check reports the version it resolved.
