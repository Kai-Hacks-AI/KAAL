---
id: G1
guid: afc48985-7f7e-4eed-84b9-a74cf11e62c6
targets: [3ae73162-7d2a-42f3-af01-44ca7e837b85]
---

# G1 - no dispatch of registered commands

**Gap:** `kaal` knows only `init`, `install` and the registry commands. A registered capability's own command is not reachable as `kaal <name>`.

**Delta:** `kaal <name> <arguments>` runs the registered package's command and passes its output and exit code through.

A gap declares only its targets. Its change Case verifies the delta itself and neither runs nor aggregates a target Case.
