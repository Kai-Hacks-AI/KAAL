---
id: REQ3
guid: 2fcb22bd-fdcc-4a6c-871e-438fc318a4d5
---

# REQ3 - Conform to the shared command contract

`kaal-guides` follows the SHARES command contract (`kaal-shares/result@1`), referenced and not restated here. `verify` ends with one result line whose outcome matches its exit code: a conforming Skill passes, a non-conforming Skill fails, and misuse or an unavailable upstream validator is an ERROR execution. `help`, `--help` and `-h` print plain-text help on stdout and exit 0. The README, AGENTS.md and Skill point to SHARES for the contract. No command is added beyond `verify` and `help`.

[TC7](test-cases/TC7-command-contract.test.mjs) verifies it through the public command.
