# Requirements

| ID | Requirement | Verifier |
| --- | --- | --- |
| REQ1 | The same declared package source and installed tool produce the same selected paths and bytes. | [T1](test-cases/T1-repeatable-pick.md) |
| REQ2 | A successful selection produces one tarball with exactly the selected paths and bytes, and records its integrity and the installed PACKAGES package version and tarball integrity. | [T2](test-cases/T2-pack-dist.md) |
| REQ3 | A missing or changed selection cannot produce a tarball. | [T3](test-cases/T3-pack-verifies-handoff.md) |
| REQ4 | Delivery requires the verified artifact, authorization, destination, delivery mechanism and evidence of required protections. | [T4](test-cases/T4-ship-gate.md) |
| REQ5 | Confirmation requires observed identity and integrity at the destination, plus the requested channel where applicable. | [T5](test-cases/T5-confirm-delivery.md) |
| NFR1 | PACKAGES installs and runs independently of other KAAL packages. | [T6](test-cases/T6-independent-install.md) |
