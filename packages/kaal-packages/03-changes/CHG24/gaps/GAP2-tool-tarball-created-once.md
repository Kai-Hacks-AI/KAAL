---
id: GAP2
guid: ad47f762-ebc0-4c21-b066-b68a705e09cf
targets: [b30cb57f-81a1-46e7-b5ae-d84acac82bd5]
---

# GAP2 - A tarball is created once per run and reused by its digest

**Current:** Every Case file packs the PACKAGES tool tarball again for itself, so a run packs it as many times as there are Case files that need it.

**Target:** When a run supplies a prepared tool tarball and its integrity, a Case reads that file, checks its integrity and does not pack again. Only a run that supplies none packs it, once for that Case.

A declaration only: no status and no Case pointer.
