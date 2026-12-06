---
id: REQ6
guid: d8fe892a-9848-4e4b-91f5-649224b7c6a6
---

Conformance judges only what it can see, and says so. A numbered top-level folder (`NN-name`) that is not in the package layout and holds `.md` or `.test.ts` files is flagged by K1, so an invented folder such as `12-changes/` or `00-changes/` is never GREEN. A package in which no element is found (no `02-changes/C<n>/plan.md`) is UNKNOWN, reported apart from conformant, because nothing was observed.

**Verified by:** K5 on run-time packages: one with files in an invented numbered folder (flagged), one with no Change (UNKNOWN), and one with a placed Change (neither).
