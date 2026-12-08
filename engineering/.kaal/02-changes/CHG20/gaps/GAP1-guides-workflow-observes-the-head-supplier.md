---
id: GAP1
guid: 067c8e9f-4665-4a32-b19b-d8b5a6698db3
---

# GAP1 - the guides workflow never observes the head's SHARES

**Current (main):** the workflow observes SHARES only through an artifact Picked and Packed from the base commit, so a pull request that changes SHARES is not judged on its own artifact.

**Target:** when the pull request changes `packages/kaal-shares`, the workflow also Picks and Packs the head's SHARES, observes it and, when kaal-guides is touched too, runs kaal-guides against it, keeping each report separately with the source SHA and artifact digest; the base observation is unchanged.

A declaration only: no status and no Case pointer.
