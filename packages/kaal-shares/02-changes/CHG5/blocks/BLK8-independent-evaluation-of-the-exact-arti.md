---
id: BLK8
guid: 601237fd-920a-4be2-89e1-c00b67356aec
---

# BLK8 - Independent evaluation of the exact artifact

**Need:** An independent evaluation ran against the exact release tarball, identified by its digest, and its findings are recorded.

**Why:** The Owner authorizes an artifact that has been looked at independently.

**Role:** Evaluation (SHARES learnings, GUIDES definitions)

**Kind:** release

**Blocks:** CHG5

**Direction (Owner):** the independent evaluator stores its own run record in the repository (`20-learnings/rehearsals/RH<n>/runs/<YYMMDD-NN>/run.json`, committed by the evaluator on the run PR), bound to the source revision and the exact tarball digest.

**Evidence today:** Evaluation runs are recorded as `run.json` under `20-learnings/rehearsals/` (for example the SHARES RH2 run). No Case ties a run to the digest of the release tarball. Finding F2.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
