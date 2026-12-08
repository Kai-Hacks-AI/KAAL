---
id: CHG22
guid: c7f7f5d9-f340-4e48-aa9d-75198dbbdb52
---

# PLAN - CodeQL and Dependency Review become one workflow, KAAL Engineering

## Why

Kai, 12-08: CodeQL and Dependency Review are Engineering's own checks (no package owns them) and belong under the family `KAAL Engineering`; he dislikes their names and that CodeQL shows twice on a pull request. Today there are two workflows named `CodeQL` and `Dependency Review`, and a pull request shows `CodeQL`, `CodeQL (actions)` and `CodeQL (javascript-typescript)`. Of those, `CodeQL (<language>)` are the two jobs of our workflow; the plain `CodeQL` is the check GitHub's code scanning rule creates for the result and carries its tool name, which a workflow cannot rename. A second reason for the doubled runs: the push trigger covers `kaal/**` as well as the pull request trigger, so a pull request from a collector branch is analysed twice.

## From

`.github/workflows/codeql.yml` (workflow `CodeQL`, jobs `CodeQL (<language>)`, push on `main` and `kaal/**`) and `.github/workflows/dependency-review.yml` (workflow and job `Dependency Review`). No source of either lives under `engineering/.kaal/wiring/workflows/`.

## To

1. One workflow source, `engineering/.kaal/wiring/workflows/kaal-engineering.yml`, named `KAAL Engineering` (layer one). GitHub shows workflow and job, so Kai's layering (12-08) is: layer one the workflow; layer two the jobs; layer three the details inside the dependency job, as its job summary.
   - `check code (GitHub Actions)` and `check code (JS/TS)`: one job per language (Kai, 12-08), named with the human-readable language, the CodeQL language ids staying internal (a matrix entry carries both), the CodeQL analysis exactly as today (same pinned actions, `build-mode: none`, category per language, `security-events: write` on these jobs only). Each job also writes a job summary, a clean list of the alerts of its own analysis by severity (critical, high, medium, low), PASS when there are none. The list is read from the SARIF file the analysis writes, so no further permission is needed.
   - `identify dependency change`: a first job that decides, from the changed files of the pull request, whether any dependency file changed (a `package.json`, a `package-lock.json`, or a workflow that pins an action). It writes one output and nothing else.
   - `check dependencies` (layer two): runs the pinned `dependency-review-action` once with all four aspects enabled, only when `identify dependency change` says so, with `contents: read` only. Detective, not required. **When no dependency file changed the job is skipped, not green:** the result is "not applicable", shown as a skipped job and never as a passing tick.
   - **Layer three** is the job summary the job writes: a clean list with one line each for Vulnerabilities (severity threshold), Licenses (allow list, with per-package exemptions), Packages (blocked list) and OpenSSF (minimum score), each PASS, FAIL or WARN, followed by the table of changed dependencies. It is rendered from the action's own outputs; where an aspect (the OpenSSF score) is not available as an output, the DO says so and measures what is, rather than showing a PASS it cannot back.
   The verbs are Engineering's own; `protect` stays with GUARDS. The names are a proposal for Kai's approval.
   **Policy.** The thresholds and lists live in one file, `engineering/.kaal/config/dependency-review.json` (failOnSeverity; allowLicenses with per-package exemptions; denyPackages; openssfWarnBelow), which the job reads. An aspect with no declared value is not checked silently: the line reads FAIL with the reason, because UNKNOWN is never accepted. The DO declares these proposed defaults in the file, for Kai to change in review: vulnerabilities fail at `high` or above; licences allowed MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC and 0BSD, no per-package exemptions; no blocked packages; OpenSSF warns below 3.0. They are defaults in a reviewable file, not decisions taken on Kai's behalf. Today's configuration, which passes no inputs, runs the action's defaults: vulnerabilities on at severity `low`; licenses on but with no list, so nothing is checked; no blocked packages; OpenSSF shown as information only. In this action OpenSSF only warns and cannot fail a job; making it fail needs another tool and is outside this Change.
2. Triggers: `pull_request` into `main` and `kaal/**`, `merge_group` (`checks_requested`), the weekly schedule, and `push` to `main` only. A pull request then shows each analysis once; the weekly run and the push to `main` keep the baseline for the default branch. Dependency review runs only for pull requests, as today.
3. Nothing else changes: no new permission, secret or trigger, no required check is made or dropped by this workflow.
4. The installing WIRE replaces `codeql.yml` and `dependency-review.yml` with `kaal-engineering.yml` in one `.github` pull request and needs the Owner's GO. It is **not** the ruleset step.
5. **The ruleset step, separate and the Owner's alone.** Rulesets 24952357 (old integration, `kaal/**`) and 24951062 (old promotion, default branch) require the contexts `CodeQL (actions)` and `CodeQL (javascript-typescript)`, and a `code_scanning` rule with tool `CodeQL`. Renaming the jobs changes the first two. Because a required context that no workflow produces blocks every merge, the safe order is: (a) remove the two contexts from both rulesets and keep the `code_scanning` rule as the gate; (b) the WIRE; (c) require the new names `check code (GitHub Actions)` and `check code (JS/TS)` once they have run. Each is the Owner's go; rollback exports are taken before (a).

## Because

Engineering's checks belong under one family with clear verb names, and a check should be seen once. The plain `CodeQL` result check is GitHub's and stays; the rest follows the naming rule.

## Cases

[TC41](gaps/GAP1-engineering-checks-are-one-workflow.case.test.ts) verifies [GAP1](gaps/GAP1-engineering-checks-are-one-workflow.md). RED today: there is no `kaal-engineering.yml` source.

## Out of scope

The installing WIRE, the ruleset change, the analysis content and pinned versions, the Dependency Review gating decision, the `CodeQL` result check of GitHub.
