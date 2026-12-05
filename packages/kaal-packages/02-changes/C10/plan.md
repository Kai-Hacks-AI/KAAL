# PLAN - CHG10, the first governed publication of BOOTS 0.0.1-rc.0

## Intent

The first real delivery through PACKAGES: BOOTS 0.0.1-rc.0 goes Pick, Pack, Ship, Confirm to npmjs, governed. CHG8 (the delivery mechanism, planned in its own collector) builds and verifies the delivery mechanism against a disposable destination. This Change points that mechanism at the real destination. It waits for what a real publication needs and the mechanism cannot give itself: a protected release tag for the shipped version.

## Blocks

PACKAGES drives the need for a release tag and Engineering, as the consumer, meets it. [BLK1](blocks/BLK1-protected-release-tag.md) states the need and nothing about the solution: every shipped version has a protected release tag `@kaihacksai/<name>@<version>`, and the live rulesets only match `trial-*@*`. Engineering places the publishing ruleset in its own `engineering/kaal/` folder and Kai uploads it as a WIRE with his own go. PACKAGES writes into neither. [TC24](blocks/BLK1-protected-release-tag.case.test.mjs) verifies BLK1 by reading the Observer report of Engineering's Case TC1 (guid `6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e`, Engineering PLAN #3973). Without a complete successful observation it reads UNKNOWN, never GREEN. No RED is manufactured. While BLK1 is not GREEN on main, the actual Ship authorization stays blocked.

## Gaps

The gap of this Change, a real Ship that refuses without the evidence of the destination's required protections, is written once CHG8's interface exists, as a narrow amendment to this PLAN. HOSTS owns the GitHub App abstraction and the Publisher's GitHub integration, not the Publisher's publishing responsibilities, so none of that is scoped here.

## Scope

PLAN only. No publication, WIRE or ruleset change happens in this Change without Kai's explicit go for the exact artifact.
