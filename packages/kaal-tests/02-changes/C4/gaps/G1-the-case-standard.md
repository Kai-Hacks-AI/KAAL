---
id: G1
guid: 43ac7976-ad5b-4ced-82ec-8b6b8e443f11
targets: [91258809-8894-4109-98de-364bc589746b]
---

# G1 - the Case standard

**Targets:** REQ13

**Current (main):** Nothing says that a Case executes nothing, and Cases run other Cases and read their output; blocks name no verifying Cases of their own. PLANS' P8 read P3's output to decide UNKNOWN.

**Target:** A scan flags a Case that executes another Case or reads another Case's output, and a block without verifying Cases. The Observer report is the one way results reach a consumer.
