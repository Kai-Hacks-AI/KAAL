---
id: RT3
guid: 33451ebe-8536-4342-a436-f7a06e7b7273
---

# RT3 - Two PRs shared one head branch and a force-push clobbered the first (CHG5 DO #4129, CHG6 #4130, 12-06)

**What happened.** The CHG6 PLAN was pushed over the head branch of the CHG5 DO. The branch served two PRs; the push replaced #4129's content and #4130 had to be closed. Restored from a local copy; the closed PR left spurious red checks (`refs/pull/4130/merge` missing) on #4129.

**Why it repeats.** Nothing stops a push to a branch that already heads an open PR. It depended on the author remembering.

**Remedy.**
- **Tests** (owner GUARDS): a Case that the push guard refuses a force-push to a branch that heads an open PR.
- **Controls** (owner CONTROLS, judge; Engineering supplies the facts): one head branch, one open PR; a second PR from the same head is a finding.
- **Guards** (owner GUARDS, wired by Engineering in the developing githooks): a pre-push hook that refuses a push which would replace commits on a branch with an open PR. Working rule now: one distinct head branch per PR, never force-push a branch with another open PR.
