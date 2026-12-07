# PLAN - CHG10, the first governed publication of BOOTS 0.0.1-rc.0

## Intent

The first real delivery through PACKAGES: **`@kaihacksai/kaal-boots` 0.0.1-rc.0 is published to npmjs on the dist-tag `next`**, governed, and then confirmed. It goes Pick, Pack, Ship, Confirm, and those are the only steps: Ship delivers to npmjs, automated and bound to the verified Pack receipt, and Confirm independently verifies the result. CHG8 (the delivery mechanism, planned in its own collector) is developed and verified against a disposable destination. This Change points that mechanism at npmjs. It is blocked until what a real publication needs and the mechanism cannot give itself is in place. The release is a candidate: the stable 0.0.1 and the dist-tag `latest` are separate later steps.

## Three different facts

A governed release rests on three facts that are not the same evidence and are not collapsed into one.

1. **Namespace protection.** The tag namespace `@kaihacksai/<name>@<version>` is protected, so only the release process can create a tag in it and nobody can move or delete one. This is evidence about a ruleset and says nothing about any one version. It is BLK1.
2. **Release tag existence.** For the exact version being shipped, the tag exists. This is a fact about that version, and only after the publication has been confirmed. It is checked per release and is not implied by (1).
3. **Exact shipped source identity.** The tag points at the exact source that Pick selected and Pack packed: the package identity of [REQ11](../../11-requirements/req11.md) (SemVer plus content digest) of the shipped artifact equals the identity the tag stands for. A tag at some other commit, or a tarball other than the verified Pack artifact, is not the release.

Facts (2) and (3) are the release tag agreement of the deferred [REQ12](../../11-requirements/req12.md). This Change does not decide its mechanism. It states that Ship's authorization binds name, version and integrity of the exact Pack artifact, and that none of the three facts stands in for another.

## Blocks

PACKAGES drives both needs. Each is a need only, with no solution.

- [BLK1](blocks/BLK1-protected-release-tag.md): the namespace protection of fact (1). Engineering, as the consumer, places the publishing ruleset in its own `engineering/kaal/` folder and Kai uploads it as a WIRE with his own go. PACKAGES writes into neither. [TC24](blocks/BLK1-protected-release-tag.case.test.mjs) reads the Observer report of Engineering's Case TC1 (guid `6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e`, Engineering PLAN #3973).
- [BLK2](blocks/BLK2-verified-delivery-mechanism.md): the verified delivery mechanism of CHG8. [TC25](blocks/BLK2-verified-delivery-mechanism.case.test.mjs) reads the Observer report of its enduring Cases TC4 (Ship) and TC5 (Confirm).

Both Cases read UNKNOWN without a complete successful observation, never GREEN. No RED is manufactured. While either block is not GREEN on main, the actual Ship authorization stays blocked.

## Gaps

The gap of this Change, a real Ship that refuses without the evidence of the destination's required protections and without the binding of its authorization to the exact artifact, is written once CHG8's interface exists, as a narrow amendment to this PLAN. HOSTS owns the GitHub App abstraction and the Publisher's GitHub integration, not the Publisher's publishing responsibilities, so none of that is scoped here.

## Scope

PLAN only. No publication, WIRE or ruleset change happens in this Change without Kai's explicit go for the exact artifact.

## Amendment: Ship delivers, Confirm verifies, the consumer governs

Kai and the CPO (2026-12-05): follow the established KHAI-CVI publication model with the four steps Pick, Pack, Ship and Confirm. For npmjs, Ship is automated to the destination, including the actual push, and bound to the verified Pack receipt. npmjs governs its own staging and approval lifecycle, and whether the consumer stages or publishes at once is the consumer's decision, not KAAL's. Confirm independently compares identity, integrity, staging status, publication status, dist-tag and availability with the expected destination state, as far as npmjs exposes them, and what is unobservable is UNKNOWN. BOOTS is the first package through the whole flow. GitHub orchestration comes later and commissions this same portable mechanism, CHG8's Ship and Confirm, rather than a second one.

Two CPO conditions from the review of this PLAN stay with the gap amendment: the exact source binding (tag, commit and identity of the shipped source) is established before Ship, even if the permanent tag is created after Confirm, and the recovery from a failed tag creation after a published version is defined.

The remaining gap of this Change, a real Ship that refuses without the evidence of the destination's required protections and without the authorization bound to the exact artifact, is written as a narrow amendment once CHG8's interface is on main. Its Case belongs to the real destination and is blocked behind BLK1, so it is not written against a trial. Nothing in this amendment publishes, wires or changes a ruleset.

## Amendment: manual rc.0, automated rc.1 and later

