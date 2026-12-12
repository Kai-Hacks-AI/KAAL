# Retired change Cases of CHG22

CHG22 is closed (ACT). A change Case dies with its Change, and REQ6 must not keep pointing at one. TC80 and TC81 are retired and their four tests live on, unchanged in what they assert, in the permanent TC83 (`11-requirements/test-cases/TC83-consumer-agents.test.ts`, verifying REQ6), as PLAN amendment 1 states.

| Case | Case guid | Gap | What it checked |
|---|---|---|---|
| TC80 | `2889d096-6897-415c-b924-fdd41d719760` | CHG22 GAP1 | the manifest declares the consumer `AGENTS.md` source, a regular file inside the package that is not the development file; the two files differ and `files` lists `AGENTS.md` |
| TC81 | `5616dccc-e765-439e-bef1-9a80ff1991e1` | CHG22 GAP2 | every link of the consumer file exists in the delivered package and every link of the development file exists in the source package |

The ACT removes `02-changes/CHG22/gaps/GAP1-consumer-agents-declared.case.test.ts` and `GAP2-agents-links-resolve-where-read.case.test.ts`. The CHG22 PLAN and the gap records stay as history. Recover a Case with `git show <commit before the ACT>:packages/kaal-guides/02-changes/CHG22/gaps/<file>`.
