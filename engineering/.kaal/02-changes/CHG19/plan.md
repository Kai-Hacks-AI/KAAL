---
id: CHG19
guid: 8771e3fb-d48c-4ce0-a33e-7362e54610c2
---

# PLAN - the GUIDES workflow places everything the verified SHARES tarball holds, its Skill included

## Why

CHG17 made `KAAL guides` take SHARES from a Pick and Pack tarball of the base commit. It placed one thing from that tarball: `dist/`, and only when the tarball holds one. Promoting's joint integration check of GUIDES CHG6 and SHARES CHG4 (#4358) found the other half: after SHARES CHG4 the tarball holds `skills/kaal-shares` at its root and no `dist/`. The workflow places nothing, so the SHARES Cases do not find the built Skill; Promoting had to copy `skills/` by hand. CHG17's Case asserted the "no dist" layout and never asserted where `skills/` goes.

## From

`engineering/.kaal/wiring/workflows/kaal-guides.yml` copies `package/dist` out of the extracted tarball when it exists and nothing else.

## To

The job places each of the two shipped folders that the verified tarball holds, `dist/` and `skills/`, where the SHARES Cases read them (`packages/kaal-shares/dist`, `packages/kaal-shares/skills`), and does so by asking the tarball (`test -d`), never by a version. A folder the tarball does not hold is not placed; a Case that then fails is red or UNKNOWN, never skipped. Everything else of CHG17 stays as TC34 asserts it. The workflow is installed only by a WIRE, which needs the Owner's GO; this Change edits the source.

## Because

The tarball is the verified artifact of the supplier. What a consumer needs from it is what it holds, in either layout, so the workflow must not know which layout it is.

## Cases

[TC37](gaps/GAP1-guides-workflow-places-the-skill-from-the-tarball.case.test.ts) verifies [GAP1](gaps/GAP1-guides-workflow-places-the-skill-from-the-tarball.md). RED today: the workflow places `dist/` only.

## Out of scope

The installing WIRE, any ruleset change, SHARES and GUIDES content.
