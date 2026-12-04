---
id: REQ10
guid: d33073b7-af40-4ea3-9beb-fca907815d20
---

A Case's local id is `TST<n>`, the same in every package: a positive integer, no leading zero, unique within its package. A Case's frontmatter holds `id: TST<n>`, its `guid` (the identity, which never changes) and `verifies: [guid]`. kaal-tests owns this standard. A test is a test, whatever it verifies.

**Verified by:** Fixture Cases with ids `TST1`, `TST2` and `TST12` are accepted. The trace lists as facts, without a verdict, each Case whose id is not of that shape (`T-REQ2`, `TST`, `TST0`, `TST01`, `tst3`) and each id used twice in the traced package.
