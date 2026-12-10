# Requirements - SHARES CHG4

- [REQ12](../../11-requirements/REQ12.md) - the command and the library are part of the Skill

REQ1 to REQ11 and NFR1 are unchanged.
- [REQ13](../../11-requirements/REQ13.md) - the library ships its type declarations
- [REQ14](../../11-requirements/REQ14.md) - SHARES does no file handling: `check` reads the result from standard input
- [REQ15](../../11-requirements/REQ15.md) - the Skill's `evals/` holds only agentskills.io evals; the external eval definition ships in `references/`
- [REQ16](../../11-requirements/REQ16.md) - help states the standard self-check invocation and its outcome semantics
- [REQ17](../../11-requirements/REQ17.md) - a consumer tells a failed invocation from a reported result
- [REQ18](../../11-requirements/REQ18.md) - `kaal-shares verify self` tests SHARES itself from its deployed Skill alone
- [REQ19](../../11-requirements/REQ19.md) - testing is `verify`: `check` becomes `verify result`
