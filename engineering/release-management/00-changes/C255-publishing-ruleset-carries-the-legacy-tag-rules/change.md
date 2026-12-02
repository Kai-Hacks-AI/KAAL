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

## Staging reference: how KHAI CVI stages a product on npmjs (not how rulesets are introduced)
Owner/CPO (2 Dec, comment on #3690): the KHAI CVI staging reference is about staging the **product on npmjs**. Intended cycle: main, protected RC tag, automated npmjs publication under the rc tag, test the distributed candidate; repeat with the next RC until validation succeeds; then main, protected final release tag, automated stable publication (`latest`), after explicit release approval. No functional change between the validated RC and the final release; version metadata (package.json, lockfile where applicable) changes and must be accounted for. This is the reason the tag ruleset exists: C255 protects the tags that start this cycle. It adds no step of it.

What `Kai-Hacks-AI/KHAI` actually does (read from `.github/workflows/publish-khai-cvi.yml` and `packages/khai-cvi`, main at 15e3de3; not assumed):
- One tag per version, `@kaihacksai/khai-cvi@<version>`, RC or stable (`-rc.N`), checked against a strict pattern. The package's `package.json` version must equal the tag: each RC and the final release are separate commits with their own version, so the version bump is the accounted-for difference.
- The workflow is **dispatched by hand** (`workflow_dispatch`, input: the tag), not started by the tag push, and only from `main`. The tag's commit must be an ancestor of that main commit.
- It builds from the tagged commit, regenerates `tokens.css` and fails if that differs from the committed one, packs, installs the tarball offline into a scratch project, and checks version, no dependencies and required files.
- The dist-tag is derived from the version: stable is `latest`, an RC is `next` (not `rc`). The Owner's text says "under rc": a point to confirm for KAAL.
- It does **not publish directly**. With `stage: true` it runs `npm stage publish` of the verified tarball, and **only the Owner** may dispatch that run (actor and triggering actor must be `kaihacksai`). Release approval is therefore the Owner's own step on a staged tarball, separate from the permission to create the tag. No step publishes without it.
- The tag is created by the maintainer; it is not protected by a ruleset there (no ruleset is in that repository's files). KAAL's difference: the tag creation is guarded by the ruleset of C256 (Publisher App only).
So for KAAL: **publishing entitlement** (who may create `@kaihacksai/*@*` tags: ruleset, C255 rules and C256 actor) stays separate from **release consent** (the Owner approving the staged candidate, then the final). The automation of RC publication and the stable approval are later Changes (Publishing, Release), not C255.

## Three different things, all needed (Owner, 2 Dec)
| | What it is | Example | Who sets it | Where C255 touches it |
| --- | --- | --- | --- | --- |
| **SemVer version** | the identity of a build: a candidate carries a prerelease (`-rc.N`), the final release none | `0.1.0-rc.1`, then `0.1.0` | the release content (package.json) | not at all: C255 only protects the tag that names it |
| **npm dist-tag** | a movable pointer on npmjs to one version, naming a channel | `latest` for stable; for candidates `next` (as KHAI CVI) or `rc` | the publication step, derived from the version (prerelease or not) | not at all; **choice for the Owner: `next` or `rc`** |
| **GitHub tag** | an immutable git ref `@kaihacksai/<name>@<version>`, its version equal to the SemVer version | `@kaihacksai/khai-cvi@0.1.0-rc.1` | **only the Publisher App** (entitlement, C256) | **this is the ref C255 protects**: creation, update, deletion, non_fast_forward |
The three must agree and none replaces another: the git tag fixes the commit, the SemVer version fixes what npmjs holds forever, the dist-tag only says which version a channel currently points to (it moves; the other two never do).

**Direction for the publication Change (Owner, 2 Dec: "same concept, including approval on npmjs"; then option 1 chosen: "1"):** KAAL follows the KHAI CVI concept for the approval and the dist-tags, with one difference decided by the Owner: the RC and the stable release come from the **same commit**. That commit carries the final version (for example `0.0.1`). The publish workflow stamps the prerelease version (`0.0.1-rc.1`) into the package it builds, **without committing it**. Both GitHub tags (`@kaihacksai/<name>@0.0.1-rc.1` and `@kaihacksai/<name>@0.0.1`) point at that one commit, and each tag equals the version it published, so what was trialled is byte for byte the code that ships. The stable needs its own publish, because npm cannot rename a version and a dist-tag move alone is not enough. Dist-tags: `next` for candidates, `latest` for stable. The Owner approves through the npmjs staged publish of the verified tarball. This replaces the earlier two-commit reading (KHAI CVI's own version-only bump). It is direction only: C255 protects the tag pattern either way, and the publication Change (Publishing and Release) implements it.

Delivery order of C255 itself, unchanged: C254 promotion, C255 JSON on main, Owner upload, verification of the live ruleset against the source (DRIFT), retire `old publishing` last. The old ruleset stays active throughout.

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
