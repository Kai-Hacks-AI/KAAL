# PLAN - kaal-guards rc.0: protect a declared subject

## Intent

GUARDS protects a declared subject by exercising its assigned safeguards: `kaal-guards protect <subject>`, for example `protect promotion`. The subject is independent of the station where protection is exercised (a Git hook, CI including ruleset-required checks, cron). See [INT1](10-intent/intent.md). This Change delivers `protect` only, as `@kaihacksai/kaal-guards` `0.0.1-rc.0`.

## Roles

GUARDS exercises safeguards and reports facts, capturing their exit codes and output without interpreting CONTROLS semantics. TESTS verifies, CONTROLS checks evidence against criteria, REVIEWS validates by judgement. Engineering owns all wiring and may wire any executable directly, without GUARDS, so GUARDS is not a mandatory intermediary and its own delivery does not depend on it. Discoverability (where a Case is verified, where a Control is checked, which safeguards protect an operation) is preserved: the declarations are readable files and the report lists the declared subjects. A fuller cross-station map is for later rc.x.

## Current and target

Current: no `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, stays in service and is not touched. Target: `kaal-guards protect <subject> [<folder>]` as stated by the requirements.

- [10-intent](10-intent/intent.md)
- [11-requirements](11-requirements/requirements.md): REQ1 to REQ9 and NFR1 to NFR3, one file each with `id` and `guid`
- [gaps/](gaps/): GAP1 to GAP9, one per requirement: current (main) against target. A gap is dumb and holds no status.

## Verification

Target Cases `TC1` to `TC12` in [test-cases](11-requirements/test-cases/) verify the requirements through the public command only, on fixture workspaces. They are executable and RED now, because the package does not exist: each stops at "a report is printed" or "the package has a manifest". They stay GREEN-or-RED on their own and outlive the Change. A gap is open while a Case for its target is RED. No file stores a status.

The Cases cover: the subject's safeguards run from their own folder and the declared subjects are listed (REQ1), the result is one `kaal-shares/result@1` with the SHARES exit code, safeguard output is captured uninterpreted in `detail`, and UNKNOWN is never collapsed into FAIL (REQ2), an upstream pipeline failure is not masked (REQ3), UNKNOWN (a SHARES result with a diagnostic) for an empty tree, an unknown subject and an invalid declaration while a folder without one is not (REQ4), `node_modules`, `.git` and `dist` are not traversed and are listed as skipped (REQ5), the complete report is deterministic (REQ6), the same result at any station (REQ7), no verdict (NFR1), independence from the functional capabilities with only HOSTS and SHARES allowed (NFR2), and no OS specifics, Git or GitHub outside HOSTS (NFR3). Mixed safeguard outcomes aggregate as FAIL, else UNKNOWN (a failed execution counts as UNKNOWN), else PASS, with every safeguard's status, a count per status and a diagnostic for each UNKNOWN or failed safeguard kept (REQ8). A safeguard declares its kind (deterministic or judgement) explicitly, and a completed judgement is `judged`, never PASS (REQ2). `kaal-guards help` is mandatory and standalone (REQ9).

## Suppliers

SHARES owns the common command semantics: the result `kaal-shares/result@1` and its exit codes. GUARDS consumes that contract, defines no exit code, status or result shape of its own, carries capability evidence in the opaque `detail`, and never turns a shared UNKNOWN into FAIL. HOSTS exclusively abstracts OS-specific execution, Git and GitHub; GUARDS implements no OS specifics and uses neither Git nor GitHub directly. GUARDS may depend on HOSTS and SHARES and stays independent of the functional capabilities. Both suppliers are consumer-agnostic: they know nothing of GUARDS. The GUARDS DO waits on the SHARES DO ([SHARES CHG1](../../../kaal-shares/02-changes/CHG1/plan.md), #3993). No temporary local exit codes exist: the Cases take every code from the SHARES library, and what GUARDS still needs from SHARES and HOSTS is stated as BLK1 to BLK3 below.

## Blocks

What GUARDS needs from its suppliers before the DO, as [blocks/](blocks/), each with one change Case that checks the supplier's Case for exactly the need and dies with this Change: [BLK1](blocks/BLK1-shares-contract-library.md) the SHARES contract library is installable, [BLK2](blocks/BLK2-shares-exit-to-outcome.md) SHARES maps an exit code to one outcome, [BLK3](blocks/BLK3-hosts-run-command.md) HOSTS runs a command line, pipelines included, the same on every OS. Each block Case reads the supplier Case's Observer report and is UNKNOWN until that Case is observed GREEN. This Change is blocked while a block Case is not GREEN; no file states a status. The DO does not reimplement any of them.

## Name in GitHub

When wired, the check appears in GitHub with `KAAL guards` as the prefix of its check name, followed by a more specific name (for example `KAAL guards - protect promotion`). This Change only records the prefix; the exact name is chosen at WIRE.

## Release readiness

[14-operations/release-readiness.md](../../14-operations/release-readiness.md) tracks the path to `0.0.1-rc.0`.

## Scope

PLAN only. No WIRE, activation, ruleset, publication or migration of the legacy Guard. The `guards.json` field names and the report shape are DO decisions inside the behavior the requirements state; the Cases use a placeholder shape stated in `support.ts`.

## Impact of the alignment

The command was `run`, the unit a `guard` and the report `kaal-guards/run@1`; it is now `protect <subject>` and a `safeguard`, and the result is the SHARES `kaal-shares/result@1` with GUARDS' report in `detail`. No consumer exists yet and nothing is wired, so nothing migrates. GUARDS defines no exit codes: it takes them from SHARES, which is why its DO waits on the SHARES DO. A CONTROLS `check` result is carried in `detail` as found and never read. The legacy `kaal-guard` stays in service.
