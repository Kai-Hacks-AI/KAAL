# Retired change Case of CHG23

CHG23 is closed (ACT). A change Case dies with its Change, and REQ17 must not keep pointing at one. TC84 is retired and its tests live on, unchanged in what they assert, in the permanent TC85 (`11-requirements/test-cases/TC85-release-readiness.test.ts`, verifying REQ17), as PLAN amendment 1 and 2 state.

| Case | Case guid | Gap | What it checked |
|---|---|---|---|
| TC84 | `8bd13d07-d916-4a9c-b71b-a6bb8e9b424c` | CHG23 GAP1 | the readiness record exists; every required item (content on main, SHARES from npmjs, private flag, RH2 acceptance, verify kaal-guides red by design, Pick and Pack at main, Engineering, consumer demonstration, first publish) is present with state, release condition and kind; decision rows carry a reference; observed rows agree with their sources |

The ACT removes `02-changes/CHG23/gaps/GAP1-no-release-readiness-record.case.test.ts`. The CHG23 PLAN and the gap record stay as history. Recover a Case with `git show <commit before the ACT>:packages/kaal-guides/02-changes/CHG23/gaps/<file>`.
