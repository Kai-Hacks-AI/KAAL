---
id: GAP2
guid: 8b22c9e9-262f-47e8-a440-e6d8273bdd9e
---

# GAP2 - the route locks the `.githooks/` folder

**Current (main):** nothing governs a path under `.githooks/`.

**Target:** with the source placed as the conf of `.githooks/`, the RELEASES route command (through `route-line.sh`, as the CI row runs it) refuses a change to the folder from `feature/x` into `main`, accepts it from `wire/x` into `main`, and accepts main into `kaal/engineering/x`.

A declaration only: no status and no Test Case pointer.
