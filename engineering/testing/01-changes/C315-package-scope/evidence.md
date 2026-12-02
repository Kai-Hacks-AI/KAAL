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
| `testing/T2189` | `testing/F188.1` | RED by assertion: name is `kaal-testing`, not `@kaihacksai/kaal-testing` |
| `testing/T2190` | `testing/F188.2 to .4` | RED by assertion: 54 files use the bare specifier, and the lock has `node_modules/kaal-testing` |

3 RED, 0 GREEN, 0 import or syntax errors. The prototypes check the name and count the specifier; the DO writes the full Cases and shows each fail on a seeded fault before relying on it.

## 3. GREEN is reachable

Not yet shown. The rename of one package and a mechanical replace of a specifier is a known operation, but whether `npm ci` and the consumers' tests stay green after it, and how the consumers move together, is exactly what the design question and the DO settle.

## 4. What this evidence does not show

- That the consumers can be moved by their owners without a red main: that is option (a) and needs Release's order.
- That the scoped name is free on the registry.
- That no consumer builds the name at run time.
