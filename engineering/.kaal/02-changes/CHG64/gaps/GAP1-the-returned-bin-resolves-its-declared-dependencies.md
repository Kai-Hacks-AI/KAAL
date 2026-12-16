---
id: GAP1
guid: e885bc7b-67fa-47da-b7fd-df9caeab7f6d
---

# GAP1 - the bin returned from a Pick resolves the dependencies its package declares

**Current (main):** for a package that declares a build, `tests-bin.sh` returns the bin inside the Pick's `dist` under a temporary folder. That folder has no `node_modules`, so a bin that imports a declared dependency (TESTS imports `@kaihacksai/kaal-shares`) ends with `Cannot find package`, exit 3, in every observer step (`verify kaal-guides`, since the wiring of #5023).

**Target:** after the Pick, `tests-bin.sh` installs the `dependencies` of the package's own `package.json` into the Pick folder (`npm install --omit=dev --ignore-scripts`, exact declared specifiers), so the printed bin runs and resolves them. A package with no dependencies, or one without a build, causes no install.

A declaration only: no status and no Test Case pointer.
