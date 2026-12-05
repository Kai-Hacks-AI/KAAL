---
id: REQ7
guid: 5ff1ab50-e6c6-4aae-819d-e8e4b6646d6c
---

`kaal-controls help` is mandatory. It exits 0 and prints help produced by SHARES that names the `check` command, its inputs and its exit codes as SHARES states them. CONTROLS contains no help machinery of its own. When CONTROLS is registered through BOOTS, the same help is shown through BOOTS, equivalent to the bin's.

**Verified by:** the packaged `kaal-controls help` (`test-cases/REQ7-help.test.ts`); the BOOTS-registered form is verified when BOOTS registration is delivered.
