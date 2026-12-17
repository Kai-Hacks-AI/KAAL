---
id: PLN11
guid: ac857b1e-b14b-4a21-b3f7-064378d4529f
---

# PLAN CHG11 - the PLANS command speaks the SHARES contract

## Intent

rc.0 needs every KAAL command to print one `kaal-shares/result@1` with the exit codes SHARES gives. `kaal-plans ready` prints its own report, exits 1 for both a finding and UNKNOWN evidence and 2 for a tool failure, and declares no dependency on SHARES. PLANS adopts the contract by reference: the existing readiness report rides in `detail.report`, the outcome follows the verdict, and SHARES is a declared dependency at the version it was verified with.

CHG11 (`change.md`) and PLN11 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gap

GAP1: the command prints its own report and its own exit codes and declares no SHARES dependency. Target REQ18, target Cases TC41, TC42 and TC43, change Case TC44.

## Scope

PLAN only. It amends REQ4 and REQ8 (the exit codes), adds REQ18, and amends the Cases that read the command's output so that they read `detail.report` and the new exit codes: P4, P8, TC3, TC4, TC5, TC25, the `expected.json` exit of the fixtures and the `reported` helper in `conformance.ts`. They are RED until the DO. The DO changes the command (the one result, the mapping, ERROR on misuse, the `--json` option removed), adds the dependency and its lock file, and updates the Skill text and the usage; it adds no capability. Not in scope: `verify self`, `verify standard` and the Skill's place in the build, which are their own Changes.

## Because

The common contract is what lets a consumer compose `ready` with an Observer, a judge and a wire without reading PLANS-specific output.
