---
id: record
guid: f73dff32-447a-40a1-89ea-25806502a0d0
---

The Change record `change.md`: front matter `id`, `guid` and the optional opaque `release`; no other field is defined here, and no status. `check` reads it for the Change id and folder (REQ7) and reports a Change folder without one. The listing of [the open component](open.md) takes `id`, `guid` and `release` from it, and from `plan.md` of a legacy Change when no record exists. `plan.md` is PLANS' file and CHANGES reads nothing of it except, for a legacy Change, its identity.

**Places:** REQ14, REQ15
