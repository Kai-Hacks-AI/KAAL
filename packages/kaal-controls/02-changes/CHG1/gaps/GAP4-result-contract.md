---
id: GAP4
guid: 493bbf3f-b6e5-4eee-b1bd-c619839b623e
targets: [fa9ef9b3-ff0c-476a-9868-9956ab2a5946]
---

# GAP4 - result contract

**Targets:** REQ4

**Current (main):** The command does not exist. Engineering's interim judge is the only judge and is not packaged.

**Target:** The result has a structured JSON object on stdout (schema, verdict, and for each required Case what was found) and an exit code: 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR. ERROR is an execution problem (a wrong command or an unreadable rule), never an evidence outcome; FAIL is a finding. The common command semantics (exit-code and result envelope) belong to SHARES; CONTROLS defines only its verdict values.
