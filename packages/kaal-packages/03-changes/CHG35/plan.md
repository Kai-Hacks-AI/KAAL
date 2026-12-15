# PLAN - CHG35, a delivery needs a valid release tag

## Intent

Kai (2026-12-13, release-control ruling): publication must be blocked without a valid release tag, as an enforced precondition and not a procedural reminder. Ownership: PACKAGES owns the publication preconditions, ENGINEERING enforces them in the publishing workflow, RELEASES governs the delivery route, the Owner authorizes publication. This Change is the PACKAGES side: Ship refuses unless the release tag stands for the authorized artifact. It adds no verb and no new family of keys.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-ship-needs-a-valid-release-tag.md) | Ship never reads the release tag. `bind` can compare the tag with the receipt, but nothing requires it before delivery; the authorization's `sourceRevision` is optional and not a gate. | [REQ34](../../11-requirements/req34.md): Ship refuses (FAIL when contradicted, UNKNOWN when the evidence cannot be obtained) unless the tag `<name>@<version>` exists, resolves to the authorization's `sourceRevision`, stands for the receipt's identity, name, version and integrity match the authorization, and the tag is protected. |
| [GAP2](gaps/GAP2-no-reusable-release-tag-verification.md) | Nothing verifies the release tag apart from a delivery. `bind` is internal, needs a Pack receipt and takes no expected commit. | [REQ36](../../11-requirements/req36.md): a verification of correspondence between a release tag and an expected source commit M, reusable by Ship, by Engineering's workflow and by whoever judges readiness. |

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

- **rc.0, the manual first publication (decided by Kai, 2026-12-13): a controlled artifact handoff.** The control is on the artifact and the gates, not on the final registry action. Before the tarball is released for Kai's manual `npm publish`, Engineering's workflow builds and verifies the exact artifact, enforces the evaluation, authorization and tag preconditions, and produces the approved tarball with its integrity evidence; it releases that tarball only when every gate has passed. Kai then publishes exactly that tarball by hand, and Confirm checks afterwards that the published integrity equals the handed-off artifact. This is not Ship publishing and not procedure only. A deliberately non-compliant publisher with direct npmjs access could still bypass it: a residual access-control risk that trusted publishing narrows after rc.0, not a reason to drop the controlled workflow.
  **What this means for PACKAGES:** the preconditions of this PLAN are one function, used twice and never duplicated: by Ship before it delivers, and by Engineering's workflow before it releases the tarball for the manual publish. The DO therefore implements the preconditions as a library function (the same style as the `ship` and `confirm` entries) that Ship calls, and exports it. Whether the workflow reaches it through a command form, and which one, is settled with Engineering in their handoff PLAN; this PLAN adds no verb, and any command form is a narrow amendment. The handoff itself (what the workflow builds, releases and records) is Engineering's.
- **Provenance before publication.** Showing that provenance verification works before publication, on controlled evidence, is HOSTS and Engineering's with PACKAGES' Confirm; it is a separate Change. This PLAN touches no provenance logic.
- The workflow that supplies `--repository` and enforces the order is Engineering's composition; a WIRE needs the Owner's go.

## Amendment 1: the release-tag check apart from delivery (Kai, 2026-12-14)

The Owner agreed the separation of responsibilities: PACKAGES owns the verification capability and its enduring Cases; Engineering supplies the context and runs the check at the right lifecycle gate; PLANS consumes the reported outcome. It was raised by a release prerequisite that is objectively verifiable (the tag exists and points at the authorized source commit) yet depended on a worker establishing it by hand. This amendment is product design, not approval of an implementation, and the DO stays held (below).

**The check.** One function verifies the correspondence between a release tag and an expected source commit M, and nothing else. It is the function the PLAN above already names ("one function, used twice"), now also a check of its own: Ship calls it for its tag gate (GAP1), and anyone can call it without a delivery, a Pack receipt or an authorization. It is generic: it knows nothing about GUIDES or any one package.

