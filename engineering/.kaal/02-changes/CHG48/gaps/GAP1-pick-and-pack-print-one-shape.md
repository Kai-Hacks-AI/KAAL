---
id: GAP1
guid: 8524fcf3-31eb-48af-9ab0-9d6e601b5f94
---

# GAP1 - Pick and Pack print one shape

**Current (main):** `packages-tool.sh pick|pack` print what PACKAGES prints, and `tool-tarball` reads `.dist` from it; only the bare report works.

**Target:** they print the bare report whether PACKAGES emits the bare report or a conforming result holding it at `detail.report`; the exit status and anything unconforming are unchanged.

A declaration only: no status and no Test Case pointer.
