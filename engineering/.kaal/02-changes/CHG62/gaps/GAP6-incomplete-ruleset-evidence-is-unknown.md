---
id: GAP6
guid: b17bb9ea-80b1-480b-8d89-b2b58451de7a
---

# GAP6 - incomplete ruleset evidence is UNKNOWN, protection is never inferred

**Current (main):** a ruleset answer that omits its bypass actors, its rules or its ref conditions could be read as an empty list.

**Target:** the tag-protection check requires bypass actors, rules and the included ref patterns to be present and of the right shape; when any is missing or malformed the verdict is UNKNOWN (never FAIL by guess and never PASS), including missing bypass evidence.

A declaration only: no status and no Test Case pointer.
