# Requirements

| ID | Requirement | Verifier |
| --- | --- | --- |
| [REQ1](req1.md) | Repeatable selection | [T1](test-cases/T1-repeatable-pick.test.mjs) |
| [REQ2](req2.md) | Verified tarball | [T2](test-cases/T2-pack-dist.test.mjs) |
| [REQ3](req3.md) | Reject a broken handoff | [T3](test-cases/T3-pack-verifies-handoff.test.mjs) |
| REQ4 | Delivery requires the verified artifact, authorization, destination, delivery mechanism and evidence of required protections. | [T4](test-cases/T4-ship-gate.md) |
| REQ5 | Confirmation requires observed identity and integrity at the destination, plus the requested channel where applicable. | [T5](test-cases/T5-confirm-delivery.md) |
| [NFR1](nfr1.md) | Standalone installation | [T6](test-cases/T6-independent-install.test.mjs) |
| [REQ6](req6.md) | Legacy Pick receipts | [T7](test-cases/T7-legacy-receipt.test.mjs) |
| [REQ7](req7.md) | Execute declared builds | [T8](test-cases/T8-declared-typescript-build.test.mjs) |
| [REQ10](req10.md) | Declared build carries a Skill | |
| [REQ11](req11.md) | A package has one version identity | |
| [REQ12](req12.md) | A released version agrees with its release tag (deferred) | |
| [REQ13](req13.md) | The exact evaluated content stays retrievable (deferred) | |
