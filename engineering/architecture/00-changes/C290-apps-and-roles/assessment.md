# Assessment: the AID concept, and KAAL's use of it as one example

The concept (C290): the Dispatcher initiates, the Inspector attests, the Approver consents. Everything below is KAAL's use today, kept out of the diagram.

## KAAL's realizations of the strategies today (illustrative)

Not universal sequences and not mandatory categories: this is what KAAL's own wiring does today, read from the same code, kept to show that the strategies can be realized. The CPO's one-at-a-time review decides what, if anything, is required.

| App and fact | Where it exists today (example) |
| --- | --- |
| Approver, Shaped | SYNC ancestry: the parents of the head are the base tip and main (`not-sync-ancestry` in `judgeApproval`) |
| Approver, Compliant | the Inspector's signed check at exactly this head, over every run of it (`verify Sync`) |
| Approver, Independent | not the app's own pull request, trusted execution (code of main, trusted trigger, head not checked out) |
| Inspector, Authentic | the verdict comes from the verify workflow's own completed run of the trusted file (release/C173 provenance) |
| Inspector, Bound | the pull request as it is now: open, same repository, collector base, and the head, base ref and base sha equal the verdict's |
| Inspector, Once | one check per head: a refused or second post posts nothing |
| Dispatcher, Ready | the ACT controls (demand Act, verify Act): C265 |
| Dispatcher, Unclaimed | no other open promotion carries these Changes: C266 |
| Dispatcher, Room | the seat (`oneAtATime`, capacity) |
| Dispatcher, Unmoved | the tip read right before the write is the revision evaluated |

Gaps: Dispatcher Ready and Unclaimed read the PR envelope today (title and body) until C265 and C266 land, and Room and Unmoved are inside the raise code, not controls a consumer wires. The Inspector's Once is a Case on the sign step, not a control.

## Does the Controls and Hosting split build cleanly?

Read from main on 1 Dec: `kaal-review/13-source/scripts/judge-approval.mjs`, `judge-app.mjs`, `engineering/release-management/05-src/promotion-raise/*`, Hosting's `app-declaration.ts`, the package dependencies. Hosting depends on no KAAL package; Review depends on Hosting; Controls may depend on Foundation and Hosting only. So Controls owning the judgements and calling Hosting for mechanics points the allowed way, and Hosting's role table must take the neutral act names as plain text, never import them.

**Already clean.** `judgeApproval` decides `approve` or `abstain` over data, reads and posts nothing. `decideRaise` and the seat policy (`seat.mjs`) are pure. Everything that touches GitHub already has a Hosting home: tokens, `postCheckRun`, `postReview`, `raisePullRequest`, `enableAutoMerge`, the role table. Controls already judges and signs per control.

**Not separable as it stands:**

