---
id: GAP3
guid: f42a5b4a-dbec-424d-88a5-3c50df615b19
---

# GAP3 - the tag namespace is protected, read from the live ruleset, never assumed

**Current (main):** ruleset `50 - publishing` (id 28836930) protects `refs/tags/@kaihacksai/kaal-*@*` (update, deletion, non_fast_forward, no bypass actors), and `publishing-immutability.json` records the intent, but no publishing step reads it.

**Target:** before anything can stage, the workflow reads the repository's rulesets through the GitHub API (public read of this repository, no secret) and requires an ACTIVE ruleset of target `tag` whose include patterns cover the expected tag, whose exclude patterns do not, whose rules include `update`, `deletion` and `non_fast_forward`, and whose bypass actors are empty. A ruleset that is disabled or only evaluating, a missing rule, a bypass actor, a pattern that does not cover the tag, or a target of `branch` is a FAIL naming what is missing. An unreachable API or an unreadable answer is UNKNOWN. UNKNOWN and FAIL block staging.

A declaration only: no status and no Test Case pointer.
