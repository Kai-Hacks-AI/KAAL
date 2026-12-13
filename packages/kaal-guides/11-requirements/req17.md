---
id: REQ17
guid: 95d4e63b-dfa1-467f-b39d-cf1537aa989c
---

# REQ17 - The package keeps a release readiness record

The package keeps `14-operations/release-readiness.md`, a living Markdown table of what stands between it and its first release. Each row names an item, its state and its release condition (approved, installed, demonstrated, or needs the Owner's go). The record never claims more than main shows: its `private` row says "set" exactly when `package.json` says `"private": true`. Readiness is not capability completeness, and the record authorizes nothing: publication is the Owner's decision alone.

