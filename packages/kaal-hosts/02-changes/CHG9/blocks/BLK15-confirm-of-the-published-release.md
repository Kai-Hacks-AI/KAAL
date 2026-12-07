---
id: BLK15
guid: 7d09f9f9-a8a7-4f77-bfbb-ec8ab7d3d5ad
---

# BLK15 - Confirm of the published release

**Need:** The registry holds the version, the integrity and the dist-tag that the receipt of Pack states, read through `kaal-hosts destination read`.

**Why:** Publication is only done when an independent observation agrees with the receipt.

**Role:** PACKAGES with HOSTS (destination read, CHG6)

**Kind:** release

**Blocks:** CHG9

**Evidence today:** HOSTS `destination read` and `retrieve` exist (CHG6); PACKAGES Confirm consumes the observation. No Case reads this release's Confirm. Finding F7.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
