---
id: open
guid: bcf8726c-27f0-4de6-96b1-a40afec0ec2b
---

The documented public listing, shipped in `dist` beside `check` and importable by a consumer: `openChanges(pkg?: string, report?: string): OpenChange[]`. Without a package it reads the package named by `KAAL_CHANGES_TARGET`; without a report path it reads `KAAL_CHANGES_REPORT`.

An `OpenChange` is `{ id, guid, folder, gaps, blocks, cases, outcome }`: `id` and `guid` come from the Change's `plan.md`, `folder` is `02-changes/<folder>`, `gaps` and `blocks` are the guids of the elements under `gaps/` and `blocks/`, `cases` are the guids of the Cases that verify the Change (a Case whose `verifies` names a gap, a block or a target of a gap), and `outcome` is RED or UNKNOWN. A Change is delivered, and left out, only when it has verifying Cases and the Observer report shows every one GREEN, complete and succeeded. A report that is missing, unreadable, incomplete or of another schema, a failed execution, or a Case the report does not hold, never yields GREEN: a complete report that lacks a Case counts RED, otherwise the outcome is UNKNOWN. The list is sorted by id. It carries no declared status and no phase. It reads files only, never Git, GitHub or a Case.

**Places:** REQ9
