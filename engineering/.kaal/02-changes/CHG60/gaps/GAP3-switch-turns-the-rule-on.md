---
id: GAP3
guid: 949d4b6b-bf05-4030-ac25-e7b1cb67b8b1
---

# GAP3 - the switch turns the rule on

**Current (main):** the rule is always on, so no Case can show that a switch turns it on.

**Target:** with `collector-names = exact` in `.github/.kaal/config/collector-names.conf` of the main checkout, `route-line.sh` refuses the six bad names as CHG56 states (promotion source, pull request target, SYNC target) with the same line: `route: FAIL (<branch>: a collector is named exactly kaal/<capability>/<name>) → skill kaal-releases`, exit 1. The switch is read from the main checkout (the trusted tree), never from the pull request head.

A declaration only: no status and no Test Case pointer.
