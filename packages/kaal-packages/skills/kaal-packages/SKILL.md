---
name: kaal-packages
description: Qualify and pack KAAL packages. Use when asked to pick a package candidate, check intended shipping contents, or build a tarball from selected files.
---

# KAAL PACKAGES

Read the [package standard](references/package-standard.md). Select the source package directory. From the consumer with KAAL PACKAGES installed, run:

```sh
npm exec --offline -- kaal-packages pick <package-dir>
```

Report the candidate identity and any gaps. If Pick succeeds, retain its `pick.json` handoff and sibling `content/` directory for Pack.

When asked to pack a successful selection, run `npm exec --offline -- kaal-packages pack <pick.json>` with `tar` on PATH. Report the resulting tarball path and integrity.

For publishing setup, read the [consumer config reference](references/publishing-config.md) and identify the consumer root explicitly.
