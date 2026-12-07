---
id: GAP2
guid: f8b87d2a-653b-43ac-a882-da0825910227
---

# GAP2 - there is no check per package

**Current (main):** one job verifies all affected packages; a failure does not say which package.

**Target:** a `verify package <name>` matrix job per declared package, and `verify packages` as the only required aggregator that fails when any entry is not successful.

A declaration only: no status and no Case pointer.
