---
id: GAP1
guid: e04ef31f-f15b-4771-8f09-19308d17d5b6
targets: []
---

# GAP1 - The installed `kaal-hosts` command cannot run

**Current:** `kaal-hosts` has no `#!/usr/bin/env node` line, so the bin that npm installs does not run on a Unix host.

**Target:** The first line of the source of the bin is `#!/usr/bin/env node` (SHARES' `cli.ts` does the same).

A declaration only: no status and no Case pointer. (It targets no requirement: it is a property of the package a release needs, stated by CHG9 BLK7.)
