---
id: GAP1
guid: 8043d5b4-89bd-42d9-a796-7be6ca639af4
---

# GAP1 - stage publishing calls Ship without the repository, the repository of record or the observation

**Current (main):** the Ship call carries `--protection` but no `--repository`, `--remote` or `--tag-protection`, and the stage job holds one commit. Ship's gate answers UNKNOWN, so no delivery passes.

**Target:** the Ship call passes `--repository`, `--remote` (the same record string as the tag block) and `--tag-protection` (the observation of GAP2), and the stage job's checkout has the full history.

A declaration only: no status and no Test Case pointer.
