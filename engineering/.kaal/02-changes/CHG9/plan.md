---
id: CHG9
guid: e2ffaf08-1993-4d9d-b82a-4444366a2d69
---

# PLAN - CI names carry the family's verb

## Why

Kai 12-06: a ruleset sees only job names, the Actions UI sees only workflow names, and the pull request view shows both. The earlier rule, a prefix `KAAL tests|controls|guards|Engineering - <name>` on every check, doubles the family in the pull request view ("KAAL tests / KAAL tests - verify packages") and puts it into the one place a ruleset reads. The verbs of the capabilities already identify the family: tests verify, controls check, guards protect, engineers compose (reviews validate). Engineering aligns its own CI naming with that, and owns the policy because it owns the machine content under `engineering/.kaal/wiring/`.

## From

Workflow sources name their jobs with a family prefix (`KAAL tests - verify packages`); the policy is carried by memory and by reviews. No Case reads the names.

## To

A naming policy for every workflow source under `engineering/.kaal/wiring/workflows/` and every required context of a ruleset source under `engineering/.kaal/config/rulesets/`:

1. The workflow name is exactly one of `KAAL tests`, `KAAL controls`, `KAAL guards`, `KAAL engineers`, `KAAL reviews`.
2. Every job has an explicit `name` that starts with the verb of its workflow's family followed by a name: `verify <name>` (tests), `check <name>` (controls), `protect <name>` (guards), `compose <name>` (engineers), `validate <name>` (reviews). The job name carries no `KAAL` and no ` - `.
3. A job name is unique among all workflow sources, because a ruleset sees nothing else.
4. Every context a ruleset source requires is such a job name of a workflow source.

The pull request view then reads `KAAL tests / verify packages`, and a ruleset requires `verify packages`. The DO renames the job of `kaal-tests.yml` to `verify packages`. Installing the renamed workflow is a separate `.github` WIRE with Kai's own go; the check is not required anywhere today, so no ruleset changes. Legacy workflows under `.github` that Engineering does not own and that are being retired are out of this policy. Open Changes that name checks (CHG7's hotfix checks) align by their own amendment.

## Because

The verb keeps the job name unique without repeating the family, a ruleset context stays stable and readable, and the family is visible in the pull request view without doubling. Engineering holds the policy for its CI; the capability that executes a check owns the verb, not Engineering.

## Case

[TC20](gaps/GAP1-ci-names-do-not-carry-the-familys-verb.case.test.ts) verifies [GAP1](gaps/GAP1-ci-names-do-not-carry-the-familys-verb.md). It reads the workflow sources and the ruleset sources and checks both workflow and job names against points 1 to 4. It is RED today for `kaal-tests.yml`.

## Out of scope

The installing WIRE, any change to a live ruleset, the legacy `.github` workflows, and the CHG7 hotfix checks (their own amendment).
