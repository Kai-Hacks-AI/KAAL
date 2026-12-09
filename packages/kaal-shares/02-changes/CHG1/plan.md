# PLAN - kaal-shares rc0: one result contract for KAAL commands

## Why

CPO reviews of GUARDS #3983 and CONTROLS #3988 found that each PLAN defines exit codes and result shapes on its own, and TESTS `observe` (becoming `verify`) has a third. The CPO architecture handover names SHARES as the foundational supplier of genuinely common KAAL semantics. The minimum contract must exist before functional packages duplicate it, so SHARES is on the critical path for CONTROLS and GUARDS.

## What

The contract and a tiny library, nothing else.

- **Exit codes** ([REQ1](../../11-requirements/REQ1.md)): 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR.
- **Result envelope** ([REQ2](../../11-requirements/REQ2.md)): one JSON object `kaal-shares/result@1` as the last stdout line, with three kinds of statement kept apart: `execution` (`COMPLETED` or `ERROR`), `outcome` (evidence outcome of a deterministic tool) and `conclusion` (judgement, for REVIEWS), plus `diagnostics` for people.
- **Inconclusive evidence** ([REQ3](../../11-requirements/REQ3.md)): the producing capability declares whether its evidence is valid and complete (SHARES does not judge domain evidence); evidence declared invalid or incomplete is never `PASS` or `FAIL`, it is `UNKNOWN` with a named reason.
- **Conformance check** ([REQ4](../../11-requirements/REQ4.md)): `kaal-shares check <result.json> [--exit <code>]`, itself a SHARES result, so a consumer's Case can verify that its command speaks the contract.
- **Judgement without authority** ([REQ5](../../11-requirements/REQ5.md)): REVIEWS reports a conclusion and no outcome; a completed judgement exits 0 but is never a PASS (`kind` tells them apart); the consumer decides what it means.
- **Common help** ([REQ7](../../11-requirements/REQ7.md)): every KAAL command answers `help`, `--help` and `-h` with plain text and exit 0; SHARES supplies `isHelpRequest` and `helpText` so all capabilities' help has one shape, whether reached standalone or through BOOTS (which dispatches and never duplicates help content).
- **Independence and determinism** ([REQ6](../../11-requirements/REQ6.md), [NFR1](../../11-requirements/NFR1.md)).

Library surface: `createResult(input)`, `exitCodeOf(result)`, `outcomeOfExit(code, kind)`, `serialize(result)`, `isHelpRequest(args)`, `helpText(spec)`. A consumer holding both a functional package and SHARES composes them; SHARES never coordinates capabilities.

## Where

`packages/kaal-shares`: `02-changes/CHG1` holds the intent, requirements, gaps and Cases; `13-source` is TypeScript built to `dist` by PACKAGES; `14-operations/release-readiness.md` is the readiness record. The DO adds `package.json` (`@kaihacksai/kaal-shares`, `0.0.1-rc.0`, public, dist-tag `next`, `exports` and the `kaal-shares` bin), `AGENTS.md` and the `dist/AGENTS.md` source. No runtime dependency.

## Enduring requirements, gaps and Cases

[10-intent](10-intent/intent.md) and the requirements are written as they hold after the Change. [gaps/](gaps/) state current (main) against target, one per requirement. Each requirement has a target Case in [11-requirements/test-cases](../../11-requirements/) that reaches SHARES only through the built library entry or the built `kaal-shares` command. All are RED today because the package does not exist. A gap is open while its Case is RED.

| Requirement | Gap | Case |
|---|---|---|
| REQ1 | GAP1 | TC301 |
| REQ2 | GAP2 | TC302 |
| REQ3 | GAP3 | TC303 |
| REQ4 | GAP4 | TC304 |
| REQ5 | GAP5 | TC305 |
| REQ6 | GAP6 | TC306 |
| REQ7 | GAP8 | TC308 |
| NFR1 | GAP7 | TC307 |

CI checks this package contributes are named `KAAL shares - <specific name>`.

## Transition for consumers

SHARES is delivered first (this Change's DO). CONTROLS #3988 and GUARDS #3983 then consume the SHARES contract and carry no duplicated exit-code or envelope implementation of their own; their PLANs are amended to say so, and their DOs follow the SHARES DO. TESTS keeps `observe` as an alias when it renames to `verify`; its report (`kaal-tests/observer@1`) stays as it is and can ride in `detail`, so pipelines do not break. SHARES owns the common result semantics and never judges the validity of a capability's domain evidence: the producing capability owns that. SHARES migrates nothing in other packages.

## Out of scope

A Skill (the `dist/AGENTS.md` carries the Agent level for rc.0; a Skill follows in a later release candidate if consumers need it), report formats of other capabilities, aggregation of several results (consumer choice), any enforcement or wiring, OS, Git and GitHub (HOSTS), the Ship, tag and CI gates, and publication. No WIRE is authorized by this PLAN.
