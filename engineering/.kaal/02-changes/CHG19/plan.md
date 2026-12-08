---
id: CHG19
guid: 8771e3fb-d48c-4ce0-a33e-7362e54610c2
---

# PLAN - the GUIDES workflow places everything the verified SHARES tarball holds, its Skill included

## Why

CHG17 made `KAAL guides` take SHARES from a Pick and Pack tarball of the base commit. It placed one thing from that tarball: `dist/`, and only when the tarball holds one. Promoting's joint integration check of GUIDES CHG6 and SHARES CHG4 (#4358) found the other half: after SHARES CHG4 the tarball holds `skills/kaal-shares` at its root and no `dist/`. The workflow places nothing, so the SHARES Cases do not find the built Skill; Promoting had to copy `skills/` by hand. CHG17's Case asserted the "no dist" layout and never asserted where `skills/` goes.

A second fact follows from placing it, measured locally on the head of #4358 (Pick, Pack, place `skills/`, then `kaal-tests verify packages/kaal-shares`): 42 GREEN, but the four SHARES self-check Cases (SC1 to SC4) report UNKNOWN and not-run and the report is incomplete. The tarball ships the compiled twin of each self-check Case (`skills/kaal-shares/scripts/self-check/*.test.js`) with the same guid as its source Case under `13-source/`. TESTS counts a guid found in two files as unobservable. The block of GUIDES CHG3 that reads the SHARES report is then UNKNOWN, which is the third gap Promoting named. Without the placement the same Cases are 38 RED, because the built Skill is not there.

## From

`engineering/.kaal/wiring/workflows/kaal-guides.yml` copies `package/dist` out of the extracted tarball when it exists and nothing else.

## To

The job places each of the two shipped folders that the verified tarball holds, `dist/` and `skills/`, where the SHARES Cases read them (`packages/kaal-shares/dist`, `packages/kaal-shares/skills`), and does so by asking the tarball (`test -d`), never by a version. A folder the tarball does not hold is not placed; a Case that then fails is red or UNKNOWN, never skipped. The compiled twins of Cases that the tarball carries are not placed: after the copy the job removes from the placed `skills/` every file whose frontmatter declares `verifies`, so each Case is observed once, from its source in the package. The twins are the same Cases built for `verify self`; they stay in the tarball and are observed there by the consumer of the tarball. Nothing in the package or in TESTS changes. Whether a built twin should count as a second Case is a question for TESTS, not for this Change. Everything else of CHG17 stays as TC34 asserts it. The workflow is installed only by a WIRE, which needs the Owner's GO; this Change edits the source.

## Because

The tarball is the verified artifact of the supplier. What a consumer needs from it is what it holds, in either layout, so the workflow must not know which layout it is.

## Cases

[TC37](gaps/GAP1-guides-workflow-places-the-skill-from-the-tarball.case.test.ts) verifies [GAP1](gaps/GAP1-guides-workflow-places-the-skill-from-the-tarball.md). RED today: the workflow places `dist/` only.

[TC38](gaps/GAP2-guides-workflow-places-each-case-once.case.test.ts) verifies [GAP2](gaps/GAP2-guides-workflow-places-each-case-once.md). RED today: nothing removes the compiled twins of Cases from the placed `skills/`.

## Out of scope

The installing WIRE, any ruleset change, SHARES and GUIDES content.