| Situation | Outcome |
| --- | --- |
| the tag exists and resolves to M | PASS |
| the repository of record was read and has no such tag | FAIL |
| the tag resolves to another commit than M | FAIL, with the expected and the observed commit in the result |
| the repository of record is not named, cannot be read, or the local clone is all there is | UNKNOWN |
| a misuse (an unknown option, a missing argument) | ERROR |

**Acceptance conditions (Kai, 2026-12-14).**

1. **Tag semantics.** A lightweight tag and an annotated tag both resolve to the commit they point at (an annotated tag is peeled to its commit); either must equal M.
2. **Evidence authority (corrected on the CPO's review of #5168).** Both PASS and FAIL need authoritative evidence, and the absence of a configured remote does not establish it: a repository with no remote, a clone whose remote configuration was removed and an incomplete clone are exactly the cases a missing tag could be a false FAIL, and a stale local tag a false PASS. Authority is stated, never inferred: the caller names the repository of record with `--remote <name, url or path>` (the new input; a path names a repository that is its own authority) and the check reads the tags there with `git ls-remote`, so a clone that has not fetched the tag still gives the right answer. A successful read that shows the tag at M is PASS, one that shows no tag or another commit is FAIL. Without `--remote`, or when the read fails, the answer is UNKNOWN, whatever the local clone holds. Where HOSTS offers a git read that fits, the check uses it, since HOSTS abstracts git; where it does not, the check says so and reads git itself, as `bind` does today.
3. **Result contract.** The check speaks the SHARES command contract (result, statuses and exit codes 0, 1, 2, 3), and its diagnostics identify the expected and the observed commit. The check defines no vocabulary of its own.

**Correspondence, not authorization.** The check verifies that the tag stands for M. It does not decide whether M was authorized or whether publication may proceed; it reads no authorization (an authorization is not an input, and offering one is a misuse), creates no tag, and implies no go. Authorization is the Owner's and stays Ship's input (GAP1); a PASS here is evidence that the readiness judgement may use, nothing more.

**Command form (the one decision this amendment asks for).** Nothing on main fits: `bind` is internal and takes a receipt (CHG26). The PLAN of CHG29, merged on its collector, already fixes the family `verify package <what>` for checks apart from delivery. This amendment proposes `kaal-packages verify package tag <repository> <name@version> --commit <M> --remote <name, url or path>`, so PLANS and Engineering can run it without a new verb. If the Owner prefers another form, only the one line `FORM` of the Case changes. The check is a public command only through that form; `bind` stays internal and Ship reuses the same function.

**Cases.** [TC91](gaps/GAP2-no-reusable-release-tag-verification.case.test.ts), RED today (the command does not exist): a lightweight tag at M is PASS; an annotated tag at M is PASS; a missing tag in the repository of record is FAIL and no tag is created; a tag at another commit is FAIL with both commits in the result, lightweight and annotated; an incomplete clone with its remote configuration removed gives UNKNOWN whether the tag is present locally or not, never PASS and never FAIL; a repository with no `--remote` is UNKNOWN even when it has the tag at M; an unreachable remote is UNKNOWN; a clone that lacks the tag is PASS when `--remote` names the repository of record and it has the tag at M; an unreadable repository is UNKNOWN; an authorization offered is a misuse; the result conforms to the SHARES contract. The DO promotes an enduring Case that verifies REQ36.

**Needs.** None for this check. BLK1 and BLK2 concern the protection and provenance conditions of Ship, not correspondence between tag and commit. Ship passes the same `--remote` to the same function, so the Ship Cases (TC85, TC69, the CHG30 and T4 Cases) name the repository of record in their fixtures; TC85 is amended below accordingly. The DO of this check may therefore be raised separately from the Ship gate, and it counts as ready when this amendment is merged and the Owner has settled the command form.

## Needs and order

BLK1 Engineering: the tag-protection observation (shape settled by CHG62 #5102; the block is met when its observation is on main). BLK2 Engineering and HOSTS: the pre-publication provenance relationship evidence (what shows source M, dispatch A and the artifact tie together before publication, on controlled evidence). TC85's four conditions need nothing from either; the protection condition, the provenance condition, the A-descends-from-M condition and the DO wait for them, and each is then its own narrow amendment with its Case.

## Scope

PLAN only. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change, no version change.
