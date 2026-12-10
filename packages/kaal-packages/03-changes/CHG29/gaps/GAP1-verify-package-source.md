---
id: GAP1
guid: 4cf11cb3-293b-47d9-9134-db677ca6f7d0
targets: [28bd0c3b-d051-4d36-b76d-0003afcc9a7d]
---

# GAP1 - a package source is verified without delivering it

**Current:** `pick <folder>` is the only check of a source, and it is the first step of delivery: it stages `dist` and writes a handoff for Pack. A consumer that only wants the verdict has to run a delivery step.

**Target:** `verify package source <folder>` returns the SHARES result of the standard for that folder, names the folder, exit 0, 1, 2 or 3, and delivers nothing: no handoff, no tarball, no receipt, no change in the folder, no registry. The checks are Pick's, shared, not copied; `pick` keeps its behaviour.

Origin: Owner/CPO decision on #4625 (12-10). A declaration only: no status and no Case pointer.
