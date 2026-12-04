---
name: kaal-packages
description: Qualify, pack, and prepare delivery of KAAL packages. Use when asked to pick a package candidate, build a tarball from selected files, or decide whether and how to ship it.
---

# KAAL PACKAGES

Read the [package standard](references/package-standard.md). Select the source package directory. For a declared TypeScript build, check that the source package has the exact compiler installed. From the consumer with KAAL PACKAGES installed, run:

```sh
npm exec --offline -- kaal-packages pick <package-dir>
```

Report the candidate identity and any gaps. If Pick succeeds, retain its `pick.json` receipt and the sibling `dist/` produced by Pick.

When asked to pack a successful selection, run `npm exec --offline -- kaal-packages pack <pick.json> --tool-tarball <installed-packages.tgz>` with `tar` on PATH. Supply the exact tarball used to install the running PACKAGES tool. Report the resulting tarball path and integrity together with the recorded tool version and tool tarball integrity.

## Ship

Use the [Ship checklist](references/shipping.md) to establish which verified artifact is being delivered, who authorized it, its destination, the required protections, and the delivery mechanism. Read the supporting references that match the consumer's choices. Proceed only when the artifact is verified, delivery is authorized, the destination and delivery mechanism are confirmed, and the consumer’s required protections are confirmed. Otherwise, stop and report what is missing or what failed.
