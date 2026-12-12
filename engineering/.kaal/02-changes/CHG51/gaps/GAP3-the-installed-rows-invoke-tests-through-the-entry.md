---
id: GAP3
guid: 19b48d49-b37e-4f85-8812-23b86c258605
---

# GAP3 - the installed consumers invoke TESTS through the declared entry

**Current (main):** the installed `.github/workflows/kaal-guides.yml` runs the TESTS source path, and nothing shows that TESTS can be invoked through the entry its `bin` declares.

**Target:** no installed workflow under `.github/workflows` reaches into a package source path, and the entry that `tests-bin.sh` resolves for the CURRENT TESTS actually runs (`help` exits 0). It is the operational prerequisite TESTS BLK2 asks for, and it does not depend on CHG13.

A declaration only: no status and no Test Case pointer.
