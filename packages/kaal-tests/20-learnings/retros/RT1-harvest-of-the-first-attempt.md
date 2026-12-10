---
id: RT1
guid: 61813c14-8e8a-4f67-9094-60b28a41011a
status: observed
kind: retro
---

# RT1 - Harvest of the first kaal-tests attempt

An observed learning, not a standard. It carries no requirement, Case or rule. It explains why the [backlog](../../01-backlog/backlog.md) holds what it holds, so that the old machinery can be retired without losing the thinking.

## What happened

kaal-tests was built in small PDCA Changes (C1 to C5, CHG6 to CHG8, 4 to 10 Dec) around a command, `kaal-tests`: run a test, observe it, trace Cases to targets, verify a package. On 10 Dec the first live HOSTS publishing run failed on a jq slip in a guard. The Cases around that workflow executed only the part between `# guard-begin` and `# guard-end`, and the rest was checked structurally. The CPO asked for executable verification and Kai drew the conclusion: the key is the way of working, not running everything through kaal-tests binaries.

## Learnings

1. **The valuable part was the thinking, not the binary.** GREEN, RED and UNKNOWN, completeness apart from outcomes, and "UNKNOWN is never a pass" are rules an agent follows. They fit a Skill and need no command.
2. **Structure is not function.** The old Cases proved a lot about presence (markers, literals, file layout). The failure was in a path no Case ran. Fake the environment, not the behaviour.
3. **The command grew faster than its use.** `run`, `observe`, `verify`, `check-test-cases`, run records and tracing each had a PLAN, a DO and an ACT, while nothing yet consumed them. A binary or library should follow a consumer that needs it.
4. **Tracing is the only part that needs machinery.** A guid link from a Case to its target is cheap by hand and useful by tool. It stays as a candidate library (L3).
5. **Boundaries held.** TESTS observes, a consumer judges, nothing imports kaal-tests; a Case verifies own-package targets only (W9). These carry over unchanged.
6. **Readiness of a supplier is not success of its consumer** (RV1) and **the consumer owns the interface** (RV2) were found by planning, and apply to any package.

## The mnemonic

TESTS = Tracing Enabled Smart Testing System still reads true for the new minimum:

- **T**racing: a Case names what it verifies.
- **E**nabled: ordinary test files work without KAAL markup.
- **S**mart: knows what was expected, what was executed and what was not; presence of code is not evidence that it works (Owner 10 Dec).
- **T**esting: observes GREEN, RED or UNKNOWN, no verdicts.
- **S**ystem: the way of working, the Skill, with libraries and commands only when a consumer needs them.

Decided (Owner and CPO, 10 Dec): kept, with "Smart" read as above.

## Evidence

- CPO direction "Publishing failure, systemic correction", 10 Dec.
- [CTO response](https://github.com/Kai-Hacks-AI/KAAL/pull/4670) on executable workflow verification, with TC613 as the worked example.
- The first attempt stays in Git history; the pointers are the Source lines of the backlog.

Whether this becomes a requirement, a control or a new Change is a separate product decision.
