---
id: REQ31
guid: 6995b300-1005-4e0d-b726-10411f7a0f62
---

# REQ31 - The package keeps a release readiness record

The package keeps `14-operations/release-readiness.md`, a living Markdown table of what stands between it and its first release. Each row names an item, its state and its release condition (approved, installed, demonstrated, or needs the Owner's go), the source of the state, and its kind. A row is either observed, a machine-observable state that agrees with its source (for example the `private` row agrees with `package.json`), or a decision, a human decision recorded as evidence with a reference and never inferred. Readiness is not capability completeness, and the record authorizes nothing: publication is the Owner's decision alone. The record carries a row for the independent consumer demonstration, which is a publication gate.
