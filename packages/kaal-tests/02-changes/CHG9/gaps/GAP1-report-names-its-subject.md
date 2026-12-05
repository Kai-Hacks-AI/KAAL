---
id: GAP1
guid: df4bb62c-0784-4721-b07c-44a802883c6e
targets: [eb6331ac-50d9-438a-afc7-e00bb654d055]
---

# GAP1 - the report names its subject

**Targets:** REQ19

**Current (main):** An Observer report carries no subject, so it cannot be bound to a source revision or an artifact digest.

**Target:** `verify` with `--revision` and `--artifact` prints the declared subject in the report, strictly validated, and prints today's report without them.
