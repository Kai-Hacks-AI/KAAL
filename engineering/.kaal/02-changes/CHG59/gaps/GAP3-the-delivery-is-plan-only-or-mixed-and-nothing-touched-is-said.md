---
id: GAP3
guid: 37a8d574-bddb-4880-a3d3-4b731b123e00
---

# GAP3 - the delivery is plan-only or mixed, and nothing touched is said

**Current (main):** nothing states whether a delivery carries only plans.

**Target:** `delivery: plan-only (<n> paths)` when every changed path lies under a `02-plans/` folder, else `delivery: mixed (<p> plan paths, <o> other paths)`; a delivery touching no planning scope says `nothing to check (no planning scope touched)`; a missing argument is the only failure (exit 1).

A declaration only: no status and no Test Case pointer.
