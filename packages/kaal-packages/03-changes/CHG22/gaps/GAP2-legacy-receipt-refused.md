---
id: GAP2
guid: b58d7dd2-8100-46f3-9eed-9de2c008bc2a
targets: [ecaa91bb-72e2-4fc9-a7b5-b99a1e845da2]
---

# GAP2 - Pack refuses a receipt in the prior format

**Current:** Pack accepts a Pick receipt that has no `layout` and a sibling `content/` directory, and packs it without a tool tarball.

**Target:** Pack refuses that receipt, exits non-zero and names the reason (it has no layout, the prior receipt format is no longer accepted). Every `dist` receipt packs as before.

A declaration only: no status and no Case pointer.
