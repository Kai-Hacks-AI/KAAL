---
id: CHG7
guid: 83800d19-7605-4b5e-b771-60828bd73730
---

# PLAN - kaal-tests: `verify` is the public command

## Why

The CPO aligned the public commands with the jobs consumers commission: TESTS verifies, CONTROLS checks, GUARDS protects, REVIEWS validates (5 December). Today TESTS' public command is `observe`, a name for the mechanism. Consumers already read its report: the CHANGES block and gap Cases, and PACKAGES' conformance Case.

## Move: current to intended

One requirement in the enduring solution, REQ17, with a target Case beside it. The gap GAP1 and its change Case are the only parts that live in this Change.

- **`verify` is the command.** `kaal-tests verify <guid> [<package-dir>]` and `kaal-tests verify --record <file>` give exactly the report and the exit code that `observe` gives today.
- **`observe` stays as an alias** for `0.0.1-rc.0`, with identical output and exit code, documented as deprecated. A later release candidate removes it, never within this Change. Consumers switch on their own next touch, because a capability stays within what it owns.
- **The report is unchanged.** The schema stays `kaal-tests/observer@1`: it is the contract consumers read, and it is not renamed here. `run` and `check-test-cases` are unchanged.
- **Need on SHARES (stated, not solved here):** the minimum command contract for exit codes, structured output and diagnostics. Until SHARES supplies it, `verify` keeps today's behaviour, and a follow-up Change adopts the SHARES contract. TESTS defines no exit semantics of its own and no OS, Git or GitHub behaviour.
- **Skill:** moving the Skill to `verify` is the DO's part and needs an eval re-run, because TC37 pins the Skill hash.

## What this Change contains

- REQ17 with its target Case beside it (the same fixture Cases as REQ14: `verify` and `observe` give the same report and exit code).
- [GAP1](gaps/GAP1-verify-is-the-command.md) (target REQ17) with its own change Case, which tests the delta directly: `verify` observes a Case. Both Cases are RED today.

## Out of scope

Removing `observe`, renaming the report schema, `verify` for structure (`check-test-cases`), the SHARES exit contract, and the consumers' own edits. No DO is authorized.
