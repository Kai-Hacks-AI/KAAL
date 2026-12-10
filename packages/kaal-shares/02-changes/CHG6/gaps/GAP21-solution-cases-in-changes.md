---
id: GAP21
guid: 71ebbf4e-8dc3-436d-bf30-58cad929d602
targets: []
---

# GAP21 - solution Cases and requirements sit inside closed Changes

**Targets:** the package layout rule (a Change holds change Cases only; solution Cases sit beside their target). It names no SHARES requirement. Every REQ/NFR keeps its own guid, so each Case's `verifies` stays valid.

**Current (main):** the requirement documents and the Cases that verify them live in `02-changes/CHG1` to `CHG4` under `11-requirements/`. They are solution truth, not change truth, but a Change folder holds change Cases only (gaps, blocks) and dies with the Change.

**Target:** the requirement documents REQ1 to REQ19 and NFR1, their Cases and `support.ts` live in `11-requirements/` of the package, each Case beside its target. A Change folder holds only its plan, gaps, blocks and their change Cases.
