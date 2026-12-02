# C315 evidence

## Provenance

`origin/main` at `b4c05f5f` (2 Dec), Node 22.23.4 in the sandbox. The Cases are plain `.test.mjs` files in their destination folders (the `C84` and `C87` precedent).

## 1. What `main` has

`packages/kaal-testing/package.json` is named `kaal-testing` (version `0.0.1`, 15 `exports` subpaths). 54 files outside `packages/kaal-testing` use the bare name: `kaal-change` 12, `kaal-graph` 3, `kaal-review` 3, `kaal-core` 2, `kaal-engineer-skill` 1, `kaal-engineering` 1, `package-lock.json` 1 and about 31 under `engineering/` (11 under `engineering/testing`). `kaal-review` and `kaal-graph` declare `"kaal-testing": "0.0.1"` in `devDependencies`; the lock links `node_modules/kaal-testing` to the workspace.

## 2. RED on this PLAN tree (observed)

Throwaway prototypes of the Cases against this tree:

| Case | Tests | Result |
| --- | --- | --- |
| `testing/T2188` | `testing/I57`, `F188` | RED: `I57.md is absent` |
| `testing/T2189` | `testing/F188.1 to .3` | RED by assertion: the name is `kaal-testing`, not `@kaihacksai/kaal-testing`; 54 files use the bare specifier; the lock has `node_modules/kaal-testing` |
| `testing/T2190` | `testing/F188.4 to .6` | RED by assertion: a packed candidate installs under the unscoped name `kaal-testing`, so `@kaihacksai/kaal-testing/<subpath>` does not load |

3 RED, 0 GREEN, 0 import or syntax errors. The prototypes check the name, count the specifier and try the scoped import from a packed copy of the unrenamed package; the DO writes the full Cases and shows each fail on a seeded fault before relying on it.

## 3. GREEN is reachable (observed)

A throwaway copy of `packages/kaal-testing` outside the workspace, with `name` `@kaihacksai/kaal-testing` and `version` `0.0.1-rc.1` (nothing committed), then `npm pack --ignore-scripts`: `kaihacksai-kaal-testing-0.0.1-rc.1.tgz`. Installed into an empty project (`npm init -y`, `npm install --ignore-scripts <tgz>`) on Node 22.23.5 (an `EBADENGINE` warning: the package asks for Node 24): 63 packages added, `@kaihacksai/kaal-hosting` `0.0.1` resolved from the registry (the lock records `https://registry.npmjs.org/...`), `c8` and its tree likewise.

- All 14 `exports` subpaths load through `@kaihacksai/kaal-testing/<subpath>` (`acceptance`, `attribution`, `contracts`, `coverage`, `inventory`, `report`, `duplicates`, `run`, `expectations`, `cases`, `observe`, `observation`, `mutate`, `identity`).
- `kaal-testing run` from the installed package, on one trivial Case, gave `GREEN: 1, RED: 0`, exit 0.
- The installed tree holds `LICENSE`, `README.md`, `bin`, `capability`, `lib`, `package.json`, `payload` and `skills`, the `files` list.

Read-only registry facts: `@kaihacksai/kaal-testing` returns 404; `@kaihacksai/kaal-hosting` has versions `0.0.0-stage` and `0.0.1`, `latest` is `0.0.1`.

So the candidate consumption is reachable today for Testing alone. It is reachable because Hosting `0.0.1` is on the registry; without it the install would fail, and `T2190` would be UNKNOWN. The consumers' side (the 54 files) is not shown here.

## 4. What this evidence does not show

- That the consumers can be moved by their owners without a red main: that is release/C312's option 1 and needs Release's order and the Owner's choice.
- That the registry `@kaihacksai/kaal-hosting` `0.0.1` equals the workspace's; the check reports the version it resolved.
- That no consumer builds the name at run time.
- That the Case `T2190` stays deterministic offline: it is UNKNOWN then, by design.
