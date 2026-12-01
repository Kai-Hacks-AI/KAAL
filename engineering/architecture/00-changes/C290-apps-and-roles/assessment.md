# Assessment: the AID concept, and KAAL's use of it as one example

The concept (C290): the Dispatcher initiates, the Inspector attests, the Approver consents. Everything below is KAAL's use today, kept out of the diagram.

## Ownership today against the ruling

Ruling (Owner, 1 Dec, for now): Hosting owns the shared mechanics, Engineering owns the automation. Filed today: Review owns the Approver and Inspector, Release the Dispatcher, Hosting the standard (hosting/C212). So the filing differs from the ruling for the apps themselves; moving those records is a Change for the owners, not done here.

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
