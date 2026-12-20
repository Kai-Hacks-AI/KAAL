---
id: GAP1
guid: 16884f27-e455-4c0a-8de9-aaad0f2acf83
---

# GAP1 - the declared entry of TESTS is resolved in one place

**Current (main):** nothing in Engineering resolves the entry a package declares; the workflows hold a path into the TESTS sources.

**Target:** `tests-bin.sh [<root>]` prints the absolute path of the file the `bin` entry `kaal-tests` of `packages/kaal-tests/package.json` declares (exit 0), and prints `UNKNOWN (<why>)` with exit 2 when the package, the entry or the declared file is missing, never falling back to another path. When the package declares a build (`scripts.build`), the entry is first made through PACKAGES Pick (`packages-tool.sh pick`) and the `bin` is read against the Pick output (its `dist`); a failed Pick is UNKNOWN.

A declaration only: no status and no Test Case pointer.
