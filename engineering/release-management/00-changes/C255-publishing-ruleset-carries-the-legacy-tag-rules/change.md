# release/C255 PLAN: the publishing ruleset source carries the legacy tag rules and the real-tag pattern (S6)

## Reason
The live ruleset `old publishing` (26921478) holds four rules (creation, update, deletion, non_fast_forward) on `refs/tags/trial-*@*`, no bypass. The replacement `40 - publishing` (27372147) holds only `update` on the same pattern, so the old one cannot be retired without losing protection. Owner (30 Nov): "tags are protected", "tag -> release -> npmjs". Owner (2 Dec): raise this PLAN now, in parallel; C254 keeps its place in the promotion queue; the old ruleset stays operational until its replacement is verified. This PLAN says what the source says; it authorizes planning only.

## Target source (`05-src/wiring/rulesets/publishing.json`) and declaration (`stages.json`, Publishing)
- `include`: `refs/tags/trial-*@*` and the real release tags `refs/tags/@kaihacksai/*@*`, in that order (`targets`).
- `rules`: creation, update, deletion, non_fast_forward (`rules`), as in the legacy ruleset.
- `bypass_actors`: empty (`bypass` absent). No admin bypass, no actor.
- `enforcement` stays `active` as in the source; `name` stays "40 - publishing".
The declaration and the source change together in one DO, judged by `verify Stages` as read by C254's judge (hence C254 must be on main first).

## Two things kept apart
- **Publishing entitlement**: who or what may create a real release tag. It is a ruleset matter (the bypass list), granted to the one Publisher App in release/C256, never to a person. In C255 nobody has it.
- **Release approval**: the Owner's go to release (and publish to npmjs). It is a decision of a person, bound to a revision, outside the ruleset. The ruleset never encodes it, and holding the entitlement never implies approval. Consequence: until C256, no real release tag can be created, which is intended; the first npmjs publish stays manual by the Owner.

## Staging (KHAI CVI staging pattern, as a reference)
Reading used here, to be confirmed by the Owner: introduce a rule in stages, each observable before the next: (1) declare in `stages.json` and judge, (2) the source lands on main through a Change, (3) the Owner imports it by hand, (4) the live ruleset is verified against the source (DRIFT), (5) only then the old ruleset is retired. Delivery order: C254 promotion, C255 JSON on main, Owner upload, verification, retire `old publishing`. The old ruleset stays active throughout; the two overlap (stricter wins), so there is no gap.

## Equivalent protection
Nothing is weakened: after upload, `trial-*@*` has the same four rules as before, real tags gain them too. Retirement of the old ruleset is a later step on the Owner's own go.

## Cases (drafts, RED today)
- T2009: `publishing.json` holds exactly the declared patterns, in order. Red: only the trial pattern.
- T2010: it holds exactly the four declared rule types. Red: only `update`.
- T2011: the bypass list is empty and the declaration states no `bypass`. Green today; guards that no actor appears.
- T2012: `verify Stages` fails when the source drops `non_fast_forward` or the real pattern (RED against drift).
Ids provisional until the DO.

## Not in this Change
No import, WIRE, retirement of `old publishing`, bypass actor, App, flag or permission change. The Owner uploads the JSON himself, one ruleset at a time. No DO until the Owner's go and the C254 promotion.
