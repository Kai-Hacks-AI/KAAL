---
id: BLK10
guid: 24fc7e92-4497-496d-be4f-6b0af30c1d7b
---

# BLK10 - Independent evaluation of the exact artifact

**Need:** A complete independent evaluation ran against the exact release tarball, identified by its digest, and every finding is recorded and classified, so release-blocking findings are known.

**Why:** The Owner authorizes an artifact that has been looked at independently, with its findings classified (as approved for the SHARES release).

**Role:** Evaluation (SHARES learnings, GUIDES definitions)

**Kind:** release

**Blocks:** CHG9

**Evidence today:** Evaluation runs are recorded as `run.json`; no Case ties a run to the digest of the tarball. Finding F3.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
