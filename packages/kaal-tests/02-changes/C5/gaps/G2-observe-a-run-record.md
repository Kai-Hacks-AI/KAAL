---
id: G2
guid: d6d27d23-e50a-4e3d-b63b-0ffee16b6b5f
targets: [a02e8106-a1bb-4a52-907e-dd741c30a2f8]
---

# G2 - observe a run record

**Targets:** REQ15

**Current (main):** Each package reads its own run records with its own Case (REVIEWS INT1, HOSTS T1, TESTS G3). There is no command that reports what a retained run record shows.

**Target:** `kaal-tests observe --record <file>` prints the Observer report with a `runs` section of the facts the record states, and a missing, unreadable or foreign record is `unknown` with its reason. One script in TESTS serves every package.
