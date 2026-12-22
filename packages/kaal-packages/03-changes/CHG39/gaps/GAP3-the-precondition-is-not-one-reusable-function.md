---
id: GAP3
guid: 5212f7c9-9d85-47d3-95ea-bdfc1f8225f7
targets: [4e0a3564-38d8-40d7-8080-effd638dd127]
---

# GAP3 - the preconditions are not one function that Ship and its consumer share

**Current (main):** CHG35 decided that the preconditions are one library function, used by Ship before it delivers and by Engineering's workflow before it releases a tarball, and never duplicated. No such function exists.

**Target:** `releaseGate(receipt, authorization, {repository, remote, tagProtection})` in `release-gate.ts` is exported and returns Ship's verdict without delivering anything. Ship calls it and refuses with its report. It uses `verify package tag`'s function for the correspondence and bind's helper for the identity at a commit. It holds no second implementation of either, and no PACKAGES script reads the rulesets API. No verb is added: a command form, if Engineering needs one, is a narrow amendment.

A declaration only: no status and no Test Case pointer.
