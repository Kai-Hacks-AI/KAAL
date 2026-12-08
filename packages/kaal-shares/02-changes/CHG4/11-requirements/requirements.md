# Requirements - SHARES CHG4

- [REQ12](REQ12.md) - the command and the library are part of the Skill

REQ1 to REQ11 and NFR1 are unchanged.
- [REQ13](REQ13.md) - the library ships its type declarations
- [REQ14](REQ14.md) - SHARES does no file handling: `check` reads the result from standard input
- [REQ15](REQ15.md) - the Skill's `evals/` holds only agentskills.io evals; the external eval definition ships in `references/`
- [REQ16](REQ16.md) - help states the standard self-check invocation and its outcome semantics
- [REQ17](REQ17.md) - a consumer tells a failed invocation from a reported result
- [REQ18](REQ18.md) - `kaal-shares verify self` tests SHARES itself from its deployed Skill alone
- [REQ19](REQ19.md) - testing is `verify`: `check` becomes `verify result`
