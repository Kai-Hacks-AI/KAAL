---
id: GAP1
guid: 5f6cac49-45bf-471f-bbcb-141c943c011f
---

# GAP1 - the guides workflow builds its supplier privately and leaves a block report unsupplied

**Current (main):** `kaal-guides.yml` compiles SHARES with plain `tsc` and supplies only the SHARES report, so the job breaks when SHARES drops `dist` and TC16 stays UNKNOWN.

**Target:** the workflow installs SHARES from a Pick and Pack tarball of the base commit and supplies the SHARES and TC7 reports.

A declaration only: no status and no Case pointer.
