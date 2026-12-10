---
id: GAP2
guid: fca22789-7ddc-413e-be49-59c2791fcc4f
targets: [9668c9e6-ebe6-480c-a292-bf329d180d82]
---

# GAP2 - There is no registry of capabilities

**Current:** BOOTS records nothing about what is installed, so `kaal` cannot tell what is installed.

**Target:** `kaal list --json` reports the capabilities installed in `.kaal/`, derived from `.kaal/` and never declared, as REQ19 says.

A declaration only: no status and no Case pointer.
