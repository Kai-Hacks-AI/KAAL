# DO - GUIDES: the Skill standard teaches how to reproduce and fix a failing CI row

The DO is on the CHG14 PLAN [#4676](https://github.com/Kai-Hacks-AI/KAAL/pull/4676). The command, the rules and the workflow do not change; no other capability's Skill is touched.

## What changed

- **Reference.** `13-source/skills/kaal-guides/references/failing-ci.md` states the standard (the row's command, what must be in place first, how to read PASS, FAIL, UNKNOWN and ERROR, the fix loop that never edits the check or its evidence), a template for any owner, and GUIDES' own application for `verify skill`. The Skill a failing row points to need not belong to the row's owner.
- **Link.** `SKILL.md` links it in one sentence.
- **Permanent Case.** TC53 (guid 4d1c7a6e-6f0a-4b6c-9d57-2b8f3a1e5c90) verifies REQ12 by reading the built Skill. REQ12 links it.
- **Gap Case.** TC52 (GAP1) is GREEN; it is removed with the ACT.

## Not claimed

TC52 and TC53 show the teaching is present, not that it works. That needs an agent rehearsal, which needs the Owner's separate go and has not been run.

## Verified

Locally, `test:source` 22 of 22, `test:changes` 27 pass and 1 todo (TC16), 0 fail.
