---
id: GAP2
guid: c0afc3dd-ab01-4349-ac20-4a08444c0957
---

# GAP2 - nobody can show, by a tool, which ruleset supplies which effective rule on a branch

**Current (main):** the protection of a branch is the union of every ruleset that applies to it; it is read by hand from the rulesets, and an overlap (a rule supplied twice) is invisible.

**Target:** a read-only tool `ruleset-compare.sh` compares the effective rules of a branch before and after (the answer of `GET /rules/branches/<branch>`, with the supplying `ruleset_id`), for main and for a collector branch, overlaps included: PASS when no rule is weaker or missing, FAIL naming the rule, UNKNOWN when a branch or its answer cannot be read, and it never turns UNKNOWN into PASS. Comparing only one of main and collectors is UNKNOWN.

A declaration only: no status and no Test Case pointer.
