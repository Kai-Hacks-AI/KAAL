# Requirements

| ID | Requirement |
| --- | --- |
| [REQ1](req1.md) | Repeatable selection |
| [REQ2](req2.md) | Verified tarball |
| [REQ3](req3.md) | Reject a broken handoff |
| [REQ4](req4.md) | Delivery gate |
| [REQ5](req5.md) | Confirm delivery |
| [NFR1](nfr1.md) | Standalone installation |
| [REQ6](req6.md) | Legacy Pick receipts |
| [REQ8](req8.md) | Case standard |
| [REQ9](req9.md) | Node declarations for declared builds |
| [REQ7](req7.md) | Execute declared builds | [T8](test-cases/T8-declared-typescript-build.test.mjs) |
| [REQ10](req10.md) | Declared build carries a Skill | |
| [REQ11](req11.md) | A package has one version identity | |
| [REQ12](req12.md) | A released version agrees with its release tag (deferred) | |
| [REQ13](req13.md) | The exact evaluated content stays retrievable (deferred) | |
| [REQ18](req18.md) | A source package is verified against the common KAAL package structure | [T15](T15-source-structure.test.mjs) |
| [REQ19](req19.md) | A missing installation is UNKNOWN, not a package fault | [T16](T16-missing-install-unknown.test.mjs) |
| [REQ20](req20.md) | A distribution is verified against its manifest and the common distribution rules | [T17](T17-distribution.test.mjs) |
| [REQ21](req21.md) | Every package ships a self-check that the consumer invokes | [T18](T18-self-check.test.mjs) |
