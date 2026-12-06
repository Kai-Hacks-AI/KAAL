---
id: GAP8
guid: c41a5e60-9c8a-47fa-a3ac-7d3526a89040
targets: [79b5eb59-bfc4-44e3-b925-662888b21807]
---

# GAP8 - deterministic output

**Targets:** NFR1

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** The same folder always yields the same result bytes: sorted by numeric id, no timestamps, no machine paths.
