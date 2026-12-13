# PLAN - CHG35, a delivery needs a valid release tag

## Intent

Kai (2026-12-13, release-control ruling): publication must be blocked without a valid release tag, as an enforced precondition and not a procedural reminder. Ownership: PACKAGES owns the publication preconditions, ENGINEERING enforces them in the publishing workflow, RELEASES governs the delivery route, the Owner authorizes publication. This Change is the PACKAGES side: Ship refuses unless the release tag stands for the authorized artifact. It adds no verb and no new family of keys.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-ship-needs-a-valid-release-tag.md) | Ship never reads the release tag. `bind` can compare the tag with the receipt, but nothing requires it before delivery; the authorization's `sourceRevision` is optional and not a gate. | [REQ34](../../11-requirements/req34.md): Ship refuses (FAIL when contradicted, UNKNOWN when the evidence cannot be obtained) unless the tag `<name>@<version>` exists, resolves to the authorization's `sourceRevision`, stands for the receipt's identity, name, version and integrity match the authorization, and the tag is protected. |

Change Case: [TC85](gaps/GAP1-ship-needs-a-valid-release-tag.case.test.ts), RED today: without the check Ship stages. It covers the repository missing, the tag missing, the tag at another commit and an authorization without `sourceRevision`, each refused before npm is asked. The positive (every condition holds, Ship stages) and the protection condition are added by the amendment below; the DO promotes the enduring Case that verifies REQ34.

## What the DO does

- Ship takes the repository the tag is read from (the option `bind` already uses, `--repository <dir>`), makes `sourceRevision` mandatory for a delivery, and checks the tag before the existing gates reach npm: exists, resolves to `sourceRevision`, the content at the tag has the receipt's identity (the helper `bind` uses; no second implementation).
- Name, version and integrity against the authorization are the checks Ship already makes; they stay.
- The existing Ship Cases that deliver (TC69, the CHG30 and T4 Cases) gain a tagged repository in their fixture; a Case change in the DO is first its own narrow amendment of this PLAN, listing them.
- `bind` stays internal (CHG26); Ship reuses its helper.

## Protected tag: not settled, needs Engineering

Ship needs evidence that the tag is protected against mutation and deletion. Today the protection evidence is a file `{destination, protection, verified}` that the consumer policy names. It does not say which ref it covers. Nothing on main states a tag-protection evidence shape, so this PLAN does not invent one. The need is stated to Engineering (BLK1): name the evidence that shows the tag ref is covered by the live tag ruleset (Engineering TC8 already observes it). PACKAGES then amends this PLAN with the exact shape it reads, adds the Case, and only then does the DO start. The simplest candidate is that the existing evidence additionally names the protected ref or pattern, matched against the tag, but that choice follows Engineering's evidence.

## Not this Change, and limits stated

- **Manual publication.** The first rc.0 is published by hand by Kai with `npm publish`. No PACKAGES gate can stop a human running that command. For the manual path the same conditions are verified before publishing by the procedure and read again after by Confirm; enforcement by Ship applies to every delivery that goes through Ship. Whether Confirm must report a missing or misplaced tag as a discrepancy afterwards is a small follow-up, proposed here and not included.
- **Provenance before publication.** Showing that provenance verification works before publication, on controlled evidence, is HOSTS and Engineering's with PACKAGES' Confirm; it is a separate Change. This PLAN touches no provenance logic.
- The workflow that supplies `--repository` and enforces the order is Engineering's composition; a WIRE needs the Owner's go.

## Needs and order

BLK1 Engineering: the tag-protection evidence. TC85's four conditions need nothing from it; the protection condition and the DO wait for it.

## Scope

PLAN only. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change, no version change.
