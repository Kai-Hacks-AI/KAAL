---
id: BLK8
guid: 601237fd-920a-4be2-89e1-c00b67356aec
---

# BLK8 - Independent evaluation of the exact artifact

**Need:** An independent evaluation ran against the exact release tarball, identified by its digest, and the evaluator's evidence is recorded and acceptable.

**Acceptable evaluation:** the record is the evaluator's own and states the source revision, the tarball digest, the definition digest and the agent identity; it covers every task of the definition (arms and conformance checks) and says it is complete; and every finding carries the evaluator's classification: `release-blocking`, `non-blocking` or `informational`, with the evidence for it. An evaluation that did not run against this digest, is incomplete, or leaves a finding unclassified is UNKNOWN, never GREEN. The evaluator classifies and reports; it does not accept. A finding is the evaluator's evidence, and what to do with it is BLK9's.

**Why:** The Owner authorizes an artifact that has been looked at independently.

**Role:** Evaluation (SHARES learnings, GUIDES definitions)

**Kind:** release

**Blocks:** CHG5

**Direction (Owner, 12-08):** SHARES raises the evidence PR; the independent evaluator uses it and delivers its results (no zip). SHARES commits them unedited as the run record (`20-learnings/rehearsals/RH<n>/runs/<YYMMDD-NN>/run.json`), bound to the source revision, the exact tarball digest, the definition digest and the evaluator's stated identity. The evaluator does not commit its own record; it delivers all result and evidence files with an evidence manifest (per-file sha256, source revision, exact artifact digest, definition digest, evaluator identity) and posts the manifest's sha256 as a comment under its own GitHub identity on the evidence PR; SHARES commits files and manifest byte for byte, each verified against the manifest and the manifest against the comment; any mismatch, file outside the manifest or missing comment makes the record UNKNOWN (Owner confirmed 12-08; CPO refinement).

**Evidence today:** Evaluation runs are recorded as `run.json` under `20-learnings/rehearsals/` (for example the SHARES RH2 run). No Case ties a run to the digest of the release tarball. Finding F2.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
