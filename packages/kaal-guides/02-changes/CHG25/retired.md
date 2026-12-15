# Retired change Cases of CHG25

CHG25 is closed (ACT). A change Case dies with its Change. TC88 and TC89 are retired and their tests live on, unchanged in what they assert, in the permanent TC90 and TC91. The relation runs from the Case to the requirement: each declares `verifies` REQ19 in its own front matter, and REQ19 references no Test Case.

| Case | Case guid | Gap | Lives on as | What it checks |
|---|---|---|---|---|
| TC88 | `9506b81e-ad85-4467-9b6d-5c33db7608d2` | CHG25 GAP1 | TC90 (`11-requirements/test-cases/TC90-rh3-targeted-rehearsal.test.ts`, guid `2297039b-2b3c-4949-ad6b-b577f6ec6d45`) | RH3 exists, passes the definition gate, declares itself targeted at RH2 with basis and approval, runs twelve cells (four arms by three tasks, once each), and its marker states the qualification rule, HOLD, the instrument and target pinned apart, and that a targeted result is not equivalent to a full evaluation |
| TC89 | `2bcb240e-4d0e-4d3a-a02a-fede75b5fc08` | CHG25 GAP2 | TC91 (`11-requirements/test-cases/TC91-targeted-declaration.test.ts`, guid `3e7ae741-40fc-4230-b180-5a1a9230bb90`) | the `kaal.targeted` declaration is evidence, not a bypass: an earlier evaluation that exists, PASSES the gate, is not itself targeted and has a run or a reference; basis digests equal its pins; no agent-facing change; approval named; the result says it is not a full evaluation; a run names the approved earlier evaluation |

The ACT removes the two `02-changes/CHG25/gaps/*.case.test.ts` files. The CHG25 PLAN and the gap records stay as history. Recover a Case with `git show <commit before the ACT>:packages/kaal-guides/02-changes/CHG25/gaps/<file>`.
