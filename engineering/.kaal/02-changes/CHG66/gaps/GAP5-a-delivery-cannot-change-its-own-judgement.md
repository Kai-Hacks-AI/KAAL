---
id: GAP5
guid: 49304c8c-17dd-4d73-89ac-8f07967d77d2
---

# GAP5 - a delivery cannot change its own judgement criteria

**Current (main):** the judge reads the workflow standard from the root it judges, so a delivery that edits the standard (removes an item, adds one) changes the verdict on itself.

**Target:** the judge takes an authoritative standard from outside the judged root (`--standard <file>`), and the row `verify engineering workflows` passes the standard of main together with main's judge, treating the delivery only as data. A changed standard in a delivery does not alter the recorded verdict; the proposed change to the standard is assessed separately, when it is on main. The result keeps the revision judged (`artifact`) and the revision of main whose judge and standard decided (`judge`). Without the option the judge reads the root's own standard, as it does now.

A declaration only: no status and no Test Case pointer.
