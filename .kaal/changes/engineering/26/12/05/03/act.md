# ACT - Engineering CHG4: CI verifies the Cases of kaal-hosts on every operating system

This retrospective covers [CHG4](../../../../../../../engineering/.kaal/02-changes/CHG4/plan.md): the PLAN [#4087](https://github.com/Kai-Hacks-AI/KAAL/pull/4087) and the DO [#4095](https://github.com/Kai-Hacks-AI/KAAL/pull/4095). It answers the HOSTS need N3: the Cases of `kaal-hosts` run on Linux, macOS and Windows, not on one system only.

## Liked

The source is a plain workflow beside `kaal-tests.yml`, so it follows the same route: the Change carries it under `engineering/.kaal/wiring/workflows/` and a separate `wire/*` pull request installs it byte for byte. TC9 is GREEN on the source: a three-OS matrix, no `pull_request_target`, read-only permissions and only the allowed `KAAL tests` names. The CPO approved with the Owner's authorization.

## Learned

- A comment can trip a Case that scans text. TC9 matched the literal `pull_request_target` in a comment; rewording the comment fixed the source, not the Case.
- CHG4 reuses the gate of CHG3. Per-OS evidence needs no new judge, only the same report on three runners.

## Lacked

- The workflow is not installed. No run has happened on any of the three systems, so there is no three-OS evidence yet.
- The CPO asks to verify the TESTS runtime dependency before the WIRE: what `kaal-tests verify` needs on each runner.
- The check is not required, and no required-check change is proposed.

## Longed For

The installing WIRE with the Owner's go, then the first three-OS runs as the evidence of this Change, kept with the pull request. Retiring the old hosting lane follows stepwise, each step with its own go.

## Closed

The Change is closed on its collector. No WIRE, ruleset or required-check change was made and nothing was published.
