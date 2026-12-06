---
id: GAP2
guid: 0ba24ade-9819-4f8f-abea-105747f54a22
targets: [746fa44f-834e-4e17-9881-28009e951e28]
---

# GAP2 - ids

**Targets:** REQ2

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** Defect ids are `BUG<n>`. A Defect lives in `15-defects/BUG<n>/` (the layout folder PACKAGES owns) and its record file name starts with its id. `nextId(ids)` returns the lowest `BUG<n>` above every given id, never reuses an id and never fills a gap; ids that do not match `BUG<n>` are ignored, not coerced.
