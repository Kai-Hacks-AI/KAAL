# Retired change Case of CHG24

CHG24 is closed (ACT). A change Case dies with its Change. TC86 is retired and its four tests live on, unchanged in what they assert, in the permanent TC87 (`11-requirements/test-cases/TC87-publishable-manifest.test.ts`). The relation runs from the Case to the requirement: TC87 declares `verifies` REQ18 in its own front matter, and REQ18 references no Test Case.

| Case | Case guid | Gap | What it checked |
|---|---|---|---|
| TC86 | `4481b7c4-f353-47bc-af6e-13b24e666a28` | CHG24 GAP1 | the manifest has no `private`, `publishConfig.access` is `public`, `repository` (git URL of the KAAL repository, directory `packages/kaal-guides`), `homepage` and `bugs` are set, and the name and version are unchanged |

The ACT removes `02-changes/CHG24/gaps/GAP1-manifest-not-publishable.case.test.ts`. The CHG24 PLAN and the gap record stay as history. Recover a Case with `git show <commit before the ACT>:packages/kaal-guides/02-changes/CHG24/gaps/<file>`.
