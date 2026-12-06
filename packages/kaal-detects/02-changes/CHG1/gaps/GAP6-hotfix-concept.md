---
id: GAP6
guid: 8cb09d28-a799-49d5-9276-b60e2bcb4b7a
targets: [57042b7c-d278-4dac-ba01-726ca7ac2b79]
---

# GAP6 - hotfix concept

**Targets:** REQ6

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** DETECTS owns the concept of hotfix work, stated for any consumer and never as a ruleset. Hotfix work is the closing of exactly one Defect: (1) the Defect and its verifying Case(s) are on main first, the Case RED and on the known-red list; (2) the change touches only the Defect's declared elements and removes its known-red entries, adds none; (3) it travels alone (one Defect, no other change). The entry to a hotfix lane must therefore protect three things: that a Defect record exists on the target, that the change is inside its declared elements, and that nothing but the Defect travels. `kaal-detects help` and the Skill state this concept; DETECTS ships no rule file, no ruleset, no required-check names and no branch names. The consumer states these as needs to its own rulesets (as release tags are for PACKAGES and Engineering) and holds the specifics.
