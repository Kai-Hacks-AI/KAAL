---
id: GAP4
guid: 76e071d5-d5a9-4885-a4c8-8e0bbf86965c
---

# GAP4 - The isolated hotfix verification has structure but no observable behavior

**Current (main):** The ruleset source and the workflow triggers can be read, but nothing shows that `KAAL tests - hotfix` verifies a hotfix on its own: the Defect's Cases, nothing else.

**Target:** A command judges the isolated verification from Observer reports: PASS only when every Case of the Defect's `known-red.json` is GREEN and succeeded; a RED or missing Case of the Defect is FAIL or UNKNOWN; an unrelated RED Case elsewhere does not matter.

A declaration only: no status and no Case pointer.
