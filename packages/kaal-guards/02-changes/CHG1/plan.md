# PLAN - kaal-guards rc.0: protect a declared subject

## Intent

GUARDS protects a declared subject by exercising its assigned safeguards: `kaal-guards protect <subject>`, for example `protect promotion`. The subject is independent of the station where protection is exercised (a Git hook, CI including ruleset-required checks, cron). See [INT1](10-intent/intent.md). This Change delivers `protect` only, as `@kaihacksai/kaal-guards` `0.0.1-rc.0`.

## Roles

GUARDS exercises safeguards and reports facts, capturing their exit codes and output without interpreting CONTROLS semantics. TESTS verifies, CONTROLS checks evidence against criteria, REVIEWS validates by judgement. Engineering owns all wiring and may wire any executable directly, without GUARDS, so GUARDS is not a mandatory intermediary and its own delivery does not depend on it. Discoverability (where a Case is verified, where a Control is checked, which safeguards protect an operation) is preserved: the declarations are readable files and the report lists the declared subjects. A fuller cross-station map is for later rc.x.

## Current and target

Current: no `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, stays in service and is not touched. Target: `kaal-guards protect <subject> [<folder>]` as stated by the requirements.

- [10-intent](10-intent/intent.md)
- [11-requirements](11-requirements/requirements.md): REQ1 to REQ7 and NFR1 to NFR3, one file each with `id` and `guid`
- [gaps/](gaps/): GAP1 to GAP7, one per requirement: current (main) against target. A gap is dumb and holds no status.

## Verification

Target Cases `TC1` to `TC10` in [test-cases](11-requirements/test-cases/) verify the requirements through the public command only, on fixture workspaces. They are executable and RED now, because the package does not exist: each stops at "a report is printed" or "the package has a manifest". They stay GREEN-or-RED on their own and outlive the Change. A gap is open while a Case for its target is RED. No file stores a status.

The Cases cover: the subject's safeguards run from their own folder and the declared subjects are listed (REQ1), exit codes and output are captured uninterpreted and the command's exit follows the common contract SHARES owns, with UNKNOWN never collapsed into FAIL (REQ2), an upstream pipeline failure is not masked (REQ3), UNKNOWN for an empty tree, an unknown subject and an invalid declaration while a folder without one is not (REQ4), `node_modules`, `.git` and `dist` are not traversed and are listed as skipped (REQ5), the complete report is deterministic (REQ6), the same result at any station (REQ7), no verdict (NFR1), independence from the functional capabilities with only HOSTS and SHARES allowed (NFR2), and no OS specifics, Git or GitHub outside HOSTS (NFR3).

## Suppliers

SHARES owns the common command semantics, including exit codes (PASS, FAIL, UNKNOWN, tool failure); GUARDS uses that contract and defines none, and never turns a shared UNKNOWN into FAIL. HOSTS exclusively abstracts OS-specific execution, Git and GitHub; GUARDS implements no OS specifics and uses neither Git nor GitHub directly. GUARDS may depend on HOSTS and SHARES and stays independent of the functional capabilities. Both suppliers are consumer-agnostic: they know nothing of GUARDS. Until they supply what GUARDS needs, DO states the gap as a block and does not reimplement it.

## Name in GitHub

When wired, the check appears in GitHub with `KAAL guards` as the prefix of its check name, followed by a more specific name (for example `KAAL guards / protect promotion`). This Change only records the prefix; the exact name is chosen at WIRE.

## Release readiness

[14-operations/release-readiness.md](../../14-operations/release-readiness.md) tracks the path to `0.0.1-rc.0`.

## Scope

PLAN only. No WIRE, activation, ruleset, publication or migration of the legacy Guard. The `guards.json` field names and the report shape are DO decisions inside the behavior the requirements state; the Cases use a placeholder shape stated in `support.ts`.

## Impact of the alignment

The command was `run`, the unit a `guard` and the report `kaal-guards/run@1`; it is now `protect <subject>`, a `safeguard` and `kaal-guards/protect@1`. No consumer exists yet and nothing is wired, so nothing migrates. A CONTROLS `check` result (with its JSON) is carried as the safeguard's output; GUARDS takes its own exit code from the SHARES contract and does not read CONTROLS semantics. The proposed values 0 PASS, 1 FAIL, 2 UNKNOWN, 3 tool failure are the Cases' placeholder until SHARES supplies the contract. The legacy `kaal-guard` stays in service.
