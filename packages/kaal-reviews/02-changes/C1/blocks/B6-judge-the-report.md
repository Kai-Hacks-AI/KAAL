---
id: B6
guid: 08ea0aba-7599-4c69-9882-4e9f45e4223f
from: Judge
---

# B6 - judge the report

**Need:** Something that reads a `kaal-reviews/report@1` and decides whether the PR check passes, and whether RED or UNKNOWN in arm P ejects from the queue.

**Why:** The report carries no verdict by design (REQ4).

A block only declares the need. It carries no status and no evidence: its Case (`B6-judge-the-report.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-reviews names no solution and no owner.
