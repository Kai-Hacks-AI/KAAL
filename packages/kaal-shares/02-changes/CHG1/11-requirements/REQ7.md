---
id: REQ7
guid: fad4b09d-b24e-427e-8dfc-a7e632f66ee1
---

Every KAAL command answers `help`, `--help` and `-h` with plain-text help on stdout and exit 0, without producing a result line and without side effects. SHARES supplies the common facility: `isHelpRequest(args)` recognises a request and `helpText({command, purpose, usage, examples})` returns help in one common shape (command, purpose, usage, the four exit codes, the result schema, examples), so every capability's help reads the same way. Help is deterministic and its content does not depend on how the command was invoked, so standalone (`kaal-guards help`) and registered (`kaal guards help`) access give the same help; SHARES knows nothing of BOOTS, and each capability owns its own help content. `kaal-shares help` and `kaal-shares check --help` use it.

**Verified by:** the library's `isHelpRequest` and `helpText`, and the packaged `kaal-shares help` (`test-cases/REQ7-help.test.ts`).
