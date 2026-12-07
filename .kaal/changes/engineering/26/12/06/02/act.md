# ACT - Engineering CHG9: CI names carry the family's verb

This retrospective covers [CHG9](../../../../../../../engineering/.kaal/02-changes/CHG9/plan.md): the PLAN [#4185](https://github.com/Kai-Hacks-AI/KAAL/pull/4185) and the DO [#4189](https://github.com/Kai-Hacks-AI/KAAL/pull/4189). It replaces the four-prefix rule for check names by Kai's scheme: the workflow is named `KAAL <family>`, the job starts with the family's verb (tests verify, controls check, guards protect, engineers compose, reviews validate), and a ruleset requires job names only.

## Liked

The policy is a Case, not a convention: TC20 reads every workflow source and every ruleset source, so a name that breaks it is red before it is installed. The DO was one rename and nothing else.

## Learned

- The CPO caught that the first TC20 checked for at least one explicit job name per workflow, not every job; a workflow mixing named and unnamed jobs would have passed. The amendment parses each job block.
- The same pull request view that shows `KAAL tests / KAAL tests - verify packages` doubled the family; reading names by what each surface shows (a ruleset sees job names, the Actions list sees workflow names) settled the rule.

## Lacked

- The installed copy `.github/workflows/kaal-tests.yml` and any live ruleset that requires the old context are not changed: that is a WIRE with the Owner's own go.
- Workflow sources of other capabilities were not renamed here; their threads were told.

## Longed For

Promote the collector, then cut the installing WIRE for the renamed `kaal-tests.yml` together with the required-context change, byte for byte.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
