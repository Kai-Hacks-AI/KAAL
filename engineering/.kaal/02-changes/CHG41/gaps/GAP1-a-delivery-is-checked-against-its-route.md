---
id: GAP1
guid: f9e2296f-8e12-4d6a-9822-86d33a9f2e2c
---

# GAP1 - nothing checks a delivery against its route

**Current (main):** `kaal-releases route` exists in the package (REQ3); no workflow row asks it, and `kaal-releases.yml` states that there is no `route` row.

**Target:** a quiet, non-required row `route` states, from the command and configs of the authoritative `main`, never of the delivery or its target collector, and for a merge group only when the group holds exactly one pull request, whether a pull request fits the routes of the paths it changes.

A declaration only: no status and no Test Case pointer.
