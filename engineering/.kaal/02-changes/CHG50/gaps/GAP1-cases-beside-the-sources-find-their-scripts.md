---
id: GAP1
guid: 39853928-af24-4932-8373-7e78a13bed93
---

# GAP1 - the Cases beside the sources find their scripts

**Current (main):** `kaal-hosts.case.test.ts` reads `planned-check.sh` from the workflows folder, where it no longer is.

**Target:** every script a Case of the workflows folder reads by name from a `new URL('<name>.sh', ...)` exists at the path it names.

A declaration only: no status and no Test Case pointer.
