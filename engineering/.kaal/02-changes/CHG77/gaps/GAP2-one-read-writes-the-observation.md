---
id: GAP2
guid: d480386c-b965-4175-b200-80c4f2213f38
---

# GAP2 - the protection of the release tag is judged but never recorded as an observation

**Current (main):** the `tag-protection` block reads the live rulesets and only passes or fails the step. No file states what was read.

**Target:** the same block writes one JSON observation, `{outcome, repository, rulesetId, target, enforcement, covers, rules, bypassActors}`, with `repository` the string passed as `--remote`, `covers` the tag's ref, and an outcome that is FAIL or UNKNOWN exactly where the block fails the step today. The file travels in the handoff artifact.

A declaration only: no status and no Test Case pointer.
