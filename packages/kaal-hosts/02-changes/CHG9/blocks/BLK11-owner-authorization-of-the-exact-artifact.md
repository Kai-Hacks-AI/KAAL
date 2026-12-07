---
id: BLK11
guid: 468cdb6a-e6ef-49d5-963c-25437e561dcd
---

# BLK11 - Owner authorization of the exact artifact

**Need:** Kai's explicit publication authorization, bound to the digest of the exact artifact, is recorded, together with the disposition of every finding of the independent evaluation (BLK10).

**Disposition of findings:** this record is the Owner's, distinct from the evaluator's evidence. Every `release-blocking` finding is either resolved (fixed in a new artifact, which has a new digest and is evaluated again) or explicitly accepted by the Owner, naming the finding, the evaluation run and the artifact digest. `non-blocking` and `informational` findings are listed as noted and need no acceptance. An authorization that leaves a release-blocking finding with no disposition, or that names another digest, is UNKNOWN, never GREEN. Missing evidence remains UNKNOWN; authorization still never publishes by itself.

**Why:** No publication without the Owner's go for the exact artifact.

**Role:** Owner

**Kind:** release

**Blocks:** CHG9

**Evidence today:** Ship consumes an authorization file; no Case reads the authorization of this release. Finding F4. A debt marker never waives this block.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
