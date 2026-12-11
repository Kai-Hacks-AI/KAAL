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
2. **A `KAAL Engineering` workflow** (`kaal-engineering.yml`, built on CHG22's file) of the shape of STD1 item 9, without the CodeQL matrix and the dependency review, which leave it: `identify engineering impact` (decided by `impact.sh` from two confs, both subfolder confs, so the changed paths decide: `engineering/.kaal/config/engineering.conf`, which the DO adds, and the conf for `.github/`, which **the WIRE installs** at `.github/.kaal/config/engineering.conf` from the source `engineering/.kaal/wiring/config/engineering.github.conf` that the DO adds; a path under `.github/` reaches main only through a `wire/*` branch (engineering/CHG41 route, required since 2026-12-11), so the DO and its promotion cannot carry the file itself), the information rows `open engineering releases` and `open engineering changes` (never required), `open engineering workflows` (reports, per workflow in `.github/workflows/`, whether its name follows the naming rule, one line each, verdict first; it never fails and judges nothing else), `proto engineering` (never required, no other row waits for it), `prepare engineering` (the fail-fast gate: the workflow sources parse and the decision is stated; it packs nothing, because Engineering is not a package), `verify engineering standard` (the Test Cases of the wiring folder named by the conf), and `active engineering change` with `verify engineering change` (the Test Cases of the relevant Change context). The workflow is validated by the standard Test Case of STD1 (TC46) as every `kaal-*.yml`.
3. **The ruleset step (its own go) keeps protection continuous.** It has two parts. First the replacement protection is added beside the old: the rulesets also require the new `GitHub` check names, **as observed on a real run after the WIRE**, and keep the `CodeQL (…)` contexts and `prepare hosts`; the existing `code_scanning` rule for CodeQL stays (alerts `errors`, security `high_or_higher`, unchanged). A test pull request then **witnesses** that the new required checks and the rule block a merge (its evidence is recorded). Only after that is the `CodeQL (…)` pair removed. The declared intermediate and final states, with the witness, are in `engineering/.kaal/config/rulesets/code-scanning.json`, which is written by the ruleset step's own pull request, not by the DO. The cloud proxy refuses ruleset writes: Kai's local agent applies each part, and the before export is kept for rollback.
4. **CHG22's Test Case TC41 is retired, and target coverage for the new implementation exists before it goes (CPO, review on #4786: Change Testing is temporary transition evidence, Target Testing is persistent protection).** TC41 reads CHG22's `kaal-engineering.yml` for the CodeQL matrix and the dependency review, which this Change moves out of that file (items 1 and 2). It cannot stay GREEN and the file cannot keep both. **The replacement coverage is a permanent Engineering Case, `engineering/.kaal/wiring/workflows/github.case.test.ts`, beside the sources it reads** (as `kaal-hosts.case.test.ts` and `standard.case.test.ts` sit beside theirs). It is Target Testing: it holds, on the new sources, every substantive assertion TC41 held: the policy file as the one source of thresholds, one line per aspect (Vulnerabilities, Licenses, Packages, OpenSSF), a skipped job where the review is not applicable and never a green tick, the alerts listed by severity from the SARIF file, the triggers (push to main only, pull request into main and `kaal/**`, merge group, the weekly schedule), pinned actions, and `security-events: write` only where the analysis runs. It lands in the same DO that removes TC41, so there is no commit in which the protection is missing. Nothing is weakened: only the file that holds each assertion changes. [TC625](gaps/GAP5-what-chg22-held-still-holds.case.test.ts) is the Change Case (temporary, it dies with this Change): it verifies that the permanent Case exists and holds each of those assertions, and that TC41 is gone; there is no requirement to keep TC625 afterwards. CHG22's PLAN is not amended; it stays as completed.
5. **The standard (STD1) gains two items:** a workflow whose judgement GitHub supplies is named `GitHub` or `GitHub <product>`, its file `github*.yml`, and every other KAAL workflow is `KAAL <name>`; and the fixed row `proto <capability>` for a prototype, never required and never waited for.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-the-engineering-workflow-is-on-main.md) | CHG22's `kaal-engineering.yml` is on main (its collector is promoted), so the DO edits it and does not add a second one. | Engineering (promotion) |

BLK1 is a block Test Case that must be GREEN before the DO starts.

## Test Cases

[TC618](blocks/BLK1-the-engineering-workflow-is-on-main.case.test.ts) verifies [BLK1](blocks/BLK1-the-engineering-workflow-is-on-main.md). RED today: the file is not on main (the Test Case asks `origin/main`, never the checkout; with no `origin/main` it reports UNKNOWN, not GREEN).

[TC619](gaps/GAP1-github-judgement-is-one-workflow.case.test.ts) verifies [GAP1](gaps/GAP1-github-judgement-is-one-workflow.md). RED today: `github.yml` does not exist.

[TC620](gaps/GAP2-engineering-has-the-shape.case.test.ts) verifies [GAP2](gaps/GAP2-engineering-has-the-shape.md). RED today: the confs do not exist, so `impact.sh` decides no impact for any engineering path.

[TC621](gaps/GAP3-code-scanning-is-required-by-its-own-rule.case.test.ts) verifies [GAP3](gaps/GAP3-code-scanning-is-required-by-its-own-rule.md). RED today: the declared states do not exist. It validates that the intermediate state requires every current `CodeQL (…)` context, `prepare hosts`, the new `GitHub` checks and the code scanning rule, and that a final state without the `CodeQL (…)` contexts exists only when a witness (a test pull request that was blocked) is recorded. It runs at the ruleset step.

[TC622](gaps/GAP4-the-names-follow-the-supplier.case.test.ts) verifies [GAP4](gaps/GAP4-the-names-follow-the-supplier.md). RED today: no `github*.yml` exists and the engineering workflow has no `proto engineering` row. **Amendment 2 (CPO review on the DO #4834, CHG26 parity):** it also holds that every informational row of `kaal-engineering.yml` that reports (`open engineering workflows`, `proto engineering` and `active engineering change`, as `open engineering releases` and `open engineering changes` already do; `identify`, `prepare` and the two `verify` rows already do) states its result for a person (job summary) and for an agent (a JSON job output `result`) from one value. RED on the DO as first pushed: those rows write a summary only. **Amendment 3 (CPO hold on #4834):** the list includes the third summary-only row, `active engineering change`.

[TC625](gaps/GAP5-what-chg22-held-still-holds.case.test.ts) verifies [GAP5](gaps/GAP5-what-chg22-held-still-holds.md). RED today: the new sources, the permanent Case and its protection do not exist. It holds on the new sources what CHG22's TC41 held (item 4), and it verifies the replacement: `github.case.test.ts` exists beside the sources and holds each of those assertions, and TC41 is gone. It is the Change Case: it dies with this Change, and the permanent Case stays.

## Out of scope

Every WIRE (each needs the Owner's own go on its exact pull request), the ruleset step, the live `engineering.yml`, `ci.yml` and the other workflows, what `open engineering workflows` checks beyond the naming rule (separate Changes), the static gate, and moving Dependency Review into a required check.
