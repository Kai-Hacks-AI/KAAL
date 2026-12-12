---
id: GAP3
guid: 3435bd84-6a25-446a-9104-59131e10d936
---

# GAP3 - the workflows call wired scripts only

**Current (main):** Installed workflows run `engineering/.kaal/wiring/workflows/*.sh`.

**Target:** Every workflow source calls shared scripts through `.github/scripts/<name>` only; each has a byte-identical source in `engineering/13-source/github/scripts/`; the only other reaches into `engineering/` are the named data paths.

A declaration only: no status and no Test Case pointer.
