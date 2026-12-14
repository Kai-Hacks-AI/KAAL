---
id: GAP2
guid: 1825ad7d-0c3a-4912-abdd-bb56e3d4bc19
---

# GAP2 - the route judges a change to either folder as it judges one to `.github/`

**Current (main):** a change to `.agents/` or `.claude/` from any branch is not governed.

**Target:** with each source placed as its folder's conf, the RELEASES route command refuses a change under the folder from `feature/x` into `main`, accepts it from `wire/x` into `main`, and accepts main into `kaal/engineering/x`.

A declaration only: no status and no Test Case pointer.
