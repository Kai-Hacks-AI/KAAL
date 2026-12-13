---
id: GAP3
guid: 7ab67169-0c53-459e-abbf-a193cd0098bc
---

# GAP3 - Confirm compares the published integrity with the handed-off tarball

**Current (main):** Confirm compares the registry with the Ship receipt. A hand-published rc.0 has no Ship receipt.

**Target:** In confirm mode with a handoff run, the registry integrity of `<name>@<version>` must equal the integrity in the handoff record: equal is PASS, different is FAIL naming both, an unreadable registry answer or record is UNKNOWN. Provenance of a hand-published version is stated as not applicable (it is published without trusted publishing); that is information in the verdict, not PASS for provenance.

A declaration only: no status and no Test Case pointer.
