---
id: GAP1
guid: 4721ef9f-e93b-4be0-addc-2d10226be1dc
targets: [311c123c-c212-4a8e-9add-be7cd36ddab7]
---

# GAP1 - verify a target folder

**Targets:** REQ21

**Current (main):** `verify <package-dir>` runs the Cases of a whole package one after the other, about 15 minutes on PACKAGES, and a consumer that wants only one Change or only the solution scope has to discover and call each Case itself.

**Target:** `verify <folder>` verifies the Cases under that folder only, concurrently, with the same report as before.
