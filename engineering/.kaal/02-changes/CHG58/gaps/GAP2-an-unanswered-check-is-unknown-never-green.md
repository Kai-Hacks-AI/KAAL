---
id: GAP2
guid: fca592db-9d21-476b-bdca-f5108e1ef5c4
---

# GAP2 - an unanswered check is UNKNOWN, never green

**Current (main):** no check exists, so no answer can be mistaken for green.

**Target:** a dependency whose latest version is not established is `hint: <package>: <dependency> UNKNOWN (<why>)` and the package is never reported up to date. Not established means: a nonzero exit, an empty result, a result that is not a plain version string (a structured error such as `{"error":...}`, an array, an object, a word such as `latest`) even with exit 0; and an installed version that cannot be read (no lockfile entry and no exact pin). Exit 0 in every case: a hint never fails.

A declaration only: no status and no Test Case pointer.
