---
id: GAP1
guid: 18ec2ae7-c560-4ab0-8eee-c3335ad0d953
targets: [66c48a5b-4b71-42f9-9873-cdabc3a93ae3]
---

# GAP1 - kaal-releases has no test:source and no test:changes

**Current:** only `test:releases` is declared, so `verify releases` cannot run the source or the Change Cases.

**Target:** REQ4: `test:source`, `test:changes` and `test:releases` together run every Case of the package exactly once, split by whole folders.

A declaration only: no status and no Case pointer.
