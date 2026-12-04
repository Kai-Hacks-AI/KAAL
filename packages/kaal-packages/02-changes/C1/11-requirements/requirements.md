# Requirements

| ID | Requirement | Verifier |
| --- | --- | --- |
| REQ1 | The same declared package source and installed tool produce the same selected paths and bytes. | [T1](../gaps/G1-pick-dist.md) |
| REQ2 | A successful selection produces one tarball with exactly the selected paths and bytes, and records its integrity and the installed PACKAGES package version and tarball integrity. | [T2](../gaps/G2-pack-dist.md) |
| REQ3 | A missing or changed selection cannot produce a tarball. | [T3](../cases/T3-pack-verifies-handoff.md) |
| REQ4 | Delivery requires the verified artifact, authorization, destination, delivery mechanism and evidence of required protections. | [T4](../gaps/G4-ship-gate.md) |
| REQ5 | Confirmation requires observed identity and integrity at the destination, plus the requested channel where applicable. | [T5](../gaps/G5-confirm-delivery.md) |
| NFR1 | PACKAGES installs and runs independently of other KAAL packages. | [T6](../cases/T6-independent-install.md) |
