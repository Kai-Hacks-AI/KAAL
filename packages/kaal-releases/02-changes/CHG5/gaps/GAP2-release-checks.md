---
id: GAP2
guid: 27dfc99d-eeb4-4264-8e8b-2e72bff1d064
targets: [cda181a3-a6d0-4dec-b0ec-d4979c6032f5]
---

# GAP2 - there are no reusable Release checks

**Current:** a package has no way to verify that its release is tagged, referenced by Changes, or free of outstanding work.

**Target:** REQ10: `kaal-releases check <tag|referenced|outstanding>` gives each role's verdict from its own explicit evidence, independently, UNKNOWN when the evidence is missing.

A declaration only: no status and no Case pointer.
