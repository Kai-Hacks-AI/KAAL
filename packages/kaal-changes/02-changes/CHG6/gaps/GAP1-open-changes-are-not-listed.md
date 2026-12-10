---
id: GAP1
guid: b510c7af-f3fc-40b8-93af-da163242423e
targets: [4aefddc9-28ff-4649-93d4-670f885af818]
---

# GAP1 - The open Changes of a package are not listed

**Current (main):** A consumer finds a package's open Changes by walking `02-changes` itself; CHANGES exposes only `check`, which reports conformance facts.

**Target:** `changes(pkg, report?)` lists every Change with the release it targets and its derived delivery, `openChanges` filters the open ones, and the component documents it.

**Blocked by:** nothing
