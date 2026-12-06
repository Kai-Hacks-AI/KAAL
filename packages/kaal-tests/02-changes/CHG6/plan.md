---
id: CHG6
guid: 4d8b08c6-c7da-4c0d-8564-da58a63b6307
---

# PLAN - kaal-tests: the T id family

## Why

Kai assigned the `T` id family to kaal-tests (5 December): `TP`, `TS`, `TC`, `TF` and `TR`. REQ10 in C1 already declares the test model, but C1's DO is not done and nothing on `main` states the family or checks a Case id. Other packages still name Cases their own way (`T1`, `P4`, `K2`).

## Move: current to intended

One small requirement in the enduring solution, REQ16. The gap GAP1 and its change Case are the only parts that live in this Change. The Change is named CHG6 and the gap GAP1, the CHANGES id standard (CHG4); C1 to C5 keep their names until next touched, and every guid is preserved.

- **The family.** kaal-tests owns the `T` family, two letters and a number: `TP<n>` Test Plan, `TS<n>` Test Suite, `TC<n>` Test Case, `TF<n>` Test Fixture, `TR<n>` Test Run (results belong to the Run). The ids are local, for people; the `guid` stays the identity. Two letters keep the family short and leave the three-letter ids to standalone kinds (REQ, NFR, GAP, BLK, CHG).
- **Decided by the Owner (5 December):** the family stays at two letters, and `TR` is the Test Run; results belong to the Run, not to a separate kind.
- **One check.** `kaal-tests check-test-cases` reports a Case whose `id` is not `TC<n>` (a positive integer, no leading zero) as the ninth fact `case-id-invalid`: `T-REQ2`, `TC`, `TC0`, `TC01`, `tc3`, `TST7`. Duplicates stay with REQ10's trace in C1. Only the Case is implemented now, since only Cases exist.
- **No sweep.** An id of another shape in an existing package switches when that file is next touched. Nothing here edits another package.

## Cleanup carried here (CPO review of #3941)

C4 is promoted and stays as it was; its stale lines are not amended. The cleanup lives in this active Change instead: the five C1 blocks (B1 to B5) named their own Case file (`its Case (B1-....test.ts ...)`), which is a stored link back to a Case, the relationship REQ13 prohibits. They now say that a Case that `verifies` the guid provides the evidence, found by the reverse lookup and never named. REQ13's fixture prose says "a block that names no Case". Wording only: no id, guid or `verifies` changes.

## What this Change contains

- REQ16, with a target Case beside it (a fixture package: good ids not flagged, bad ids flagged with `case-id-invalid` and nothing else).
- [GAP1](gaps/GAP1-the-t-family.md) (target REQ16), with its own change Case that tests the delta directly, not by running the target Case. Both Cases are RED today.

## Out of scope

TS, TP, TF and TR as files (C1's DO), duplicate ids (REQ10's trace), renaming ids in other packages, and the CHANGES, PLANS and BLOCK id families. No DO is authorized.
