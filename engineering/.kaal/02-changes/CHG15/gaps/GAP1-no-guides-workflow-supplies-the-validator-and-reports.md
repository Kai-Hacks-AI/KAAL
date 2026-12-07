---
id: GAP1
guid: f116e609-6911-4588-877d-b627f24b990f
---

# GAP1 - nothing gives the guides Cases the validator and the supplier reports

**Current (main):** no workflow installs the upstream validator or supplies the SHARES supplier reports, so the Cases of kaal-guides that need them stay UNKNOWN in CI.

**Target:** an independent `KAAL guides` workflow with the job `verify Skill standard` installs the pinned validator, observes the supplier Cases and supplies their reports before verifying kaal-guides.

A declaration only: no status and no Case pointer.
