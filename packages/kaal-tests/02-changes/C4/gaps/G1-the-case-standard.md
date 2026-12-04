---
id: G1
guid: 43ac7976-ad5b-4ced-82ec-8b6b8e443f11
targets: [91258809-8894-4109-98de-364bc589746b]
---

# G1 - the Case standard

**Targets:** REQ13

**Current (main):** Nothing says what a Case may verify, and Cases run other Cases and read their output. PLANS' P8 read P3's output to decide UNKNOWN.

**Target:** A scan flags a Case that verifies the wrong kind of guid, executes another Case, or reads another Case's output. The Observer report is the one way results reach a consumer.