Kai (2026-12-05): the first npm publication is manual, by the Owner, and the Publisher App is automation for later. npm needs a package to exist before trusted publishing can be set up for it, so rc.0 cannot be automated anyway. The scope is split in two and neither borrows from the other.

| | rc.0, `@kaihacksai/kaal-boots` 0.0.1-rc.0 on `next` | rc.1 and later |
| --- | --- | --- |
| Release tag | Created by the Owner by hand, at the exact source commit and protected, before the publish | Created by the Publisher App only |
| Delivery | The Owner publishes by hand exactly the verified Pack tarball, after the Owner's authorization | Ship, automated, to npmjs |
| Verification | Confirm, independently, against the Pack receipt | Confirm, the same |
| Blocks | BLK3 (immutability), BLK2 | BLK1 (creation only by the Publisher), BLK3, BLK2 |

- **Owner authorization precedes Ship, destination approval is separate.** The Owner's explicit authorization of the exact artifact, destination and dist-tag exists before the delivery and is never created or inferred by PACKAGES. It authorizes the delivery and is not the destination's approval, which npmjs and the consumer govern. Confirm verifies the expected destination state and never takes the authorization as evidence of it.
- **Two independent needs.** The tag protection is two needs that are verified on their own. [BLK3](blocks/BLK3-immutable-release-tags.md) is immutability: a release tag in the namespace can never be updated, moved or deleted by anyone, with no statement about its creator. [BLK1](blocks/BLK1-protected-release-tag.md) is now only the creation half: only the Publisher creates a release tag. Engineering's existing Case TC1 (guid `6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e`) reads the two together and needs the Publisher identity, so [TC24](blocks/BLK1-protected-release-tag.case.test.mjs) cannot establish rc.0 and BLK1 belongs to rc.1 and later. [TC27](blocks/BLK3-immutable-release-tags.case.test.mjs) reads the Observer report of Engineering's Case TC8 (guid `e23d07a0-94f4-4c91-87ab-a164231e3a0f`, Engineering PLAN #4029), which establishes immutability alone: update, deletion and non_fast_forward all cover the release tag pattern with no bypass. It reads UNKNOWN without a complete successful observation of TC8, and rc.0 stays blocked until it is GREEN.
- **Tag immutability is not deferred.** Deferring the Publisher App defers who may create a tag, not whether a tag can be moved or deleted. A manual rc.0 without BLK3 needs the Owner's explicit risk acceptance of that exact departure, and without it BLK3 stays required.
- **BLK2 is unchanged.** Confirm verifies rc.0, and the same mechanism carries the automated Ship of rc.1 and later.

### What verifies a manual rc.0

Four things are verified, each from evidence and none inferred from another. What cannot be observed is UNKNOWN as SHARES defines it, never confirmed.

1. **Source binding and the protected tag, before the publish.** The release tag `@kaihacksai/kaal-boots@0.0.1-rc.0` exists at the exact commit that Pick selected, protected by BLK3, before the Owner publishes. The identity in the Pack receipt (SemVer and content digest, REQ11) equals the identity inside the tarball. The tag, the commit and the identity are recorded before the publish, and nothing is published without them.
2. **Artifact integrity.** The integrity of the tarball the Owner publishes equals the integrity in the Pack receipt, and the published integrity that Confirm reads equals it again.
3. **Release tag.** The tag still exists, still points at the commit of (1) and cannot have been moved or deleted since. These are the three facts above, kept apart.
4. **Destination state.** Confirm reads npmjs and checks the version, the integrity, the dist-tag `next` and the availability against the receipt.

Because the tag exists before the publish, rc.0 has no recovery from a failed tag creation after publication: if the tag is not in place and protected, nothing is published.

The Cases for (1) to (4) are written in the gap amendment of this PLAN, once CHG8's interface is on main. They read the recorded evidence and the Observer reports and do not run any publication. Nothing here publishes, wires or changes a ruleset. Publication needs Kai's explicit go for the exact artifact.

## Amendment: the gaps of a manual rc.0

CHG8's interface is on main (#4063): Ship and Confirm against a disposable local destination, with statuses from SHARES. Real Ship to npmjs is rc.1 and later, so the remaining gaps of this Change are the ones a manual rc.0 needs. Each is a gap between current and target and its Case tests only that gap.

| Gap | What is missing | Verifies (of the four above) | Case |
| --- | --- | --- | --- |
| [GAP1](gaps/GAP1-registry-confirm.md) | Confirm cannot read a registry, so nothing independently verifies what npmjs serves. It must read the package document, compare version, integrity and dist-tag with the Pack receipt, only read, and report an unreachable or non-package answer as UNKNOWN. | (2) artifact integrity and (4) destination state | [TC28](gaps/GAP1-registry-confirm.case.test.mjs) |
| [GAP2](gaps/GAP2-pre-publication-binding.md) | Nothing binds the release tag to the exact shipped source before publication. A check must compare the identity of the content at the tag's commit with the identity in the Pack receipt, and separately the integrity of the tarball the receipt names with the integrity in the receipt, name a missing tag, other content and a modified or substituted tarball separately, and be UNKNOWN for an unreadable repository or tarball. | (1) source binding and (3) release tag | [TC29](gaps/GAP2-pre-publication-binding.case.test.mjs) |

- **Interfaces the Cases state.** `confirm <pack.json> --registry <url> --dist-tag <tag>` and `bind <pack.json> --repository <dir>`. The statuses and the result envelope are those of SHARES and are not restated here. The reports are kept in the envelope's `detail`.
- **Disposable evidence only.** TC28 serves a package document from a local server that logs the methods it receives, and TC29 uses a disposable Git repository. Nothing talks to npmjs or GitHub, and nothing is published, tagged, wired or changed in a ruleset.
- **The deferred REQ12.** GAP2 makes REQ12 concrete for rc.0 only. The tag convention is the decided `@kaihacksai/<name>@<version>`. The CPO decided (2026-12-05) that `bind` is consumer-run evidence: the consumer runs it, and a PASS is mandatory before a manual publication. PACKAGES does not enforce it and the consumer governs. Nothing claims REQ12 is satisfied beyond rc.0.
- **Source identity is not tarball integrity.** GAP2 keeps them apart: an equal source identity says nothing about the bytes to be published, and an intact tarball says nothing about its source. The evidence chain runs unbroken from the protected tag, through the Pack receipt, the consumer's external evaluation and the Owner's authorization, to the published bytes that GAP1's Confirm reads back. No step repacks, and `bind` contains no enforcement.
- **BLK1 description.** The Case TC24 comment no longer describes Engineering's TC1 as the unprotected-tags Case. It reads the creation and immutability of the namespace together and needs the Publisher identity, which is why BLK1 belongs to rc.1 and later. The Case itself does not change.
- **Order.** Both gap Cases are RED until the DO. The DO of this Change stays blocked while BLK2 and BLK3 are not GREEN. A manual rc.0 additionally needs Kai's explicit go for the exact artifact.

## Amendment: Confirm verifies destination observations, destinations are generic and several

Kai (2026-12-06, #4152, D4): PACKAGES owns the language- and registry-independent Pick, Pack, Ship, Confirm contract with no npmjs-specific semantics. HOSTS realizes the technical interactions with a destination (npmjs now, others later), and the consumer composes. A package may have several destinations, and Confirm establishes delivery independently per destination.

[GAP1](gaps/GAP1-registry-confirm.md) therefore changes direction, before any DO: Confirm no longer reads a registry (`--registry`, with the registry package document as its input). It compares the Pack receipt with a **destination observation** per destination (`--observation <file>`, repeatable, and `--channel` in place of `--dist-tag`). The observation is a plain document, which is exactly what HOSTS prints as the `detail` of its read result (HOSTS REQ9): destination id, name, version, state (`absent`, `staged` or `published`), integrity, channels (a dist-tag is the channel of a registry), and availability, where a field the destination cannot state is `null`. PACKAGES owns the shape. Whoever can read the destination produces it (HOSTS for npmjs, composed by the consumer, like observe then judge), and Confirm opens no connection. Everything else of GAP1 stays: a wrong version, integrity and channel are named separately as observed discrepancies, and missing, unreadable, malformed or unknowing evidence is UNKNOWN, never confirmed. With several destinations every one is reported and the worst counts.

[TC28](gaps/GAP1-registry-confirm.case.test.mjs) is rewritten to this: it feeds observation files and no longer needs the registry fixture, which a HOSTS adapter will replace as the place where the registry is read. The CPO conditions, the source binding of [GAP2](gaps/GAP2-pre-publication-binding.md) and `bind`, are unchanged. The Case change is made here, as an amendment of the PLAN, so that the DO changes no Case. The Case stays RED until the DO. HOSTS is told the observation shape and plans the destination read and retrieve on its side. Nothing here publishes, wires or changes a ruleset.

### Amendment: the expected destinations come from the policy

CPO review of this amendment (#4174): Confirm must cover all intended destinations, so they are established independently of the observations supplied. They are the `destinations` of the consumer policy (`--policy <file>`, the same policy Ship reads), and every one needs an observation. An expected destination with none is UNKNOWN, never PASS. An observation of an unlisted destination does not count towards an expected one. [TC28](gaps/GAP1-registry-confirm.case.test.mjs) gains the observations: omission of an expected destination yields UNKNOWN, an observation of an unexpected destination cannot stand in for it, and a policy without destinations leaves nothing established, so UNKNOWN.
