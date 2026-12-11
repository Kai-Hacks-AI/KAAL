# Retired change Cases of CHG9

Retired by CHG17 amendment 2. CHG9 (the eval standard) is closed and on main. Its six gap Cases drive the built `verify eval` against folders built with the first standard's two arms (`A`, `B`) and its own fixture, so they contradict the amended [REQ10](../../11-requirements/req10.md) (BASS, outcome tasks, run snapshot) and would stay RED for ever. The permanent Case that verifies REQ10, [TC43](../../11-requirements/test-cases/TC43-eval-standard.test.ts), carries the same checks (files and marker, piloted tasks, run setup, runs, unique ids, valid digests) in the amended form, so what they proved is not lost. A change Case dies with its Change.

| Case | Case guid | Gap | What it checked |
|---|---|---|---|
| TC38 | `78862631-6563-433e-aa0c-7c4b04416eb8` | CHG9 GAP1 | two files and a marker |
| TC39 | `a04ca918-d89c-4541-ab68-aa8ee5aa784d` | CHG9 GAP2 | tasks are piloted |
| TC40 | `a7c34e4e-9b1d-4f55-8d0a-0c6d1f0c5b27` | CHG9 GAP3 | the run setup is in the definition |
| TC41 | `1b6f0d3c-52e7-4c19-a0b8-7e4f9d2c6a35` | CHG9 GAP4 | runs are checked |
| TC61 | `8f70d5c7-f153-4a1d-a654-b98394a07e42` | CHG9 GAP5 | ids are unique |
| TC62 | `7d93a5e0-74d9-48d5-9c50-7251dcb759aa` | CHG9 GAP6 | digests are checked |

The DO removes the six Case files and their fixture `02-changes/CHG9/gaps/eval-folder.ts`. The CHG9 PLAN and gap records stay as history. Recover a Case with `git show <commit before the DO>:packages/kaal-guides/02-changes/CHG9/gaps/<file>`.
