# release/C233: review Sync drops the repository fallback reviewer (check 5, old concept)

## Reason
Check 5 (`approve Sync` and `review Sync`) is replaced: the plain `pull_request` workflows `sync-verify-plain.yml` and `sync-act.yml` run on `main` since WIRE #3383, and the old `pull_request_target` workflow `sync-review.yml` is already gone (CTL20 fell from 2 to 1, 30 Nov 13:55). No legacy workflow source or installed file of check 5 is left. What remains of the old concept is the person route: the repository variable `KAAL_SYNC_REVIEWER`, a fallback reviewer that `review Sync` asks when no Code Owner other than the author is listed. Kai decided to drop it (backlog B7, 30 Nov: he has two accounts, so CODEOWNERS covers the author case), and said check 5 can retire the old concept whatever the Approver probe finds: hand approval stays the interim. This PLAN is the source Change of that retirement. PLAN only: no DO until the CPO approves it, no WIRE.

## The contract
- `chooseReviewer` (`05-src/sync-review/review.mjs`) takes `owners` and `author` and no `fallback`: the first Code Owner who is a person and not the author, or null. A fallback passed by an old caller is ignored, never used.
- `review` (`05-src/sync-review/cli.mjs`) reads no `KAAL_SYNC_REVIEWER`. When a SYNC needs a person and none is eligible, it fails visibly as today; the message says to add a Code Owner to `.github/CODEOWNERS` and ask for a review by hand, and names no variable.
- The source `05-src/wiring/workflows/sync-act.yml` drops the one line that passes `vars.KAAL_SYNC_REVIEWER` into the `review` job. Everything else in it stays, including `KAAL_SYNC_APPROVE`, the Approver credential and the whole approve path.
- The header of `cli.mjs` stops naming the variable.

## Carried Cases that change (named here, not found in the DO)
release/T759 (release/C58) pins the fallback in three places. The DO changes only these, and nothing else in it:
- line 23: the fallback no longer takes over. `chooseReviewer({ owners: ['kaihacksai'], fallback: 'cpo', author: 'kaihacksai' })` is `null`.
- line 112: the failure message names `CODEOWNERS` and no longer names `KAAL_SYNC_REVIEWER`.
- lines 119 to 122: the input keeps `KAAL_SYNC_REVIEWER: 'cpo'` in the environment, and the expectation changes: it no longer turns the failing SYNC into a request; the run stays a visible failure (exit 1) with no `requested_reviewers` call. The legacy variable is proved ignored while present.
Every other assertion in T759 stays. We narrow what the Case may do, we do not weaken what it checks: a SYNC that needs a person and has none still fails visibly.

## Equivalent protection
Nothing is removed from what protects a merge. A SYNC is still approved only by the Approver (when `KAAL_SYNC_APPROVE` is `on`) or by a person who counts as a reviewer; the fallback only chose whom to ask. With the Approver's review not counted toward the required review (Hosting's probe, engineering/C66 in flight), hand approval by a Code Owner is the route, which this Change does not touch.

## Order
PLAN, DO, ACT into the collector `kaal/release/check-5-source-retirement`, promotion at the CPO's timing. Then one WIRE copies the changed `sync-act.yml` to `.github/workflows/sync-act.yml`, alone, from fresh main, under the Owner's own go. It must not run while the check 2 WIRE is open: one WIRE at a time. After the WIRE, Kai deletes the repository variable `KAAL_SYNC_REVIEWER` by hand (B7).

## Cases (executable drafts, RED today)
- T1932: `chooseReviewer` ignores a fallback and answers null where only the author is a Code Owner; `cli.mjs` and `review.mjs` do not mention `KAAL_SYNC_REVIEWER`; the failure message names `CODEOWNERS`. Red: the fallback is read and named.
- T1933: T759 no longer pins the fallback: it holds no expectation that a fallback takes over, and it proves the legacy variable is ignored when present: the failing SYNC with `KAAL_SYNC_REVIEWER: 'cpo'` in the environment and the author as the only Code Owner exits 1 and requests no reviewer (CPO review of the DO, 30 Nov). Red: T759 still pins the fallback or never sets the variable.
- T1934: the source `sync-act.yml` passes no `KAAL_SYNC_REVIEWER`, still reads `vars.KAAL_SYNC_APPROVE`, `vars.KAAL_APP_APPROVER_ID` and `secrets.KAAL_APP_APPROVER_KEY`, and the install is unchanged until the WIRE (`.github/workflows/sync-act.yml` is not in the DO's diff). Red: the source still passes the variable.

## DO
The `review.mjs` and `cli.mjs` edits, the one line of `sync-act.yml` (source), the three T759 edits, the rename of T1932 to T1934 to `.test.mjs` unchanged. Run the Cases of `05-src/sync-review`, C58, C65, C173 and C226 before and after.

## Not in this Change
No WIRE and no edit under `.github`. No `KAAL_SYNC_APPROVE` change and no move to flags.json (the rest of B7, after 2 December). No ruleset, App permission or credential change. No change to the Approver or its judge. No deletion of the repository variable (Kai, by hand, after the WIRE). Hosting's probe and the question whether the App's review counts stay with Hosting and Review.
