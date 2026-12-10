---
id: record
guid: f73dff32-447a-40a1-89ea-25806502a0d0
---

The Change record `change.md`: front matter `id`, `guid` and the optional opaque `release`; no other field is defined here, and no status. `check` reads it for the Change id and folder (REQ7) and reports a Change folder without one. The listing of [the open component](open.md) takes `id`, `guid` and `release` from it, and from `plan.md` of a legacy Change when no record exists. `plan.md` is PLANS' file and CHANGES reads nothing of it except, for a legacy Change, its identity.

The documented reader, shipped in `dist` beside `check`: `records(pkg?: string): ChangeRecord[]`, one `{ id, guid, folder, release }` per folder of `02-changes`, sorted by id. `id` and `guid` come from `change.md` (from `plan.md` for a legacy Change that has no record); `release` is the value of the record as written, or `null`; `folder` is `02-changes/<folder>`. It reads files only, never Git, GitHub or a Case, validates and resolves nothing, and imports no release capability.

**Places:** REQ14, REQ15
