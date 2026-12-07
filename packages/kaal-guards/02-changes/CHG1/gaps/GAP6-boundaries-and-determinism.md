---
id: GAP6
guid: 4dc1b785-7d06-4958-a5eb-2d7f012172d9
targets: [e01a037f-4196-4d1a-b3cc-f6f87c2ece86]
---

# GAP6 - boundaries and determinism

**Targets:** REQ6

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` enforces through its own configuration and cannot answer these questions from files.

**Target:** Traversal has stated boundaries: `node_modules`, `.git`, `dist` and other installed or generated folders are not scanned, and the skipped folders are listed as facts. The report is deterministic: the same tree gives the same complete report, apart from timing facts, whatever the order in which files were created.
