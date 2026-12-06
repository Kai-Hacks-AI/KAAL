---
id: GAP1
guid: f7a4e217-ff2e-440c-b58e-6a1f17778581
targets: [14b9cae2-f49e-4687-b164-2aab92626f94]
---

# GAP1 - nothing checks that a Release scope holds

**Current (main):** a Release exists only as prose in release PLANs and readiness records; which packages it contains and at which version is not declared, so drift (a package at another version, a missing or doubled package) goes unseen.

**Target:** REQ1: `release.md` declares version and packages, and `kaal-releases scope` reports whether the scope holds.

**Blocked by:** nothing
