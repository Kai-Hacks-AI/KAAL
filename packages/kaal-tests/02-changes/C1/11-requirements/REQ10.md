---
id: REQ10
guid: d33073b7-af40-4ea3-9beb-fca907815d20
---

kaal-tests owns the test model, the same in every package. A test is a test, whatever it verifies. It has five kinds, each with frontmatter `id` (local, for people) and `guid` (identity, which never changes):

- **TC** Test Case: one test. **TS** Test Suite: a set of Cases. **TP** Test Plan: a plan for running tests, that is which Suites in which context. It is not a PLANS plan. **TF** Test Fixture: what a test runs against. **TR** Test Run: one run and what it observed.
- TP n:m TS n:m TC, so a Case or a Suite is reusable in different contexts. A TF and a TR attach at any level: a Plan, a Suite or a Case.

For rc0 only the Case is implemented: its frontmatter holds `id: TC<n>` (a positive integer, no leading zero, unique within its package), its `guid` and `verifies: [guid]`. TS, TP, TF and TR are declared here and get their ids when first needed.

**Verified by:** Fixture Cases with ids `TC1`, `TC2` and `TC12` are accepted. The trace lists as facts, without a verdict, each Case whose id is not of that shape (`T-REQ2`, `TC`, `TC0`, `TC01`, `tc3`, `TST7`) and each id used twice in the traced package.
