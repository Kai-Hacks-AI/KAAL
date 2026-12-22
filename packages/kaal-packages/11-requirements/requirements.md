# Requirements

| ID | Requirement |
| --- | --- |
| [REQ1](req1.md) | Repeatable selection |
| [REQ2](req2.md) | Verified tarball |
| [REQ3](req3.md) | Reject a broken handoff |
| [REQ4](req4.md) | Delivery gate |
| [REQ5](req5.md) | Confirm delivery |
| [NFR1](nfr1.md) | Standalone installation |
| [REQ6](req6.md) | A Pick receipt in the prior format is refused | [T7](T7-legacy-receipt.test.ts) |
| [REQ8](req8.md) | Case standard |
| [REQ9](req9.md) | Node declarations for declared builds |
| [REQ7](req7.md) | Execute declared builds | [T8](test-cases/T8-declared-typescript-build.test.ts) |
| [REQ10](req10.md) | Declared build carries a Skill | [T13](T13-skill-only-build.test.ts) |
| [REQ11](req11.md) | A package has one version identity | |
| [REQ12](req12.md) | A released version agrees with its release tag (deferred) | |
| [REQ13](req13.md) | The exact evaluated content stays retrievable (deferred) | |
| [REQ17](req17.md) | A single-Skill package distributes its content inside the Skill | [T14](T14-single-skill-distribution.test.ts) |
| [REQ14](req14.md) | Commands follow the common command contract | [T17](T17-command-contract.test.ts) |
| [REQ16](req16.md) | A package declares itself a KAAL package | [T18](T18-declare-and-list.test.ts) |
| [REQ21](req21.md) | PACKAGES is written in TypeScript and built by its own declared build | [T15](T15-builds-itself.test.ts) |
| [REQ25](req25.md) | A delivery leaves a durable record | |
| [REQ26](req26.md) | The evidence of a release lives in the package and is not shipped | |
| [REQ29](req29.md) | Confirm compares a descriptive publisher declaration with the registry's publisher identity by correspondence | [T16](T16-publisher-correspondence.test.ts) |
| [REQ30](req30.md) | A package delivers its consumer AGENTS.md, apart from its development AGENTS.md | [T19](T19-consumer-agents.test.ts) |
| [REQ31](req31.md) | The package keeps a release readiness record | [T22](T22-release-readiness.test.ts) |
| [REQ32](req32.md) | The manifest is publishable | [T20](T20-publishable-manifest.test.ts) |
| [REQ33](req33.md) | The package delivers its own consumer AGENTS.md, picked and packed from itself | [T21](T21-own-consumer-agents.test.ts) |
| [REQ34](req34.md) | A delivery needs a valid release tag | [T25](T25-release-tag-gate.test.ts) |
| [REQ36](req36.md) | The release tag can be verified against an expected source commit | [T23](T23-release-tag-verification.test.ts) |
| [REQ37](req37.md) | A staged release declares the publisher identity it expects, and Confirm never passes without comparing it | [T24](T24-staged-publisher-identity.test.ts) |
