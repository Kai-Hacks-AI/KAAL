---
id: REQ17
guid: 95d4e63b-dfa1-467f-b39d-cf1537aa989c
---

# REQ17 - The package keeps a release readiness record

The package keeps `14-operations/release-readiness.md`, a living Markdown table of what stands between it and its first release. Each row names an item, its state and its release condition (approved, installed, demonstrated, or needs the Owner's go). Each row is either observed, a machine-observable state that agrees with its source (for example the `private` row agrees with `package.json`), or a decision, a human decision recorded as evidence with a reference and never inferred. Readiness is not capability completeness, and the record authorizes nothing: publication is the Owner's decision alone.


[TC85](test-cases/TC85-release-readiness.test.ts) shows it.
