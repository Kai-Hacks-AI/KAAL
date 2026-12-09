---
id: GAP1
guid: 774ddfb4-e5cf-4b6c-9731-ce20b04e9f53
targets: [4f4c72da-be4b-4477-bf09-05b92060956c]
---

# GAP1 - HOSTS cannot read the versions staged on npmjs for a package

**Current:** `viewPackage` reports `stagedVersions: null`; HOSTS cannot say what is staged, so a step that depends on a staged version can only read UNKNOWN.

**Target:** `listStagedVersions(name, options)` returns the staged versions npm lists for the package, as npm states them, or UNKNOWN with the reason. An empty list is PASS only when npm answered successfully with nothing staged.

A declaration only: no status and no Case pointer.
