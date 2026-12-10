---
id: CHG7
guid: 83800d19-7605-4b5e-b771-60828bd73730
---

# PLAN - kaal-tests: `verify` is the public command

## Why

The CPO aligned the public commands with the jobs consumers commission: TESTS verifies, CONTROLS checks, GUARDS protects, REVIEWS validates (5 December). Today TESTS' public command is `observe`, a name for the mechanism. Consumers already read its report: the CHANGES block and gap Cases, and PACKAGES' conformance Case.

## Move: current to intended

One requirement in the enduring solution, REQ17, with a target Case beside it. The gap GAP1 and its change Case are the only parts that live in this Change.

- **`verify` is the command.** `kaal-tests verify <guid> [<package-dir>]` and `kaal-tests verify --record <file>` give exactly the report that `observe` gives today and exit through the SHARES command contract (precedence in REQ17: ERROR, then FAIL when a Case was successfully observed RED even beside incomplete evidence, then UNKNOWN, then PASS), and `verify <package-dir>` (REQ18) exits the same way; `observe` keeps its former exit status (0 whenever a report is printed), so no existing consumer changes.
- **`observe` stays as a temporary alias** through the release candidates, with the identical report and its former exit status (0 whenever a report is printed), documented as deprecated. It is removed before the stable `0.0.1`, and a Case in the stable cut checks it is gone. Consumers switch on their own next touch, because a capability stays within what it owns.
- **Existing consumers are verified, not assumed.** After SHARES is adopted, the DO runs the actual consumer Cases (the CHANGES block and gap Cases and PACKAGES' conformance Case) against the new `verify` and `observe`, and they stay GREEN. TC55 also compares `verify` with the frozen `observer@1` reports captured before the change, so equality with `observe` is not the only evidence.
- **The evidence schema is preserved.** The report schema stays `kaal-tests/observer@1`, byte for byte: it is the contract consumers read. `run` and `check-test-cases` are unchanged.
- **Compatibility of existing consumers.** The CHANGES block and gap Cases and PACKAGES' conformance Case read the report by JSON, so they keep working with no edit, through `observe` or through `verify` alike. TESTS edits none of them. Until each consumer moves to `verify`, the alias is what keeps it GREEN, and the alias is not removed while a consumer on `main` still calls `observe`.
- **`kaal-tests help` is mandatory.** It lists the commands (`verify`, `run`, `check-test-cases`, and `observe` as the deprecated alias). Its help request and text come from SHARES (`isHelpRequest`, `helpText`, BLK1). Registered access through BOOTS (`kaal tests help`) may enrich the authoritative standalone help with registry context, but must not contradict or omit it (for rc.0, forwarding it is enough; no byte-for-byte equivalence is required) belongs to the registered-help integration scope (BOOTS CHG6 and Engineering's wiring), and it does not block standalone TESTS: no block here waits on it. BOOTS' Case for it is pinned there once it is on `main`.
- **SHARES is adopted in this DO, as a bundled dependency (Owner, 5 December).** TESTS declares `@kaihacksai/kaal-shares` as a bundled dependency from the verified local tarball, replaced by the npmjs dependency when that lands; it copies neither help text nor exit mapping. The DO waits for the PACKAGES mechanism that delivers it. The minimum command contract (exit codes, structured output, diagnostics) comes from SHARES, and TESTS defines none of its own. It is a formal supplier block, [BLK1](blocks/BLK1-shares-command-contract.md): the Change is blocked as a whole while its Case is RED, so there is no partial DO. TESTS has no OS, Git or GitHub behaviour.
- **Skill:** moving the Skill to `verify` is the DO's part and needs an eval re-run, because TC37 pins the Skill hash.

## What this Change contains

- REQ17 with its target Case beside it (`verify` and `observe` give the same report for a GUID and for `--record`, `observe` exits 0, `verify` exits through the SHARES mapping with that precedence for a GUID, a package directory and a record, and `help` lists the commands).
- [GAP1](gaps/GAP1-verify-is-the-command.md) (target REQ17) with its own change Case, which tests the delta directly: `verify` observes a Case. Both Cases are RED today.
- [BLK1](blocks/BLK1-shares-command-contract.md) (SHARES: the command contract and help) with its block Case. The block Case reads the supplier's Observer report (`kaal-tests/observer@1`, passed in by the consumer) and is UNKNOWN when the report is missing or incomplete; BLK1 reads SHARES' Cases TC301, TC302 and TC308.

## Out of scope

Removing `observe` (before stable, in its own Change), renaming the report schema, `verify` for structure (`check-test-cases`), and the consumers' own edits. No DO is authorized.
