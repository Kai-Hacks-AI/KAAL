---
id: GAP1
guid: 640060d1-7cc5-4e95-a463-728201a0567f
---

# GAP1 - a staging authorization can never be valid, because it must name the commit that contains it

**Current (main):** stage requires `authorization.revision` to equal the dispatched SHA, which is the commit that holds the file.

**Target:** the authorization names the source revision; main descends from it and the package is unchanged since.

A declaration only: no status and no Case pointer.
