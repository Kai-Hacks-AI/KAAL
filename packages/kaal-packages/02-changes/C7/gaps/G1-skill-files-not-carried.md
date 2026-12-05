---
id: C7-G1
guid: 9d2d0b1f-f89a-47c0-94ab-71771da97247
targets: [0bbfcced-dab4-48ba-b9d8-c05399bc64c7]
---

# G1 - Non-TypeScript Skill files are not carried into the shipped output

**Current:** A declared build emits only compiled JavaScript. Skill files in `13-source` do not reach the shipped output.

**Target:** The declaration names source folders and their destinations in the shipped output, and Pick carries them unchanged and records them in the receipt.

A declaration only: no status and no Case pointer.
