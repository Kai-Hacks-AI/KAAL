---
id: GAP1
guid: 2b6c29e6-5277-49c4-818b-df6d52fc6c80
---

# GAP1 - a correct publication cannot pass the confirm job today

**Current (main):** the confirm job's registry judge reads the provenance from `npm view dist-tags`, which cannot state it, and adds UNKNOWN to every publication, including one whose two attestations are authentic, bound and name the dispatched commit.

**Target:** that publication ends the job PASS; the provenance is read only from the verified observation.

A declaration only: no status and no Test Case pointer.
