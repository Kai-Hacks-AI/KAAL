---
name: kaal-packages
description: Qualify, pack, and prepare delivery of KAAL packages. Use when asked to pick a package candidate, build a tarball from selected files, or decide whether and how to ship it.
---

# KAAL PACKAGES

Read the [package standard](references/package-standard.md). Select the source package directory. From the consumer with KAAL PACKAGES installed, run:

```sh
npm exec --offline -- kaal-packages pick <package-dir>
```

Report the candidate identity and any gaps. If Pick succeeds, retain its `pick.json` handoff and sibling `content/` directory for Pack.

When asked to pack a successful selection, run `npm exec --offline -- kaal-packages pack <pick.json>` with `tar` on PATH. Report the resulting tarball path and integrity.

## Ship

Use the [Ship checklist](references/shipping.md) to establish which verified artifact is being delivered, who authorized it, its destination, the required protections, and the delivery mechanism. Read the supporting references that match the consumer's choices. Proceed only when the artifact is verified, delivery is authorized, the destination and delivery mechanism are confirmed, and the consumer’s required protections are confirmed. Otherwise, stop and report what is missing or what failed.
