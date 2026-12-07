---
id: GAP1
guid: 8a97b05e-8dfb-4795-80bc-ad5a7a37b2d5
---

# GAP1 - the kaal-hosts run lacks what its Cases need

**Current (main):** the `KAAL hosts` workflow verifies kaal-hosts without SHARES installed, without `dist/` and without a SHARES Observer report, so Cases cannot start or stay UNKNOWN.

**Target:** the workflow supplies the installed SHARES, the compiled package and the Observer report of kaal-shares before it verifies kaal-hosts, without skipping or masking anything.

A declaration only: no status and no Case pointer.
