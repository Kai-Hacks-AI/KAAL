---
id: GAP2
guid: fca592db-9d21-476b-bdca-f5108e1ef5c4
---

# GAP2 - an unanswered check is UNKNOWN, never green

**Current (main):** no check exists, so no answer can be mistaken for green.

**Target:** when `npm outdated` cannot answer (a failed registry call: nonzero exit with no result, or an unreadable result) the line is `hint: <package>: UNKNOWN (<why>)`, never `up to date`; still exit 0, because a hint never fails.

A declaration only: no status and no Test Case pointer.
