---
id: CHG18
guid: 398ddae2-7048-413c-a858-54152b7b47a9
---

# PLAN - Engineering holds the Publisher: its declaration, its logo and the rule of what it may do

## Why

The Publisher is an Actor, not a capability, and its consumer is Engineering: the tag-immutability ruleset (CHG1) names it as the only actor that may create a release tag. Kai ruled (12-08) that HOSTS must not know the Publisher; HOSTS offers generic GitHub App capabilities (`appIdentity({ app, declarations })`) and HOSTS CHG13 removes the Publisher's declaration, logo, named-App rule and their Cases. Engineering takes them (confirmed to HOSTS on 12-08); a copy of what leaves is kept in `/mnt/project-files/engineering/publisher-intake/`.

## From

The Publisher declaration (`publisher.json`), its logo and the rule "exactly the ability `create-release-tag`, a declared logo" live in `packages/kaal-hosts`, with the Cases TC5, TC21 and TC22 that import HOSTS' library.

## To

1. **The declaration lives in Engineering.** `engineering/.kaal/actors/publisher/publisher.json` and `publisher-logo.png` hold the Publisher: app `publisher`, name "KAAL Publisher", the one ability `create-release-tag`, the logo, and the App id exactly as the Owner has recorded it, `null` while the Owner has not. No placeholder, no default, no bypass.
2. **The rule is Engineering's, stated by a Case.** A declaration conforms when its app is `publisher`, its abilities are exactly `create-release-tag`, its logo is declared and the file is a PNG that exists, and its App id is `null` or a positive integer. The four negative fixtures of the handover (no abilities, no logo, another ability, two abilities) are rejected by it.
3. **The App id stays an honest UNKNOWN.** BLK1 states the need (the Owner records the Publisher App id); its Case reads the declaration and reports UNKNOWN while the id is `null`, never GREEN, and GREEN only when a positive integer is recorded.
4. This Change only moves the content and states the rule. Resolving the identity through HOSTS' `appIdentity`, and aiming engineering CHG1 BLK1 / TC1 at it, is a later Change that waits for HOSTS CHG13 on `main` and for HOSTS as a verified bundled supplier.

## Because

A host must not know its consumers' actors. What a Publisher may do is a decision of the consumer that authorizes it, here Engineering; keeping it as files and a Case needs no supplier on `main` yet and keeps the one unknown (the App id) visible.

## Cases

[TC35](gaps/GAP1-engineering-holds-the-publisher.case.test.ts) verifies [GAP1](gaps/GAP1-engineering-holds-the-publisher.md): RED today, the folder does not exist. [TC36](blocks/BLK1-publisher-app-id-recorded.case.test.ts) verifies [BLK1](blocks/BLK1-publisher-app-id-recorded.md): UNKNOWN until the Owner records the id.

## Out of scope

HOSTS CHG13 itself, the call through `appIdentity`, any ruleset change or upload (the creation ruleset with the Publisher as bypass actor needs the Owner's own GO and the App id), the GitHub App registration.
