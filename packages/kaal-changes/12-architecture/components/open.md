---
id: open
guid: bcf8726c-27f0-4de6-96b1-a40afec0ec2b
---

The documented public listing, shipped in `dist` beside `check` and importable by a consumer: `openChanges(pkg?: string): OpenChange[]`. Without an argument it reads the package named by `KAAL_CHANGES_TARGET`.

An `OpenChange` is `{ id, guid, folder, gaps, blocks }`: `id` and `guid` come from the Change's `plan.md`, `folder` is `02-changes/<folder>`, `gaps` and `blocks` are the guids of the elements under `gaps/` and `blocks/`. The list is sorted by id. It carries no verdict, no status and no phase. It reads files only, never Git, GitHub or a Case: where a Change was delivered is not read from a remote, it is the absence of the folder.

**Places:** REQ9
