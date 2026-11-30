# release/C225: the sync workflow sources are workflows GitHub accepts

## Reason
release/C173 installed `sync-verify-plain.yml` and `sync-act.yml` (WIRE #3359). GitHub rejects both as workflows: each puts `KAAL_VERDICT_FILE: ${{ runner.temp }}/...` in a job-level `env`, and the `runner` context is offered only inside steps. A workflow that fails to parse runs on every push as a failed run with no jobs and never on `pull_request` or `workflow_run`. So `sync verify` never runs on a SYNC, `sync act` never reacts, and since `sync-review.yml` is retired a SYNC currently gets no review and no `verify Sync` check. Nothing is approved and nothing weakened (`KAAL_SYNC_APPROVE` is off). The install judge and the Cases compare file contents; none asks whether GitHub accepts the workflow.

## Hotfix
The Owner chose the hotfix route on a decision card (30 Nov), because a WIRE copies a source that is already on main and SYNCs have no review until the fixed sources are on main. The WIRE that installs them follows, alone, under the Owner's go.

## The contract
- `KAAL_VERDICT_FILE` is set in the env of the steps that use it, not of the job: `sign Sync` (step `Sign verify Sync as the Inspector`), `review Sync` (step `Put a SYNC that needs a person in front of one`) and `verify` (step `Judge the SYNC`). Nothing else changes in the two sources.
- Case release/T1906: no workflow source of Wiring names the `runner`, `job` or `steps` context in a job-level `env` value. RED on the sources of C173, green with this Change.

## Not in this Change
No install (`.github/workflows/` is untouched; the WIRE is its own PR), no flag, variable, ruleset, credential or baseline change. A general parse check of every workflow (a linter in CI) is not made here: no workflow linter is available to Release yet, so T1906 guards this one error class only.
