---
id: REQ10
guid: 6ea922de-25fc-4abb-b5ca-81bb5f34d78c
---

The package offers one command, `kaal-changes`, whose script lives in the Skill (`skills/kaal-changes/scripts/`) and is named by `bin` in `package.json`. It speaks the SHARES contract: results are `kaal-shares/result@1` and the exit codes are 0 PASS or a completed judgement, 1 FAIL, 2 UNKNOWN, 3 ERROR. With no argument or with `help` it prints the SHARES help (purpose, usage, examples) and exits 0. A command it does not know, or a wrong invocation, is ERROR (exit 3) and never PASS. It offers exactly `help`, `check` and `verify self`, and nothing that runs Git, GitHub or a Case other than the shipped Cases of `verify self`.
