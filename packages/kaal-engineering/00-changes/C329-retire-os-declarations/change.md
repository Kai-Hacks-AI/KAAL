# C329 change

PLAN only. No DO, no Wiring, no workflow, ruleset or flag change, and no removal is performed by this PLAN.

## Baseline (verified on main)

- `engineering/placement/os-need.json`: 50 Hosting test files, every entry `confidence: estimated` (C61 DO). The Hosting test files carry matching `// os-need:` header lines (Hosting C293).
- F255 with T1923 requires the record to equal the Hosting test files exactly, so a declaration cannot be removed without breaking T1923: today the rule forces the leak to stay.
- Controls already supplies a Ratchet (`ratchet.mjs`: `judgeProgress` for a shrinking baseline, `judgeAdoption` for its adoption line). It is reused; Engineering writes no judgement.

## The design

1. **F278 supersedes F255.** No new declaration is added anywhere. Existing declarations may only decrease. At zero, the mechanism is gone.
2. **A temporary Ratchet over the declarations**, using Controls' existing Ratchet: the baseline `engineering/placement/os-need.ratchet.json` lists the Hosting test files that still declare a platform need (today the 50), with its history. A step may only remove names (`judgeProgress`); adding a name is refused. Adopting it is one adoption line (`judgeAdoption`). Its setup is consumer content (Engineering); the judgement is Controls'.
3. **T1923 stops requiring equality** (F255 is superseded): the record may list fewer files than exist, but never a file that is absent, and every listed file still has its platform set. Removal of a file's declaration is permitted.
4. **Who removes what:** each owning capability, through its own governed Change, removes its header lines and, in the same Change, the matching `os-need.json` entries and baseline names. Hosting owns the 50 Hosting headers; no Engineering Change edits another capability's tests. The record is not retired early and not maintained by hand.
5. **At zero** the baseline is empty: the DO that removes the last declaration also retires the mechanism (`os-need.json`, F255, T1923, the discovery script, the baseline and the Ratchet's configuration). That retirement needs the Owner's go as a retirement.
6. **No `execution-plan.json`.** Scope and platforms for execution belong to the consumer's control setup of Verify Platform Coverage (C335).

## Cases (permanent `.test.mjs` in this Change's folder, planned RED until the DO; not executed by CI today, see C335)

- T2276: the Ratchet baseline `engineering/placement/os-need.ratchet.json` exists, lists only Hosting test files that exist and still carry a declaration header, and has an adoption line as the start of its history.
- T2277: F255 names F278 as its successor and T1923 no longer demands equality with the Hosting test files (a record shorter than the file list is accepted), while an entry for an absent file is still refused.
- T2278: `engineering/placement/os-need.retirement.md` states that each capability removes its own declarations and entries and that the record and the Ratchet retire at zero.

## Not in this Change

Hosting's header removals (Hosting's Changes), the execution on every platform (C335), the Cron or any workflow, ruleset or flag, the unblocking of Hosting C219's SYNC #3745 (its own route), and any judgement on RED or skipped results.
