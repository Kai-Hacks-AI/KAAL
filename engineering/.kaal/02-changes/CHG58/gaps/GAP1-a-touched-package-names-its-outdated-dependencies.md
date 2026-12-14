---
id: GAP1
guid: 8270fb8d-b31d-45c3-afa8-a34a986f6ea7
---

# GAP1 - a touched package names its outdated dependencies

**Current (main):** nothing tells the author of a pull request that a package they touch has outdated dependencies.

**Target:** `outdated-hint.sh <root> <changed-paths-file>` asks the registry for the latest version of every declared dependency (`dependencies` and `devDependencies`, except our own `@kaihacksai/kaal-*`) of each touched `packages/<name>` that has a `package.json` (`npm view <dependency> version --json`) and compares it with the installed version from `package-lock.json`, as versions: only a newer latest release prints `hint: <package>: <dependency> <installed> -> <latest>`; a pinned version equal to or newer than the latest release is not outdated. `hint: <package>: up to date (<n> dependencies checked)` is printed only when every declared dependency was answered; the exit status is 0.

A declaration only: no status and no Test Case pointer.
