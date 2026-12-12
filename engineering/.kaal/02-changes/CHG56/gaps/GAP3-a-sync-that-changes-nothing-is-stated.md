---
id: GAP3
guid: ca502365-ff20-4fb7-a829-eed939253fb5
---

# GAP3 - a proven SYNC that changes nothing is stated, not guessed

**Current (main):** a SYNC whose merge adds no path reaches the RELEASES command with an empty path list, which answers UNKNOWN (`NO_PATHS`), so the row fails a legitimate no-op SYNC.

**Target:** `route-line.sh --sync` with an empty list of changed paths prints `route: PASS (0 paths, a SYNC that changes nothing)` (exit 0, `result` output PASS with zero counts) without asking RELEASES: the caller has already established the SYNC identity from Git, and there is nothing to judge. Without `--sync` an empty list stays `route: UNKNOWN`; the RELEASES command itself still answers UNKNOWN to an empty list, with or without `--sync`.

A declaration only: no status and no Test Case pointer.
