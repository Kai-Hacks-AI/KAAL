---
name: kaal-packages
description: Qualify a KAAL source package before packing. Use when asked to pick a package candidate or check package metadata and intended shipping contents.
---

# KAAL PACKAGES

Read the [package standard](references/package-standard.md). Select the source package directory. From the consumer with KAAL PACKAGES installed, run:

```sh
npm exec --offline -- kaal-packages pick <package-dir>
```

Report the candidate identity and any gaps. If Pick succeeds, retain its `pick.json` handoff and sibling `content/` directory for Pack.
