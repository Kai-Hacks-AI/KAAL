# PLAN - CHG35, a delivery needs a valid release tag

## Intent

Kai (2026-12-13, release-control ruling): publication must be blocked without a valid release tag, as an enforced precondition and not a procedural reminder. Ownership: PACKAGES owns the publication preconditions, ENGINEERING enforces them in the publishing workflow, RELEASES governs the delivery route, the Owner authorizes publication. This Change is the PACKAGES side: Ship refuses unless the release tag stands for the authorized artifact. It adds no verb and no new family of keys.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-ship-needs-a-valid-release-tag.md) | Ship never reads the release tag. `bind` can compare the tag with the receipt, but nothing requires it before delivery; the authorization's `sourceRevision` is optional and not a gate. | [REQ34](../../11-requirements/req34.md): Ship refuses (FAIL when contradicted, UNKNOWN when the evidence cannot be obtained) unless the tag `<name>@<version>` exists, resolves to the authorization's `sourceRevision`, stands for the receipt's identity, name, version and integrity match the authorization, and the tag is protected. |

Change Case: [TC85](gaps/GAP1-ship-needs-a-valid-release-tag.case.test.ts), RED today: without the check Ship stages. It covers the repository missing, the tag missing, the tag at another commit and an authorization without `sourceRevision`, each refused before npm is asked. The positive (every condition holds, Ship stages) and the protection condition are added by the amendment below; the DO promotes the enduring Case that verifies REQ34.

## Three identities (CPO handover, 2026-12-13)

The release tag, the authorization and the artifact are three different things and are never substituted for one another:

| Identity | What it is | Where Ship reads it |
| --- | --- | --- |
| Source commit **M** | the exact source revision the authorized artifact was built from | `authorization.sourceRevision`; the release tag `<name>@<version>` points here |
| Authorization or dispatch commit **A** | the later revision that carries the authorization record or runs the publishing workflow | the repository's revision that holds the authorization file; M must be an ancestor of A, and A never replaces M as the tag target |
| Artifact identity | the content digest and the tarball integrity of the authorized package | the Pack receipt: its identity digest is compared with the content at the tag (what `bind` does), its tarball integrity with `authorization.integrity` (what Ship does) |

Each is checked against its own source. The tag resolving to A, or the receipt matching only one of the two digests, is a FAIL.

## Refusal conditions

Ship refuses (FAIL when contradicted, UNKNOWN when the evidence cannot be obtained) when: the tag is absent; the tag resolves to a commit other than M; the authorization names no M; the content at M has another identity than the receipt; name, version or tarball integrity differ from the authorization; the authorization is not carried by a revision of which M is an ancestor; the tag is not protected against mutation and deletion; or **a required pre-publication provenance relationship cannot be established**. The last one is stated by the CPO and defined by Engineering: how the provenance of the publishing workflow (dispatched at A, from source M) shows the relationship between the identities without weakening verification or changing what the tag means. PACKAGES reads what Engineering and HOSTS name as that evidence (BLK2) and refuses when it is absent or contradicts the relationship; it defines no provenance logic itself. Pre-publication controls and post-publication Confirm stay distinct: Confirm verifies the published artifact and its provenance afterwards.

## What the DO does

- Ship takes the repository the tag is read from (the option `bind` already uses, `--repository <dir>`), makes `sourceRevision` mandatory for a delivery, and checks the tag before the existing gates reach npm: exists, resolves to `sourceRevision`, the content at the tag has the receipt's identity (the helper `bind` uses; no second implementation).
- Name, version and integrity against the authorization are the checks Ship already makes; they stay.
- The existing Ship Cases that deliver (TC69, the CHG30 and T4 Cases) gain a tagged repository in their fixture; a Case change in the DO is first its own narrow amendment of this PLAN, listing them.
- `bind` stays internal (CHG26); Ship reuses its helper.

## Protected tag: the evidence Engineering supplies (BLK1, settled by Engineering CHG62 #5102)

Ship reads the tag-protection observation Engineering supplies; PACKAGES defines no shape of its own. For the tag ref `refs/tags/<name>@<version>` the observation states `{rulesetId, target: tag, enforcement: active, covers: <ref> (included, not excluded), rules: includes update, deletion, non_fast_forward, bypassActors: []}` with the verdict PASS (protected), FAIL (no active tag ruleset covers the ref, a rule is missing, or a bypass actor exists) or UNKNOWN (the API cannot be read). Ship gives the observation to the delivery as one more input next to `--protection`, which is the existing evidence of the policy's destination protection and is unchanged. The input name (`--tag-protection <file>`) is the one new element of this Change; nothing on main fits, and it mirrors `--protection`.

Ship judges the observation against the tag it checked: `covers` equals `refs/tags/<name>@<version>` of the receipt; `enforcement` active; the three rules present; no bypass actor. Contradicted is FAIL, an unreadable or absent observation is UNKNOWN, and neither delivers. Ship does not call the rulesets API: reading GitHub is Engineering's and HOSTS' work, Ship reads the file.

The Cases for this condition (the observation missing, covering another ref, a missing rule, a bypass actor, enforcement not active, and the positive) need the tagged fixture that the DO builds, so they are written as the narrow PLAN amendment that starts the DO, before any implementation. The workflow order is Engineering's: guard, tag, tag protection, then Ship; `--repository` and `--tag-protection` are passed by Engineering's later DO, and any WIRE needs the Owner's go.

## Not this Change, and limits stated

- **Manual publication (explicit open decision for the Owner).** The Owner wants enforcement, not manual compliance. The first rc.0 is published by hand with `npm publish`, and a Ship gate cannot stop a command that does not go through Ship. Options, with what each really enforces:
  1. **Manual publication goes through Ship's gate.** Ship (or the library function behind it) runs the preconditions and then publishes the exact authorized tarball for a first publication, instead of the human running `npm publish`. This is the only option that enforces. It needs two decisions that contradict today's rules: Ship's "no direct publish" (the policy refuses `release: immediate`) would admit one narrow case (`firstPublication: true`), and HOSTS would need a publish function next to `stagePublish` (HOSTS is zero-dependency and owns the npm abstraction). Kai's 2FA step stays his.
  2. **A read-only precondition check Kai must run, bound into the record.** The same function without delivering: its result file is referenced by digest in the authorization, and Confirm FAILs afterwards when the result is missing or contradicted. It detects, it does not prevent: a human can still publish without it.
  3. **Procedure only.** The conditions are checked by the procedure and by Confirm after. Not enforcement; stated only so it is not mistaken for it.
  **Recommendation:** option 1 for `firstPublication`, as it is the only one that meets "enforced". Until decided, PACKAGES applies option 2 to rc.0 as evidence and labels it as detection. Nothing is implemented by this PLAN.
- **Provenance before publication.** Showing that provenance verification works before publication, on controlled evidence, is HOSTS and Engineering's with PACKAGES' Confirm; it is a separate Change. This PLAN touches no provenance logic.
- The workflow that supplies `--repository` and enforces the order is Engineering's composition; a WIRE needs the Owner's go.

## Needs and order

BLK1 Engineering: the tag-protection observation (shape settled by CHG62 #5102; the block is met when its observation is on main). BLK2 Engineering and HOSTS: the pre-publication provenance relationship evidence (what shows source M, dispatch A and the artifact tie together before publication, on controlled evidence). TC85's four conditions need nothing from either; the protection condition, the provenance condition, the A-descends-from-M condition and the DO wait for them, and each is then its own narrow amendment with its Case.

## Scope

PLAN only. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change, no version change.
