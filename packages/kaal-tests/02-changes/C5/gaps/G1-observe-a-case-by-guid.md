---
id: G1
guid: e8c9f89a-b117-49d0-a50d-1d4f7e96adc4
targets: [eb1cb507-3f9d-4dcb-bde5-8279547a2e2b]
---

# G1 - observe a Case by guid

**Targets:** REQ14

**Current (main):** A consumer runs a supplier's Case itself and reads its output. There is no command that observes one Case and no versioned report.

**Target:** `kaal-tests observe <guid>` prints the versioned Observer report, so a consumer reads JSON and imports nothing.
