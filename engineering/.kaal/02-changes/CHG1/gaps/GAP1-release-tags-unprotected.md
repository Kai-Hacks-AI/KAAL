---
id: GAP1
guid: 2a03f25d-ff0b-4acd-a70e-011fe7db0e34
---

# GAP1 - release tag creation is not restricted

**Current (main):** `engineering/.kaal/config/publishing.json` names the release tag pattern `refs/tags/@kaihacksai/kaal-*@*`, but no active ruleset covers it. The live tag rulesets match only `refs/tags/trial-*@*`. A release tag can be created by any writer.

**Target:** Creation of a release tag is restricted to the one authorized Publisher. Engineering's publishing ruleset source states this for the pattern in the policy.

A declaration only: no status and no Case pointer.
