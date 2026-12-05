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
- **`observe` stays as a temporary alias** through the release candidates, with identical output and exit code, documented as deprecated. It is removed before the stable `0.0.1`, and a Case in the stable cut checks it is gone. Consumers switch on their own next touch, because a capability stays within what it owns.
- **The evidence schema is preserved.** The report schema stays `kaal-tests/observer@1`, byte for byte: it is the contract consumers read. `run` and `check-test-cases` are unchanged.
- **Compatibility of existing consumers.** The CHANGES block and gap Cases and PACKAGES' conformance Case read the report by JSON, so they keep working with no edit, through `observe` or through `verify` alike. TESTS edits none of them. Until each consumer moves to `verify`, the alias is what keeps it GREEN, and the alias is not removed while a consumer on `main` still calls `observe`.
- **`kaal-tests help` is mandatory.** It lists the commands (`verify`, `run`, `check-test-cases`, and `observe` as the deprecated alias). Its help request and text come from SHARES (`isHelpRequest`, `helpText`, BLK1). Registered access through BOOTS (`kaal tests help`) must be equivalent to standalone access: that is a need on BOOTS (BLK2). BOOTS prepares it as its CHG6, and the block stays UNKNOWN until BOOTS names its Case.
- **SHARES is adopted in this DO.** The minimum command contract (exit codes, structured output, diagnostics) comes from SHARES, and TESTS defines none of its own. It is a formal supplier block, [BLK1](blocks/BLK1-shares-command-contract.md): the Change is blocked as a whole while its Case is RED, so there is no partial DO. TESTS has no OS, Git or GitHub behaviour.
- **Skill:** moving the Skill to `verify` is the DO's part and needs an eval re-run, because TC37 pins the Skill hash.

## What this Change contains

- REQ17 with its target Case beside it (`verify` and `observe` give the same report and exit code for a GUID and for `--record`, and `help` lists the commands).
- [GAP1](gaps/GAP1-verify-is-the-command.md) (target REQ17) with its own change Case, which tests the delta directly: `verify` observes a Case. Both Cases are RED today.
- [BLK1](blocks/BLK1-shares-command-contract.md) (SHARES: the command contract and help) and [BLK2](blocks/BLK2-boots-registers-the-commands.md) (BOOTS: registered help equivalent to standalone help), each with its own block Case. The block Case reads the supplier's Observer report (`kaal-tests/observer@1`, passed in by the consumer) and is UNKNOWN when the report is missing or incomplete; BLK1 reads SHARES' Cases TC301, TC302 and TC308, and BLK2 is UNKNOWN until BOOTS names its Case. Open for the CPO: whether BLK2 gates the DO or only the equivalence claim (as written, an unresolved block blocks the Change as a whole).

## Out of scope

Removing `observe` (before stable, in its own Change), renaming the report schema, `verify` for structure (`check-test-cases`), and the consumers' own edits. No DO is authorized.
