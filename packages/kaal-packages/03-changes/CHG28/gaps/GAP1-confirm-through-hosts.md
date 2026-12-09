---
id: GAP1
guid: 3676fd37-8255-40ae-8fdc-345b916f41e5
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP1 - Confirm reads the registry through HOSTS

**Current:** Confirm reads a local destination folder or observation files. It cannot read what npmjs holds.

**Target:** `confirm <pack.json> --registry <url> --dist-tag <tag>` reads the registry through HOSTS (a view, then a fetch of the published tarball hashed on arrival) and compares it with the Pack receipt: the version is published, the bytes received hash to the receipt's tarball integrity, and the dist-tag points at the version. A package or version the registry does not hold, other bytes, or another dist-tag is FAIL. A registry that does not answer or answers what it cannot be read from is UNKNOWN. `--expect staged` is UNKNOWN until HOSTS can observe a staged version. Confirm names the receipt (and the authorization, when it is given) it judged by digest in `detail.trace`, whatever the outcome. Confirm sends no request that changes anything, and the registry address, the dist-tag and the version are inputs it decides nothing about.

A declaration only: no status and no Case pointer.
