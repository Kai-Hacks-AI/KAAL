---
id: open
guid: bcf8726c-27f0-4de6-96b1-a40afec0ec2b
---

The documented public listing, shipped in `dist` beside `check` and importable by a consumer: `changes(pkg?: string, report?: string): ChangeFact[]` and `openChanges(pkg?, report?)`, the Changes whose `delivered` is not GREEN. Without a package it reads the package named by `KAAL_CHANGES_TARGET`; without a report path it reads `KAAL_CHANGES_REPORT`.

A `ChangeFact` is `{ id, guid, folder, release, gaps, blocks, cases, delivered }`: `id` and `guid` come from the Change's record `change.md` (from `plan.md` for a legacy Change); `release` is the opaque `release` value of the record, as written, or `null`; `folder` is `02-changes/<folder>`; `gaps` and `blocks` are the guids of the elements under `gaps/` and `blocks/`; `cases` are the guids of the Cases that verify the Change (a Case whose `verifies` names a gap, a block or a target of a gap); `delivered` is GREEN, RED or UNKNOWN. The shape is the minimum RELEASES reads per Change (`release` and `delivered`); What RELEASES reads is composed by the consumer (Engineering), not wired by CHANGES: CHANGES supplies this output, and the consumer passes it, transformed if its form differs, to whoever needs it. GREEN needs verifying Cases that are all GREEN, with valid, complete and successful evidence. RED is an observed failure of a verifying Case. Missing or inconclusive evidence is UNKNOWN: a report that is missing, unreadable, incomplete or of another schema, a failed execution, and a verifying Case that an otherwise complete report does not hold. RED and UNKNOWN both keep the Change open. The list is sorted by id, carries no declared status and no phase, and reads files only, never Git, GitHub or a Case. A command surface for it is a later amendment of the command (CHG7).

**Places:** REQ9
