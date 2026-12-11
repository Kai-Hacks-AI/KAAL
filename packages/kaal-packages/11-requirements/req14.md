---
id: REQ14
guid: 6297db71-f833-426d-9033-3b898d667b19
---

# REQ14 - Commands follow the common command contract

Every PACKAGES command answers `help`, `--help` and `-h` as the common command contract says, and reports its whole outcome, a wrong invocation included, through the common result, keeping its own domain evidence in the result detail, so a caller can tell a misuse of the command from a finding about its subject. PACKAGES keeps no local command semantics and does not restate the contract: [SHARES](../../kaal-shares/README.md) states it.
