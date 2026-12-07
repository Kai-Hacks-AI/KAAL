---
id: REQ6
guid: 0adf0dd6-3ebd-432e-81a1-7cc6f1501811
serves: [hosts/I2]
---

# REQ6 - HOSTS depends on no KAAL package

HOSTS sits at the bottom (Kai, 2026-12-07): it names no `@kaihacksai/*` package in any dependency field. The command contract (result, exit codes, help) is SHARES' and is used by whatever consumer runs HOSTS functions as commands. HOSTS offers functions that return plain data, and does not restate that contract: not the vocabulary, not the exit-code mapping, not the help shape.

Until the series that moves the command layer has landed (CHG12), the `kaal-hosts` commands still follow the contract through the SHARES library, and TC11 still judges them.
