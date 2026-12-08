---
id: REQ16
guid: 4eb4edd5-1347-457d-b54e-79217ca7176f
---

SHARES states the common interface of a capability's self-check, the test of the instrument itself, and nothing about which capabilities implement it. `kaal-shares help` and the library (`selfCheckHelp()`) state both parts of the shared contract: the invocation `kaal-<x> verify self` (no argument, no input, runs on the deployed capability alone, prints exactly one `kaal-shares/result@1`), and the outcome semantics: `PASS` the capability established that it is operational; `FAIL` it established that it is not, for example a bundled dependency it needs is established missing; `UNKNOWN` the fact cannot be established, never `PASS`; `ERROR` wrong use or a broken check. The exit codes are those of REQ1. The text names TESTS as the owner of Cases, Runner and Observer, and the capability as the owner of what operational means for it. SHARES prescribes no capability to implement it. `selfCheckHelp()` lets a capability include the same statement in its own help.

**Verified by:** the built `kaal-shares help` and library (`test-cases/REQ16-self_check_interface.test.ts`).
