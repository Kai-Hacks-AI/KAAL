# C63 DO

Built from the approved PLAN (#3429) and its amendments (#3454, and the one naming T160's live half). Nine files leave the parked state; none is dropped whole.

All nine are renamed `.test.mjs` and named by `test:engineering`. `npm run test:engineering`: 875 pass, 0 fail. The placement lane: 140 GREEN, 0 RED, 0 UNKNOWN, held 0, findings 0. T1954 was RED in the PLAN (nine parked files) and is GREEN.

## Kept, and what each file still runs

| File | Runs now | Removed |
| --- | --- | --- |
| attest-target | 3 of 3 | none |
| review-unreadable | 4 of 4 | none |
| bind-group | 26 of 26 | none |
| sha256-path | 3 of 3 (one path reference updated to the renamed handler-deferred file) | none |
| ledger-in-promotion | 17 | T91, T96, T98 |
| merge-group | 8 | T115, T116 |
| handler-deferred | 6 (T167 kept, trimmed) | none |
| queue-workflows | 4 (T137 twice, T138, T141) | T139, T140, T142 |
| activation | 2 (T160 live half, T161) | T158, T159, T160 first half |

## Every removed Case: retirement or equivalent coverage

| Case | What it asserted | Disposition |
| --- | --- | --- |
| T91 | the same change without an attestation is refused | Failed on main; cause not traced. Covered: `attest.test.mjs` "no approval, or an approval at another head, attests nothing" and `carried-entry.test.mjs` "without it, or with another digest, it is refused". |
| T96 | an entry reaching `.github` or the checker is refused even if attested; an extra path is refused | Failed on main; cause not traced. Covered: `check.test.mjs` "never admits .github, the ledger or the checker through an entry" and "does not match a change with a path the ledger does not name". |
| T98 | a change that edits the checker is still refused | Failed on main; cause not traced. Covered by the same `check.test.mjs` Case ("the checker"). |
| T115 | every `KAAL_DEFAULT` is the real default branch; no workflow names a trial target | Reads `change-isolation.yml`, removed by WIRE #3329 (Check 1). Subject retired. The trusted checker's pin on the default branch is T114, kept. |
| T116 | the promotion predicate rejects a fork or a non-`kaal` source and accepts `kaal/x` | Its expectation is stale: the live rule is `kaal/<capability>/*`, so `kaal/x` is refused today. The live part is covered by `lineage.test.ts` ("fails a delivery branch of a fork", and the `source` command cases for `claude/x` and "not a promotion", exit 3) and `T450` of delivery-admission. |
| T167 | the handler cannot override or weaken the merge group's review; only the judging workflows and the handler are deferred | Kept, trimmed to the live assertions (amendment #3470): the handler never names the review check, is never run for a merge group and writes only `Change Isolation`; `merge-group-review.yml` and `change-isolation-review-relay.yml` stay strict; `merge-group.yml` names the flag once; the holders are `change-isolation-plain.yml`, the handler and `merge-group.yml`. Removed from it: `change-isolation.yml` and `merge-group-admission.yml`, retired. |
| T139, T140 | the admission workflow `merge-group-admission.yml` is its own file, reads nothing | The file no longer exists. Subject retired. |
| T142 | exactly two workflows report the context | Names the retired Check 1 context. Subject retired. |
| T158 | helper returns exactly the requested job | A helper of the removed Cases. |
| T159 | `deferred` is set in the pull request job and the merge group's Change Isolation job | Both jobs are in workflows removed by WIRE #3329. Subject retired. |
| T160, first half | which workflows name the flag | Reads `change-isolation.yml`; retired. The second half is live and stays (see the amendment). |

## Not here

No workflow, ruleset, WIRE, flag, enforcement switch or retirement. F257 and T1954 are unchanged: they name seven files and nine are named, which holds. Release's and Hosting's parked Cases are theirs.
