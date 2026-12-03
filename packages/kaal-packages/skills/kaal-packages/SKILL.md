---
name: kaal-packages
description: Qualify a KAAL source package before packing. Use when asked to pick a package candidate or check package metadata and intended shipping contents.
---

# KAAL PACKAGES

Read the [package standard](references/package-standard.md). Select the package directory at the intended revision. From the consumer with KAAL PACKAGES installed, run:

```sh
npm exec --offline -- kaal-packages pick <package-dir>
```

For an independently verified source export, add `--revision <commit>`. Report the candidate identity, revision and any gaps. Use a candidate with no gaps for Pack.
