---
id: REQ6
guid: 57042b7c-d278-4dac-ba01-726ca7ac2b79
---

DETECTS owns the concept of hotfix work, stated for any consumer and never as a ruleset. Hotfix work is the closing of exactly one Defect: (1) the Defect and its verifying Case(s) are on main first, the Case RED and on the known-red list; (2) the change touches only the Defect's declared elements and removes its known-red entries, adds none; (3) it travels alone (one Defect, no other change). The entry to a hotfix lane must therefore protect three things: that a Defect record exists on the target, that the change is inside its declared elements, and that nothing but the Defect travels. `kaal-detects help` and the Skill state this concept; DETECTS ships no rule file, no ruleset, no required-check names and no branch names. The consumer states these as needs to its own rulesets (as release tags are for PACKAGES and Engineering) and holds the specifics.

**Verified by:** the packaged help and Skill text for the three protections, and absence of branch, ruleset or check names (`test-cases/REQ6.test.ts`).
