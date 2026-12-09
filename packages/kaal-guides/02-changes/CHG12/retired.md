# Retired block Cases

Retired by CHG12 (Kai, 2026-12-09; TC11 by amendment 1). The three Cases were block Cases of Changes that are closed and on main. Each read a supplied Observer report (`KAAL_OBSERVER_REPORT`) bound to a commit (`KAAL_OBSERVED_COMMIT`), and nothing in the workflow supplies either for TC23 and TC32, so they read UNKNOWN; TC11 reads UNKNOWN because the supplied SHARES report is `complete: false`, which is a separate concern for SHARES and Engineering, not retired here and turned `verify kaal-guides` red on every GUIDES pull request. The delivery they checked is not in question: the evidence was accepted when each Change promoted (CHG7 on #4527, CHG3 at its own promotion), and the target Cases TC12 (CHG4's command) and TC19 (CHG5's TypeScript move) stay and keep proving it.

| Case | Case guid | Block | Block guid | What it checked | Last commit on main that holds it |
|---|---|---|---|---|---|
| TC23 | `c2d840f4-22bf-4821-ab41-143388ce9ec6` | CHG5 BLK1 "CHG4 is on main" | `f0545d73-d2b6-491b-be9d-4eb961a23c24` | a complete Observer report with TC12 GREEN, observed at a commit that is on main and holds CHG4's command Case | `82e4b36612e44f76ef29beb5872d1cd5a8a1e8ba` |
| TC11 | `8222a55a-df1f-4b08-8bac-2a2cc3f9f938` | CHG3 BLK1 "SHARES is delivered" | `472b87c9-8fca-41cd-870a-a2dc180dfab1` | supplied Observer reports with both SHARES supplier Cases (`2380de1b-e90c-4dbf-bbf2-f761082c26be`, `1ee08847-558a-4328-ad90-83e79bc1dc1e`) GREEN | `82e4b36612e44f76ef29beb5872d1cd5a8a1e8ba` |
| TC32 | `32c46489-4ab8-4567-a5fc-8f8ca281a681` | CHG7 BLK1 "CHG5 is on its collector" | `4e879dc1-b508-4a31-a5fe-263b49a062f2` | a complete Observer report with TC19 GREEN, observed at a commit on the CHG5 collector that holds it | `82e4b36612e44f76ef29beb5872d1cd5a8a1e8ba` |

What stays: the closed PLANs of CHG5 and CHG7 (they still name BLK1 as history), their DO and ACT records, and CHG7's `blocks/` runner files (`discover.ts`, `run-*.ts`), which are the split scripts and not Cases. Recover a Case with `git show 82e4b366:packages/kaal-guides/02-changes/<CHG>/blocks/<file>`.

What it taught: a block Case that needs evidence only a person or the workflow can supply keeps reading UNKNOWN after its Change closes. Footprint guards for closed Changes are parked until CHANGES is invested in.
