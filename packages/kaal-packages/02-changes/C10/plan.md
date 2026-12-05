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
