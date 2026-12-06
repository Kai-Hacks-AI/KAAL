---
id: REQ2
guid: 746fa44f-834e-4e17-9881-28009e951e28
---

Defect ids are `BUG<n>`. A Defect lives in `15-defects/BUG<n>/` (the layout folder PACKAGES owns) and its record file name starts with its id. `nextId(ids)` returns the lowest `BUG<n>` above every given id, never reuses an id and never fills a gap; ids that do not match `BUG<n>` are ignored, not coerced.

**Verified by:** `nextId` over fixed id lists (`test-cases/REQ2.test.ts`).
