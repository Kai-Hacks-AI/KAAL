---
id: RT3
guid: 89b27a83-02e4-4fe9-9691-8f5da1655e5d
---

# RT3 - Two PRs shared one head branch and a force-push clobbered the first (#4129, #4130, 12-06)

**What happened.** The CHG6 PLAN was pushed over the head branch of the CHG5 DO. The branch served two PRs; the push replaced #4129's content and #4130 had to be closed. Restored from a local copy; the closed PR left spurious red checks (`refs/pull/4130/merge` missing) on #4129.

**Why it repeats.** Nothing stops a push to a branch that already heads an open PR; it depended on the author remembering.

**Owner.** Engineering owns branch policy and its enforcement, and consumes generic capabilities (a guard that refuses a push, a control that judges branch facts) from the packages.

**Where it is caught (lane, family).** Station **developing (githooks)**, family **KAAL guards**: a pre-push hook refuses a push that would replace commits on a branch with an open PR (owner GUARDS, wired by Engineering). Station **10 integrating**, family **KAAL controls**: one head branch, one open PR; a second PR from the same head is a finding. Working rule now: one distinct head branch per PR, never force-push a branch with another open PR.

## Principle (CPO, Owner-authorized, on #4135)
Each package owns and verifies its generic capabilities; Engineering owns their application across the whole lane, from Git hooks to cron. Deterministic mechanisms are wired. Non-deterministic agent work is triggered by findings that are actionable enough to point the agent at the right Skill, without repeating the Skill's instructions. A package Change is commissioned only for a demonstrated gap in a generic capability that any consumer would use; none is commissioned from these retros yet.
