# Backlog

Held items. None is a Change until the Owner says so. The first CONTROLS attempt (5 to 10 Dec) built machinery first on collectors and open PRs. Nothing was promoted; no new-bootstrap work depends on it (main has no `packages/kaal-controls` and nothing calls one). Its ideas are kept here with the recorded commit where each lives, and the closing of each collector or PR is the Owner's decision, proposed in [CHG1](../02-changes/CHG1/plan.md).

## Closing proposals (the Owner says yes or no to each; nothing is closed yet)

- **S1 Bootstrap collector `kaal/engineering/kaal-controls-bootstrap` (head `8d1bd478`).** PLAN CHG1 (#3988), amendments, and `detect required` as the primitive (#4220, merged on the collector, never promoted). Idea kept: the detective validation of an Observer report, an established RED is never hidden by unrelated UNKNOWN, UNKNOWN is never PASS. **Early candidate** and already the minimum of the new CHG1. Proposal: close the collector.
- **S2 Debt collector `kaal/controls/planned-red` (head `34f9b2fc`) and open PR #4279 (branch `claude/controls-debt-engine-1796656303`, head `7e41c205`).** One debt engine, four kinds (planned, known, accepted, regression), findings `unrecorded-red`, `stale`, `grown`, and the one-move rule (`prevent debt`: add or remove, never both). Candidate **later subjects** for `detect` and `prevent`, after a consumer needs debt on main. Proposal: close #4279 unmerged and the collector, keep the PLAN text at the recorded commits.
- **S3 CHG2 legacy retirement, open PR #4052 (head `0b8c33f3`).** Snapshot `snapshot/kaal-controls-legacy-20261205` (commit `50c607d8`, tag object `5e3fee21`), `snapshot.json` of 831 files with SHA-256, the 86 dependent Test Cases register, and the independent verifier script. Main has since moved the legacy package to `legacy/` by other means. Proposal: close #4052 unmerged; the retirement of `legacy/packages/kaal-controls` becomes its own small Change when Engineering retires the remaining callers.
- **S4 Hotfix collector `kaal/controls/hotfix-check`, deleted with the Owner's authorization.** PLAN #4172 (`e98807f7`): admission and exit of a hotfix. Withdrawn (#4221 closed): the Defect and hotfix flow is DETECTS' and Engineering's, and CONTROLS would only validate a supplied report. A copy of the PLAN is kept in the project files (`controls/chg4-hotfix-archive`).
- **S5 Legacy package `legacy/packages/kaal-controls`.** Controls and actors of the first attempt (ratchet, drift, routing, assignment, ART, the Job model, the control-type declaration I3 and the CARE and AID mnemonics). Prior art, not requirements. Stays under `legacy/` until retired.

## Ideas that may become a subject later (not decided)

- **D1 Ratchet, drift, soak.** Old controls that keep their names; they raise a standard and never let it fall back (RATCHETS). Source: S5.
- **D2 Gate on a Change.** The Change is blocked while its block Test Cases are RED, and a planned RED is allowed only while it is planned. Source: S1, S2.
- **D3 Debt.** See S2: one engine owned by CONTROLS, lists supplied by the declaring capability, Engineering decides which kinds pass at a station.
- **D4 `prevent`, `correct`, `direct`.** The other three control types as commands, each a later Change.
