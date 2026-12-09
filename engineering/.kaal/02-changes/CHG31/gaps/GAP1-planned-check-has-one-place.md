---
id: GAP1
guid: 268ef99e-9104-4784-a946-ff750d9dea8e
---

# GAP1 - the planned check exists only as copies inside workflow rows

**Current (main):** `kaal-hosts.yml` holds the planned check twice, inline. No workflow reports releases across packages.

**Target:** one script runs the planned check; the HOSTS rows and a `KAAL releases` workflow call it.

A declaration only: no status and no Case pointer.
