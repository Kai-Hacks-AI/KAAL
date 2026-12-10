---
id: CHG39
guid: a666ce35-e989-4249-8b82-beec911fe81f
---

# PLAN - the `GitHub` workflow and the `KAAL Engineering` workflow

## Why

The Owner's direction of 12-10: the top level of the checks is `KAAL <name>` for what KAAL judges and `GitHub` for what GitHub judges, with no umbrella workflow. Today CodeQL (`codeql.yml`, a matrix named `CodeQL (<language>)`) and Dependency Review (`dependency-review.yml`) are separate GitHub-judged workflows with names of their own. The live rulesets 24951062 and 24952357 require `CodeQL (actions)`, `CodeQL (javascript-typescript)` and `prepare hosts`, and both already carry the `code_scanning` rule for the tool CodeQL (alerts `errors`, security `high_or_higher`). CHG22's `kaal-engineering.yml` (on its collector, not yet on main) still holds the CodeQL matrix beside the dependency review. A row that may be required must have a fixed name (STD1 item 1), and the standard has no rule yet for GitHub-judged workflows or for a prototype row.

## From

1. CodeQL and Dependency Review are two workflows named after themselves; the CodeQL checks are matrix names.
2. `KAAL Engineering` (CHG22) carries the CodeQL matrix and the dependency review, and has none of the shape of STD1 item 9.
3. The required checks of the two rulesets name the CodeQL contexts.
4. The standard has no `GitHub <product>` rule and no prototype row.

## To

1. **A `GitHub` workflow** (`github.yml`, workflow name `GitHub`) with three fixed-name jobs that each call a reusable workflow: `check code (Actions)` and `check code (JS/TS)` call `github-codeql.yml` (one language each, no matrix), and `check dependencies` calls `github-dependency-review.yml`. Both reusable workflows are triggered by `workflow_call` only. The triggers of the caller are those of the two it replaces (pull request into main and `kaal/**`, merge group, push to main, the weekly schedule for CodeQL). The sources sit beside the other workflow sources; one WIRE replaces `codeql.yml` and `dependency-review.yml` in `.github/workflows/`. The check names a ruleset can require are the ones **observed on a real run** (a called job reports as `<caller job> / <called job>`), written into the ruleset step only after they are seen.
2. **A `KAAL Engineering` workflow** (`kaal-engineering.yml`, built on CHG22's file) of the shape of STD1 item 9, without the CodeQL matrix and the dependency review, which leave it: `identify engineering impact` (decided by `impact.sh` from two confs: `engineering/.kaal/config/engineering.conf` and `.github/.kaal/config/engineering.conf`, both subfolder confs, so the changed paths decide), the information rows `open engineering releases` and `open engineering changes` (never required), `open engineering workflows` (reports, per workflow in `.github/workflows/`, whether its name follows the naming rule, one line each, verdict first; it never fails and judges nothing else), `proto engineering` (never required, no other row waits for it), `prepare engineering` (the fail-fast gate: the workflow sources parse and the decision is stated; it packs nothing, because Engineering is not a package), `verify engineering standard` (the Cases of the wiring folder named by the conf), and `active engineering change` with `verify engineering change` (the Cases of the relevant Change context). The workflow is judged by the standard Case of STD1 (TC46) as every `kaal-*.yml`.
3. **The ruleset step (its own go):** the two rulesets stop requiring the `CodeQL (…)` contexts and keep `prepare hosts`; code scanning is then required only through the existing `code_scanning` rule for CodeQL (thresholds unchanged: alerts `errors`, security `high_or_higher`, as the rulesets have them today). The after-state of both rules is declared in `engineering/.kaal/config/rulesets/code-scanning.json`, with the before state exported for rollback. The cloud proxy refuses ruleset writes: Kai's local agent applies it. A test pull request shows the rule blocks a merge without results before the old contexts are dropped.
4. **The standard (STD1) gains two items:** a workflow whose judgement GitHub supplies is named `GitHub` or `GitHub <product>`, its file `github*.yml`, and every other KAAL workflow is `KAAL <name>`; and the fixed row `proto <capability>` for a prototype, never required and never waited for.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-the-engineering-workflow-is-on-main.md) | CHG22's `kaal-engineering.yml` is on main (its collector is promoted), so the DO edits it and does not add a second one. | Engineering (promotion) |

BLK1 is a block Case that must be GREEN before the DO starts.

## Cases

[TC618](blocks/BLK1-the-engineering-workflow-is-on-main.case.test.ts) verifies [BLK1](blocks/BLK1-the-engineering-workflow-is-on-main.md). RED today: the file is not on main.

[TC619](gaps/GAP1-github-judgement-is-one-workflow.case.test.ts) verifies [GAP1](gaps/GAP1-github-judgement-is-one-workflow.md). RED today: `github.yml` does not exist.

[TC620](gaps/GAP2-engineering-has-the-shape.case.test.ts) verifies [GAP2](gaps/GAP2-engineering-has-the-shape.md). RED today: the confs do not exist, so `impact.sh` decides no impact for any engineering path.

[TC621](gaps/GAP3-code-scanning-is-required-by-its-own-rule.case.test.ts) verifies [GAP3](gaps/GAP3-code-scanning-is-required-by-its-own-rule.md). RED today: the declared after-state does not exist.

[TC622](gaps/GAP4-the-names-follow-the-supplier.case.test.ts) verifies [GAP4](gaps/GAP4-the-names-follow-the-supplier.md). RED today: no `github*.yml` exists and the engineering workflow has no `proto engineering` row.

## Out of scope

Every WIRE (each needs the Owner's own go on its exact pull request), the ruleset step, the live `engineering.yml`, `ci.yml` and the other workflows, what `open engineering workflows` checks beyond the naming rule (separate Changes), the static gate, and moving Dependency Review into a required check.
