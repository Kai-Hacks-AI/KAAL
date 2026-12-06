---
id: NFR1
guid: 3a32fe18-bea0-4e15-a458-438cc3042e3b
---

Declare planning content, and judge only the readiness of a plan. kaal-plans never judges anything else (whether a Change is done, authorized or merged), never observes or runs a Case, writes no status into a plan, and has no runtime dependency and no import of another capability. The Change container, its structure and its lifecycle are not declared here. CONTROLS may later enforce the readiness verdict (GUARDS in CI); the conformance Cases and the results file are data for an Observer (TESTS).

**Verified by:** review of the shipped content: the only verdict the standard or the script yields is ready or not ready for a plan, no field holds a status, and no `import` leaves the package.