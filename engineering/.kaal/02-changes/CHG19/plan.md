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

**Amendment 2 (after the DO #4361 was measured end to end).** The first design placed `skills/` beside the package sources and deleted the compiled twins from the placed copy. That altered the artifact the Cases judge: TC319 (REQ18 `verify self` on a copy of the placed Skill) then ran with no shipped Cases and was RED because of the wiring, and the CPO asked that the artifact stay as Pack verified it. The measured alternative: the Cases of SHARES already read the built package from the package folder or from its `dist` (`builtRoot`), the layout where Pick prepared the pack, and TESTS' walk skips `dist`. So the job places the verified tarball as it is.

The job asks the tarball what it holds, never a version. If the tarball holds a `dist/` (today's SHARES), it places that `dist/` as `packages/kaal-shares/dist`, as CHG17 did. Otherwise it places the whole extracted tarball root, `skills/` included, as `packages/kaal-shares/dist`. Nothing in the placed copy is removed, renamed or edited: the artifact is byte-for-byte what Pack verified, each Case is observed once (the compiled twins sit under the skipped `dist`), and `verify self` runs on the untouched Skill. Measured on the head of #4358: `verify packages/kaal-shares` 46 GREEN, complete, with no RED. A folder that is placed is never chosen by a version; a Case that then fails is red or UNKNOWN, never skipped. Everything else of CHG17 stays as TC34 asserts it. The workflow is installed only by a WIRE, which needs the Owner's GO; this Change edits the source.

## Because

The tarball is the verified artifact of the supplier. What a consumer needs from it is what it holds, in either layout, so the workflow must not know which layout it is.

## Cases

[TC37](gaps/GAP1-guides-workflow-places-the-skill-from-the-tarball.case.test.ts) verifies [GAP1](gaps/GAP1-guides-workflow-places-the-skill-from-the-tarball.md). RED today: the workflow places a `dist/` the tarball holds and nothing else; the tarball root is not placed.

[TC38](gaps/GAP2-guides-workflow-places-each-case-once.case.test.ts) verifies [GAP2](gaps/GAP2-guides-workflow-places-each-case-once.md). RED today: the workflow places `skills/` and deletes files from it. After the amendment it must delete, rename or edit nothing it places.

## Out of scope

The installing WIRE, any ruleset change, SHARES and GUIDES content.
