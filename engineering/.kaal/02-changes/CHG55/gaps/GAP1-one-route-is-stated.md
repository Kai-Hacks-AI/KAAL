---
id: GAP1
guid: 53deb800-3da7-460f-bf56-d86a45dd82e5
---

# GAP1 - the route check states its route and, for one route, the branch it belongs on

**Current (main):** the job summary of `route` holds the verdict line only; a reader of a failed delivery does not see which route its paths follow or which branch it belongs on.

**Target:** below the verdict line the summary holds a table `route | paths` with one row per route (the route as the config states it, the number of paths); for a delivery of one route that FAILs, one line says the delivery belongs on a branch matching the route's own step (for example `kaal/a/*`); a PASS adds the table only.

A declaration only: no status and no Test Case pointer.
