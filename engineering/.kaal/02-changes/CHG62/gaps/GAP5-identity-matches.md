---
id: GAP5
guid: 30f6777b-eed0-407b-840a-cc01e3ad5256
---

# GAP5 - the authorization, the package and the tag agree on identity and version

**Current (main):** the guard checks the authorization's place from the package version; Ship (PACKAGES) compares identity, version and integrity at stage.

**Target:** before anything can stage, the authorization's `name` and `version` equal the package's own `name` and `version`, and the tag derived in GAP1 is built from them. Any difference is a FAIL naming both values. Artifact integrity (`integrity`, `contentIntegrity`) stays PACKAGES' judgement in Ship and is not recomputed here; the workflow only requires that Ship verification ran and passed before stage, as it does today.

A declaration only: no status and no Test Case pointer.
