---
id: GAP2
guid: 803a00b9-64f0-4822-b122-9f1da2923dea
---

# GAP2 - a delivery of two or more routes is told to split

**Current (main):** a delivery whose paths follow two routes fails with reasons per path and no word on what to do.

**Target:** a FAIL whose governed paths follow two or more routes says, in the summary, that the delivery is split into one pull request per route and gives for each route its path count and the branch it belongs on; the verdict, the exit status and the reasons stay the package's.

A declaration only: no status and no Test Case pointer.
