---
id: GAP2
guid: b70b25ea-098a-4b9a-802e-ab3a1c83fc26
---

# GAP2 - the routes keep one capability per collector

**Current (main):** a collector may carry any packages; a direct pull request from a feature branch into main is not refused for `packages/` paths.

**Target:** with the package sources placed as the confs of the packages and of their `.kaal/changes/<cap>` folders, the RELEASES route command refuses a direct pull request into main, a collector that carries two capabilities, and a collector of another capability; accepts a collector of its capability into main and a pull request into a collector named exactly `kaal/<capability>/<name>` (one capability, three segments; no other name); accepts `eval/<capability>` into main with the paths of that package only and refuses `eval/a/b`, another capability's `eval/`, and two capabilities on one `eval/` branch; accepts the ACT folder of the capability with it; and accepts a SYNC of main into a collector whatever main changed.

A declaration only: no status and no Test Case pointer.
