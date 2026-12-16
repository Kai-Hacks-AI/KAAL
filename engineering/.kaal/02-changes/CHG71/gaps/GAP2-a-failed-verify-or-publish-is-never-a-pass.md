---
id: GAP2
guid: e3d0adfd-a18d-4489-99dd-5e36520b5ae7
---

# GAP2 - a failed verify or publish is never a pass

**Current (main):** the stage step captures the status of Ship (`|| status=$?`) and ends with `[ "$status" -eq 0 ] && [ "$outcome" = PASS ]`; the confirm step turns every pair of PACKAGES status and outcome other than 0 with PASS, 1 with FAIL, 2 with UNKNOWN into ERROR. No Case of this Change shows it.

**Target:** the same, shown by Cases: Ship failing with a non-zero status, with an outcome other than PASS, or with an unreadable result makes the stage step fail; only PASS with status 0 passes.
