---
id: REQ16
guid: 0358b3b8-6d69-48a3-a723-e28f0f4b3697
---

kaal-tests owns the `T` id family, two letters and a number, local and for people (the `guid` is the identity): `TP<n>` Test Plan, `TS<n>` Test Suite, `TC<n>` Test Case, `TF<n>` Test Fixture and `TR<n>` Test Run. A Case id is `TC<n>`, a positive integer with no leading zero. `kaal-tests check-test-cases` reports each Case whose id is of another shape as a fact, `case-id-invalid`, in the same versioned report as the other findings, with no verdict. An id of another shape in an existing package switches when its file is next touched, and no sweep is required.

**Verified by:** A fixture package with Cases `TC1`, `TC2` and `TC12` gives no violation. Cases with ids `T-REQ2`, `TC`, `TC0`, `TC01`, `tc3` and `TST7` each give `case-id-invalid`, and nothing else is flagged.
