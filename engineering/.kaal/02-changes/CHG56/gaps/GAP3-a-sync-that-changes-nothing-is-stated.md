---
id: GAP3
guid: ca502365-ff20-4fb7-a829-eed939253fb5
---

# GAP3 - a proven no-op SYNC is skipped with its reason, never passed

**Current (main):** a SYNC whose merge adds no path reaches the RELEASES command with an empty path list, which answers UNKNOWN (`NO_PATHS`), so the row fails a legitimate no-op SYNC.

**Target:** an empty list alone proves nothing (a failed path discovery looks the same). Engineering establishes the no-op from Git: the caller passes `--sync --no-change` only after it has computed the changed paths successfully and found the head tree identical to the base tree. Then `route-line.sh` does not ask RELEASES and does not print PASS: it prints `route: SKIPPED (a proven SYNC that changes nothing: the head tree equals the base tree, so there is nothing to route)` (exit 0; `result` outcome `SKIPPED` with the same reason and zero counts). Every other empty list stays `route: UNKNOWN`, with or without `--sync`. `--no-change` without `--sync`, or with a non-empty list, is `route: ERROR` (the caller's facts contradict each other).

A declaration only: no status and no Test Case pointer.
