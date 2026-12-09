---
id: REQ7
guid: 8571fdfb-fcbd-4753-b721-667bd495e173
---

# REQ7 - A Skill is verified as valid in the place where it is

`kaal-guides verify skill <location>` reads the place from the location's path. A Skill folder that sits as `<place>/skills/<name>` under `.kaal`, `.claude` or `.agents` is checked against the general rules and against that place's rules; a Skill folder anywhere else (source, `dist`, a scratch folder) is checked against the general rules only, as before. The check says whether the Skill is valid in that place and nothing else: it never compares one copy of a Skill with another, never needs a second location and never knows which Skills exist. Which Skills to verify, where, is the consumer's business, because Skills are added and removed dynamically and no list is kept here.

The place rules are small and named by diagnostic code, and only one exists until concrete platform requirements justify more: `PLACE_LAYOUT`: in a place the Skill folder is exactly `<place>/skills/<name>`, directly under `skills/` and not nested deeper. A place rule is added to the rules suite as one more test and one row in [skill validity](../skills/kaal-guides/references/skill-validity.md).

[TC26](test-cases/TC26-skill-valid-in-place.test.ts) verifies it through the public command.
