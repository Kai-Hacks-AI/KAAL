# ACT - Engineering CHG70: known defects are judged per Case

This retrospective covers [CHG70](../../../../../../../engineering/.kaal/02-changes/CHG70/plan.md): PLAN [#5223](https://github.com/Kai-Hacks-AI/KAAL/pull/5223) (CPO approved), SYNC [#5227](https://github.com/Kai-Hacks-AI/KAAL/pull/5227) (CPO approved, Owner authorised) and DO [#5228](https://github.com/Kai-Hacks-AI/KAAL/pull/5228) (CPO approved), all merged on the collector `kaal/engineering/known-defects`.

## Test results

- TC757 to TC761 (Change Cases) are GREEN on the DO. TC762 (the Case of defect D1) is RED on purpose while D1 is open. TC725 now judges the Engineering scope only and is RED for the `kaal-publishing.yml` drift and the item 5 UNKNOWN. TC761 proves the partition keeps all the STD1 coverage of the old TC725.
- The affected scope (workflows folder, CHG26, CHG39, CHG46, CHG66, CHG67, CHG69, CHG70 and the defects folder) ran GREEN except for TC762, TC725 and CHG39 GAP3 (kept by Owner decision until CHG68 resolves the protection gap).
- Test debt, not product defects: TC45 (CHG26 GAP1) and TC635 (CHG46 GAP2) were updated for the current obligations. Five failing CHG66 Change-Case tests were retired because the enduring TC734 holds the same-named tests with identical assertions and passes. Nothing was retired only to make the row green.

## Liked

- The row now says what is known and what is new: "PASS with known defect" can never hide an unlisted red Case, and a green defect Case is a FAIL.
- D1 is a record plus one Case; fixing it removes the record.

## Learned

- Splitting by scope (capability vs engineering) is simpler than excusing single findings, and it keeps the partition checkable by one Case.
- A test run nested in a node test must delete `NODE_TEST_CONTEXT` from its environment.

## Lacked

- The row cannot read "PASS with known defect" yet: the Engineering half is not green. D1 and the Engineering findings (`kaal-publishing.yml` drift, the item 5 `|| true`) need their own WIRE and Change, each with the Owner's own go. The `defects` conf key reaches `main` only with the promotion, so the row reports ERROR on PRs until then.

## Longed For

Promotion by Promoting. No WIRE is needed for this Change.

## Closed

The Change step is closed on its collector `kaal/engineering/known-defects`. Nothing is claimed about `main` before the promotion. No WIRE and no ruleset write is made by it.
