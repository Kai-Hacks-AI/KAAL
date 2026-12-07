---
id: REQ6
guid: e01a037f-4196-4d1a-b3cc-f6f87c2ece86
---

Traversal has stated boundaries: `node_modules`, `.git`, `dist` and other installed or generated folders are not scanned, and the skipped folders are listed as facts. The report is deterministic: the same tree gives the same complete report, apart from timing facts, whatever the order in which files were created.

**Verified by:** Declarations under excluded folders are not used and are listed as skipped; two trees with files created in different order give equal reports.
