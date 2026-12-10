---
id: REQ2
guid: 8d754c9f-f459-481b-bf0a-c15ea8f53c5d
---

A package keeps its releases in `02-releases/<major>/<minor>/<patch>/`, one folder per SemVer part: a stable release's `release.md` sits directly in the patch folder, a prerelease's in a subfolder named by its prerelease (`rc.0/`). Build metadata (`+sha`) is never a folder. A release is `release.md` in markdown with YAML frontmatter: `id` is the SemVer and equals its folder path, `guid` identifies it for machines. The Cases of a release sit next to it. The package declares `test:releases` in `package.json`, which runs every Case under its `02-releases`.

The convention states where a release lives and how it is run. It reads no Change, ships, tags or publishes nothing, and judges no readiness.

**Verified by:** TC5.
