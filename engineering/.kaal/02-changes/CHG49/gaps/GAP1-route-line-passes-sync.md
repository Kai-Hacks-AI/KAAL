---
id: GAP1
guid: 4f7a8b8a-9fed-4747-8ffb-2ec24220e190
---

# GAP1 - route-line passes --sync on request

**Current (main):** `route-line.sh` never passes `--sync`, so a SYNC reads as an ordinary delivery from its head branch.

**Target:** `route-line.sh --sync <root> <from> <into> <paths>` passes `--sync` to the RELEASES command and nothing else changes; without `--sync` the call is exactly as today, and the verdict and exit status stay the package's.

A declaration only: no status and no Test Case pointer.