1. `judgeApproval` carries platform and KAAL words as constants: the check name `verify Sync`, the signer slug `kaal-inspector`, the trigger `workflow_run`, and GitHub's head, base, parents and author. A neutral Approver needs neutral facts (work, revision, attestations by control id with their signer, author, trusted execution) with Hosting mapping GitHub onto them.
2. `raise.mjs` mixes dispatch policy (do not dispatch twice for one revision, refuse when the tip moved) with GitHub's REST calls, the `<!-- kaal-dispatch -->` body marker, the 422 text and `draft: true`. The policy is Controls', the calls Hosting's; today one file.
3. `decideRaise` reads KAAL's envelope (`ACT:` and `SYNC:` titles, the `## Change` body, `main`) and `gather.mjs` returns GitHub API shapes (`ahead_by`, `merged_at`). C265 already moves the decision to collector content; the facts still have to be neutralised.
4. `gather.mjs` is pure GitHub reading and belongs in Hosting; it sits in Release.
5. Hosting's `APP_ROLES` maps GitHub abilities per app name. It becomes the mapping of a neutral act to abilities, kept in step with Controls' record by a Case that Controls owns, since Hosting cannot import Controls.
6. `judge-app.mjs` judges App declarations, workflows and self-modification: GitHub App authority, not the neutral act. It stays with its owner or Hosting and is not part of the Inspector's concept.
7. Controls' library calls no GitHub and reads files only. Owning AID therefore means owning the neutral concept, record, diagram and judgements, not running an App. Workflows (`dispatcher.yml`, `dispatcher-raise.yml`, `sync-act.yml`), App ids and keys are KAAL's consumer wiring and must not ship in the published package (review/A3: the Skill stays free of KAAL's own Apps).

**The frame (Kai's model).** The app is clean on its own, uses mechanics only through Hosting, has a strategy per scope (the check), expects the consumer to wire controls to execute it, and serves many contexts with one workflow per context. Each part above is one of three moves:

| Part | Move |
| --- | --- |
| 1 `judgeApproval` constants (check name, signer slug, trigger) | neutralise: the scope of a context (which check, which signer) is configuration the consumer's workflow supplies, not a constant of the app |
| 2 `raise.mjs` policy beside REST | split: dispatch policy stays in the app, every call moves behind Hosting |
| 3 `decideRaise` envelope and GitHub-shaped facts | neutralise the facts; the decision reads content (C265) |
| 4 `gather.mjs` in Release | move behind Hosting |
| 5 `judge-app.mjs`, workflows, App ids | leave to the consumer and Hosting: the wiring, one workflow per context |

None of these is impossible; each needs a refactor Change in its owner's capability. This PLAN commissions none.

## Ownership today against the ruling

Ruling (Owner, 1 Dec, for now): Controls owns AID in 0.0.1, Hosting every GitHub mechanic. Filed today: Review owns the Approver and Inspector, Release the Dispatcher, Hosting the standard (hosting/C212). So the filing differs from the ruling; moving those records is a Change for the owners, not done here.

## Example mapping: KAAL's stations and lifecycle

Stations are the four conceptual ones of A108; the lifecycle is A106.

| App | Where KAAL uses it |
| --- | --- |
| Dispatcher | raises the PROMOTION once a collector's ACT has merged (RUBICON already crossed), at Promoting; the same for hotfix and wire branches |
| Inspector | signs the verdict of each control as a check at Integrating and Promoting (for example `verify Sync`); the Integrating placement is my reading, Review confirms |
| Approver | approves a clean SYNC at Promoting, only on the Inspector's signed check |
| none | Developing and Publishing carry no AID app |

## Observed against target

Read from main on 1 Dec: review/A3 and A5, release/C73 and C173, hosting/C212 and `app-declaration.ts` (role table), `.github/workflows/dispatcher*.yml`, `sync-act.yml`; PRs #3557/#3558 (C265, C266), #3507/#3508 (C258, C257); the Promoting thread's 1 Dec observations as filed in `control-timeline.md` section 8. Live rulesets and variables were not read; the observations are Promoting's, not re-verified here.



| Target | Observed | Gap |
| --- | --- | --- |
| Dispatcher raises a PROMOTION whenever a collector's ACT has merged | An ACT with a free-text body is skipped silently; a person raised it (C279, C168) | the decision reads the PR envelope; C265 moves it to collector content, PLAN only |
| One open promotion per collector | stale drafts stayed open for months; no sweep | C266 judges content, not stale drafts |
| Dispatcher raises, nothing more | raise still enables auto-merge itself without the `enable-auto-merge` ability (hosting/C212 "temporary authority gap") | open until Release and Hosting close it |
| Approver approves a clean SYNC on the Inspector's signed `verify Sync` | never auto-approved; approve is off; Kai hand-approved every SYNC and promotion | recorded as implemented, practised by a person |
| Inspector signs a verdict for every SYNC | `verify Sync`/`judge Sync` fail any hand-resolved SYNC, and neither is required | hand-resolved SYNCs are always a manual route |
| Approved PRs land fast | the merge queue enqueued within seconds and merged within minutes | none; manual bits: auto-merge method per route (SYNC MERGE, promotion SQUASH) and one re-run |

One reading in the drawing is mine: the Inspector at Integrating as well as Promoting (checks on pull requests into a collector, `verify Sync` on Promoting). Review owns the confirmation.

## Are the Publisher App and the Promoter needed?

| Planned duty | Covered by AID or existing mechanics? | Remaining gap |
| --- | --- | --- |
| **Promoter: merge promotions** | Yes. The merge queue merges approved PRs; the Dispatcher already holds `enable-auto-merge` (hosting/C212 role table) and Kai's approval is the gate. An App that merges would add a fourth write identity beside a working queue, and an App that approves never merges (C212). | only the auto-merge method per route is manual, and the C212 authority gap. Both are Dispatcher/Hosting work, not a new App. |
| **Publisher: create the release tag** (C256/C257/C258: `create-tags`, sole bypass actor of the tag ruleset) | No. The tag ruleset has an empty bypass list, so nobody can create a tag. None of the three AID apps may: Dispatcher is pull-requests only by design (C73), Inspector writes checks, Approver reviews, and the C212 role table gives none of them a tag ability. A tag pushed with `GITHUB_TOKEN` also starts no workflow (proof-steps.md). | an identity that may create tags and nothing else. The alternatives are a repository-role bypass (a person, which breaks "no admin bypass") or widening an AID app (breaks least privilege). The residual risk C258 states stays: the token cannot be narrowed to create-only. |

## Recommendation

No Promoter: the queue plus the Dispatcher's auto-merge cover merging, and the gaps are fixes to the Dispatcher, not a new app. The Publisher is a real fourth identity but not an AID duty (AID stays Approve, Inspect, Dispatch); it is needed only when tags are created automatically, so it can wait until after the first manual publish. Keep both out of the diagram unless you decide otherwise. Neither fits the three authorities: a Promoter would consent-and-merge in one app, which the concept forbids; the Publisher would be a fourth authority (create release tags) of its own.
