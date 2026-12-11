---
id: REQ14
guid: f2f8cedd-4b41-4b9d-b458-18d4721d23c1
---

A Change is identified by its record, `02-changes/CHG<n>/change.md`, whose front matter holds `id` (`CHG<n>`), `guid` and, optionally, `release`. The record is the format CHANGES owns. The plan of the Change is a separate file in the same folder, `plan.md`, whose content belongs to PLANS; `plan.md` carries its own `id` and `guid` and is not the Change. A Change folder that has no `change.md` is a legacy Change: its `plan.md` still carries the Change id until the Change is next touched, and nothing is swept. The check reports a Change folder without a record as a fact.
