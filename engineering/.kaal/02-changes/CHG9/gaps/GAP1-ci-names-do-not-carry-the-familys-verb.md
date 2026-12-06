---
id: GAP1
guid: 5f462384-34af-4022-9504-8a6601db65aa
---

# GAP1 - CI names do not carry the family's verb

**Current (main):** `kaal-tests.yml` names its job `KAAL tests - verify packages`: the family is repeated in the job name, and no Case reads workflow or job names.

**Target:** The workflow is named for its family (`KAAL tests`), and every job name starts with the family's verb (`verify packages`), is unique among the workflow sources, and is the only thing a ruleset source requires.

A declaration only: no status and no Case pointer.
