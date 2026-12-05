---
id: REQ9
guid: 01cccd20-3c25-437d-8e85-484d7002fc80
---

The trace gives, for each Case, its guid and its observed outcome as GREEN, RED or UNKNOWN, so that a consumer's Observer interface of the shape `{ "cases": { "<case guid>": "GREEN" | "RED" | "UNKNOWN" } }` is met. A Case that crashed, never loaded or was not observed is UNKNOWN, never GREEN or RED.

**Verified by:** A fixture of three Cases (GREEN, RED and one that crashes) is traced with `--run`. The per-guid outcomes fit the Observer shape as the consumer declares it, held as a fixture and never imported, and the crashed Case is UNKNOWN or absent.
