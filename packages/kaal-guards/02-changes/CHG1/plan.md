# PLAN - kaal-guards rc.0: run what folders declare

## Intent

GUARDS is the common execution of declared assignments: the same `kaal-guards run` at a Git hook, in CI (including a check a ruleset requires) or in cron, over what folders declare in `guards.json`. See [INT1](10-intent/intent.md). This Change delivers `run` only, as `@kaihacksai/kaal-guards` `0.0.1-rc.0`.

## Roles

GUARDS executes declared assignments and reports facts. TESTS discovers and observes Cases. CONTROLS judges evidence. Engineering owns all wiring and may wire any executable directly, without GUARDS, so GUARDS is not a mandatory intermediary and its own delivery does not depend on it. Discoverable declared coverage (where is Case X exercised, where is Control Y judged) may follow in later rc.x and is not in this Change.

## Current and target

Current: no `kaal-guards` package exists. The legacy `kaal-guard` reads `.kaal/config/guard/<name>.md`, stays in service and is not touched. Target: `kaal-guards run [<folder>]` as stated by the requirements.

- [10-intent](10-intent/intent.md)
- [11-requirements](11-requirements/requirements.md): REQ1 to REQ6 and NFR1 to NFR2, one file each with `id` and `guid`
- [gaps/](gaps/): GAP1 to GAP6, one per requirement: current (main) against target. A gap is dumb and holds no status.

## Verification

Target Cases `TC1` to `TC8` in [test-cases](11-requirements/test-cases/) verify the requirements through the public command only, on fixture workspaces. They are executable and RED now, because the package does not exist: each stops at "a report is printed" or "the package has a manifest". They stay GREEN-or-RED on their own and outlive the Change. A gap is open while a Case for its target is RED. No file stores a status.

The Cases cover: declared guards run from their own folder (REQ1), exit codes and output pass through with no verdict (REQ2), an upstream pipeline failure is not masked (REQ3), a tree without any declaration is UNKNOWN while a folder without one beside declaring folders is not (REQ4), `node_modules`, `.git` and `dist` are not traversed and are listed as skipped (REQ5), a deterministic report (REQ6), and independence from other KAAL packages (NFR1, NFR2).

## Name in GitHub

When wired, the check appears in GitHub with `KAAL guards` as the prefix of its check name, followed by a more specific name (for example `KAAL guards / run`). This Change only records the prefix; the exact name is chosen at WIRE.

## Release readiness

[14-operations/release-readiness.md](../../14-operations/release-readiness.md) tracks the path to `0.0.1-rc.0`.

## Scope

PLAN only. No WIRE, activation, ruleset, publication or migration of the legacy Guard. The `guards.json` field names and the report shape are DO decisions inside the behavior the requirements state; the Cases use a placeholder shape stated in `support.ts`.
