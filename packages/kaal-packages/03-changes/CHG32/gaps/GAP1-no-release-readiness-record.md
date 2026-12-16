---
id: GAP1
guid: c68982a8-24f6-4e48-9e67-423ddd66ab3c
targets: [6995b300-1005-4e0d-b726-10411f7a0f62]
---

# GAP1 - the readiness record is stale and unverified

**Current:** `14-operations/release-readiness.md` is a two-column table written at the CHG8 DO. It still says Ship and Confirm are built "against a disposable destination only", that CHG10 and Engineering TC8 are needed, and that SHARES is not on npmjs. Nothing checks it against the package, and it has no row for the demonstration, the evaluation, Pick and Pack, the tag or the publication.

**Target:** [REQ31](../../../11-requirements/req31.md). The record is rewritten as a table of item, state, release condition, source and kind, with the rows the Case names. Observed rows agree with `package.json`, the lock and the Change folders; decision rows carry a link or a reference.
