---
id: GAP1
guid: 7c913e29-e4f5-4cd9-a868-c3784f8fada1
kind: gap
targets: [bba6792f-d018-4a16-ad40-8cea2df58237]
---

# GAP1 - A SYNC cannot be verified

**Current (main):** nothing says what a SYNC may change; whether a merge of main into a collector brings only what main holds is a reviewer's reading, and the route check can only refuse it.

**Target:** `kaal-changes verify standard sync --base <dir> --head <dir> --main <dir> [--ancestor <dir>]`.passes only when every path the SYNC changes ends up exactly as on main.
