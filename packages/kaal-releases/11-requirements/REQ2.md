---
id: REQ2
guid: 8d754c9f-f459-481b-bf0a-c15ea8f53c5d
---

A package keeps its releases in `02-releases/<major>/<minor>/<patch>/`, one folder per SemVer part: a stable release's `release.md` sits directly in the patch folder, a prerelease's in a subfolder named by its prerelease (`rc.0/`). Build metadata (`+sha`) is never a folder. A release is `release.md` in markdown with YAML frontmatter and is an object: `id` is `REL<n>` (n a counting number, unique within the package), `kind` is `release`, `guid` identifies it for machines, and `version` is its SemVer. The path is the conventional location only; identity never comes from it, so the location may change without changing the release. The Cases of a release sit next to it. The package declares `test:releases` in `package.json`, which runs every Case under its `02-releases`.

The convention states where a release lives and how it is run. It reads no Change, ships, tags or publishes nothing, and judges no readiness.

**Verified by:** TC5.
