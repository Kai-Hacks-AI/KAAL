# C345 change

PLAN only. No library, no DO, no Wiring, no workflow, ruleset or flag, and no activation. Ids: engineering/C345, T2342–T2344 (Core); F282 and G177 and CTL3 are Engineering's own sequence (the push reserves them; CTL4 is intended for the platform-coverage Control of C335).

## Baseline (verified on main, 3 Dec)

- release/CTL39 (verify Auto-merge method) reads the auto-merge method from the pull request when the run judges (never from the event, release/D12) and judges, through the controls adapter in detective mode, whether auto-merge is enabled with the method the flow names. It is preventive in design, `designed`, and runs only when a Wiring installs `branching-plain.yml`. It does not report a pull request whose auto-merge is not armed.
- Arming is done when the pull request is raised (Dispatch, or the thread). GitHub refuses to arm a pull request that is already clean, so a miss at raise time is invisible until someone looks.
- Guard declares checks one per file in `.kaal/config/guard/<name>.md`; engineering Controls live in `engineering/14-operations/controls/`.

## The design (the same concept as every KAAL Control)

1. **A detective Control, `engineering/CTL3` Verify Auto-Merge Armed** (record `engineering/14-operations/controls/CTL3-verify-auto-merge-armed/CTL3.md`, `type: detective`, `status: designed`, stations Collecting, Hotfixing, Promoting). It evaluates when a pull request opens or updates.
2. **Judgement, reusing existing services:** the facts (base ref, draft state, auto-merge state, method) are read from the pull request when the run judges, as CTL39 does, never from the event. The verdict goes through Controls' adapter in detective mode: PASS armed; REPORT not armed on an open, non-draft pull request into a target; UNKNOWN when a fact cannot be read; not applicable for a draft, a closed or merged pull request, or a base outside the targets. No new judgement framework and no second GitHub reader: the fact reading of CTL39 is reused.
3. **It arms nothing.** The executable contains no call that enables auto-merge. Arming stays with raising the pull request.
4. **One executable, every way of running it:** `engineering/14-operations/controls/auto-merge-armed.mjs` takes the consumer setup and a pull request number and prints the verdict; by hand, on hook, in CI and from Cron it is the same file.
5. **Guard wires it:** declared in `.kaal/config/guard/Auto-Merge-Armed.md` (`type: Guard/Check`, `runs: [ci]`, facts as needed). A workflow template (not installed) triggers on `pull_request_target` opened, reopened, synchronize and ready_for_review with read-only permissions and no secret; installing it is a separate WIRE.
6. **Consumer setup:** `engineering/14-operations/controls/auto-merge-armed.json` (`kaal-engineering/auto-merge-armed@1`) names the targets (`main` and the collector pattern `kaal/**`) and that drafts are not applicable. No second list of targets exists.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO; not executed by CI today, see C335)

- T2342: the consumer setup names targets main and `kaal/**`; the Guard declaration `Auto-Merge-Armed.md` is a `Guard/Check` that runs the executable in CI; the CTL record is `type: detective` and names its stations.
- T2343: the judgement is PASS for an armed pull request, REPORT for an unarmed open non-draft pull request into main or a collector, not applicable for a draft or a base outside the targets, and UNKNOWN when a fact cannot be read; and the executable contains no call that arms auto-merge.
- T2344: the workflow template triggers only on the four pull request events, has read-only permissions and no secret, ends in the Guard check, and is not installed under `.github/workflows/`.

## Not in this Change

Arming itself (Dispatch or the thread), CTL39's preventive role, any ruleset or required check, Wiring or activation, and any judgement of merge readiness.
