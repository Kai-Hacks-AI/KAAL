---
id: GAP1
guid: 8270fb8d-b31d-45c3-afa8-a34a986f6ea7
---

# GAP1 - a touched package names its outdated dependencies

**Current (main):** nothing tells the author of a pull request that a package they touch has outdated dependencies.

**Target:** `outdated-hint.sh <root> <changed-paths-file>` runs `npm outdated --json` in each touched `packages/<name>` that has a `package.json` (and only those) and prints one line per outdated dependency: `hint: <package>: <dependency> <current> -> <latest>`; a package with nothing outdated prints `hint: <package>: up to date`; the exit status is 0.

A declaration only: no status and no Test Case pointer.
