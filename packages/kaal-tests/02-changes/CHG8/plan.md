---
id: CHG8
guid: 6bc7a95d-2937-4772-8e0a-8db8ccd61665
---

# PLAN - kaal-tests: verify every Case of a package in one run

## Why

Engineering, the consumer, wires CI gate G ("KAAL tests: <capability>") to TESTS directly, not through GUARDS (Kai, 5 December). `verify` for one guid or one record (CHG7) is not enough for that gate: without a way to enumerate and verify every Case of a package, Engineering would rebuild Case discovery in the workflow, which the CPO ruled out. Discovery belongs to TESTS.

## Move: current to intended

One requirement in the enduring solution, REQ18, with a target Case beside it. The gap GAP1 and its change Case are the only parts that live in this Change.

- **The command.** `kaal-tests verify <package-dir>`: when its argument is an existing directory, it finds every Case of the package (a test file whose leading frontmatter declares `verifies`), verifies each one exactly as `verify <guid>` does, and prints one `kaal-tests/observer@1` report with an outcome and an execution fact per Case guid and one `complete`.
- **No Case found is UNKNOWN, never a pass.** A package with no Cases prints an empty `cases` and `complete: false`. Any Case that is UNKNOWN or incomplete makes the report incomplete. A Case file without a `guid` is reported by its path as UNKNOWN and not-run. **Duplicate guids are refused:** when two Case files carry the same guid, neither is verified and neither overwrites the other; the guid is reported UNKNOWN and not-run and the report is incomplete. **Negative is not incomplete:** a package whose Cases all executed (for example one GREEN and one RED, both `succeeded`) gives `complete: true`, because RED is evidence. Only UNKNOWN or not-run makes a report incomplete.
- **The schema is unchanged.** Only the existing `observer@1` fields are used: no new field, no verdict. The consumer, here Engineering's gate, composes and interprets the report, and TESTS never turns UNKNOWN into GREEN. The exit code is the one `observe` gives today, and the SHARES mapping arrives with CHG7's DO.
- **One discovery.** The package mode reuses the existing Case lookup and the existing per-Case observation, so there is one implementation and no duplicated semantics.
- **Order.** `verify` for a directory does not need CHG7's guid and record forms. If this DO comes first it introduces the `verify` command for a directory argument, and CHG7's DO adds the guid and record forms and the `observe` alias. No SHARES block gates this Change, since it adds no exit semantics of its own.
- **Skill.** The Skill's change to name the package form needs an eval re-run, because the Skill hash is pinned by an eval Case. It is the DO's part, in the same step as CHG7's Skill change if they land together.

## What this Change contains

- REQ18 with its target Case beside it: a fixture package with a passing, a failing and a throwing Case, a test file with no frontmatter (ignored), a Case file without a guid, two Case files with one guid, a complete GREEN plus RED package, and an empty package.
- [GAP1](gaps/GAP1-verify-a-package.md) (target REQ18) with its own change Case, which tests the delta directly on a different fixture. Both Cases are RED today.

## Out of scope

Wiring the gate (Engineering), exit semantics (SHARES, via CHG7), verifying several packages at once, running Cases in parallel, and any change to `observer@1`. No DO is authorized.
