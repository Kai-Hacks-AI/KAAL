---
id: GAP2
guid: 90bd19f3-f078-4a7b-809b-f5a7f087fdf2
kind: gap
targets: [30a6c79f-d53c-465b-9187-8e06ef80c469]
---

# GAP2 - A WIRE cannot be verified

**Current (main):** nothing compares a delivery with main; whether a WIRE only copies content of main into its space, or removes content from it, and changes nothing else, is a reviewer's reading.

**Target:** `kaal-changes verify standard wire --base <dir> --head <dir>` passes only when every change lies in a governed space and is a byte copy of a file on main or a removal.
