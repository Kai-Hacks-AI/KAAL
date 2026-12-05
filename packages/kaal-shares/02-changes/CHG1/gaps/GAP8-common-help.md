---
id: GAP8
guid: 9883ba8e-d57d-46bc-bb1d-49feab3ce641
targets: [fad4b09d-b24e-427e-8dfc-a7e632f66ee1]
---

# GAP8 - common help

**Targets:** REQ7

**Current (main):** The package does not exist. KAAL has no common help facility: each command would invent its own.

**Target:** Every KAAL command answers `help`, `--help` and `-h` with plain-text help on stdout and exit 0, without producing a result line and without side effects. SHARES supplies the common facility: `isHelpRequest(args)` recognises a request and `helpText({command, purpose, usage, examples})` returns help in one common shape (command, purpose, usage, the four exit codes, the result schema, examples), so every capability's help reads the same way. Help is deterministic and its content does not depend on how the command was invoked, so standalone (`kaal-guards help`) and registered (`kaal guards help`) access give the same help; SHARES knows nothing of BOOTS, and each capability owns its own help content. `kaal-shares help` and `kaal-shares check --help` use it.
