# C329 change

PLAN only. No DO, no Wiring, no workflow, ruleset or flag change, and no removal is performed by this PLAN.

## Baseline (verified on main)

- `engineering/placement/os-need.json`: 50 Hosting test files, every entry `confidence: estimated` (C61 DO). The Hosting test files carry matching `// os-need:` header lines (Hosting C293).
- F255 with T1923 requires the record to equal the Hosting test files exactly, so a declaration cannot be removed without breaking T1923: today the rule forces the leak to stay.
- Controls already supplies a Ratchet (`ratchet.mjs`: `judgeProgress` for a shrinking baseline, `judgeAdoption` for its adoption line). It is reused; Engineering writes no judgement.

## The design

1. **F278 supersedes F255.** No new declaration is added anywhere. Existing declarations may only decrease. At zero, the mechanism is gone.
2. **A temporary Ratchet over the declarations**, using Controls' existing Ratchet, configured as follows (Controls' configuration, reported in handover 11 Z7; Engineering owns the list source, file, station and wiring):
   - **LIST** = the names of the Hosting test files whose first line is an `// os-need:` header, one stable name per file (its repo path), emitted purely by a discovery script that Engineering supplies in the DO, `engineering/placement/os-need/discover.mjs` (none is on main; it reads only each Hosting test file's first line). It stays until zero and retires with the rest.
   - **BASELINE** = `engineering/placement/os-need.ratchet.json`, committed, today the 50 names, and it may only shrink. A removed header removes its name in the same Change, so the baseline always equals the discovered list. The file also carries the consumer configuration: `mode: ratchet`, `previous: base` (the previous baseline is read from the base branch, never the pull request head), `onUnreadable: unknown` (an unreadable list, baseline or base is UNKNOWN and blocks), `atZero: judgeRetirement`, and its history.
   - **Judgement is Controls'**: `judgeMode({mode: 'ratchet', findings, baseline, previous})`; history by `judgeAdoption` (one adoption line) and `judgeProgress` (a shrinking step) over base versus head. Engineering writes no judge.
   - **Station:** a Guard check `OS-Declarations` (`.kaal/config/guard/OS-Declarations.md`, `type: Guard/Check`, `runs: [ci]`, facts `base`). Declaring it is content; installing or requiring it is a separate WIRE, not authorized here.
3. **T1923 changes first (Hosting's sequence: T1923, then Hosting removes its 50 headers, one promotion each):** a Hosting test file with no header or no record entry is accepted; new declarations are refused (the Ratchet's job); the record may list fewer files than exist, but never a file that is absent, and every listed file still has its platform set. The 50 `os-need.json` entries are removed by Hosting in the same Changes as the headers (each Change removes the header, the entry and the baseline name); no Engineering Change edits them by hand. Removal of a file's declaration is permitted.
4. **Who removes what:** each owning capability, through its own governed Change, removes its header lines and, in the same Change, the matching `os-need.json` entries and baseline names. Hosting owns the 50 Hosting headers; no Engineering Change edits another capability's tests. The record is not retired early and not maintained by hand.
5. **At zero** the baseline is empty: the DO that removes the last declaration also retires the mechanism (`os-need.json`, F255, T1923, the discovery script, the baseline and the Ratchet's configuration). That retirement needs the Owner's go as a retirement.
6. **No `execution-plan.json`.** Scope and platforms for execution belong to the consumer's control setup of Verify Platform Coverage (C335).

## Cases (permanent `.test.mjs` in this Change's folder, planned RED until the DO; not executed by CI today, see C335)

- T2276: the Ratchet baseline `engineering/placement/os-need.ratchet.json` equals the list the discovery script emits (the Hosting test files whose first line is an os-need header, named by repo path), has an adoption line as the start of its history, and carries the consumer configuration (`mode: ratchet`, `previous: base`, `onUnreadable: unknown`, `atZero: judgeRetirement`).
- T2277: F255 names F278 as its successor and T1923 no longer demands equality with the Hosting test files (a record shorter than the file list is accepted), while an entry for an absent file is still refused.
- T2278: the Guard check `OS-Declarations` is declared (`type: Guard/Check`, runs in CI, fact `base`), and `engineering/placement/os-need.retirement.md` states that each capability removes its own declarations and entries and that the record and the Ratchet retire at zero.

## Not in this Change

Hosting's header removals (Hosting's Changes), the execution on every platform (C335), the Cron or any workflow, ruleset or flag, the unblocking of Hosting C219's SYNC #3745 (its own route), and any judgement on RED or skipped results.
