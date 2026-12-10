---
id: GAP1
guid: 97b60392-17d6-46c1-be3f-df40a0fcf612
targets: [8d754c9f-f459-481b-bf0a-c15ea8f53c5d]
---

# GAP1 - kaal-releases has no release in the convention and no test:releases

**Current:** A package's releases have no common place and no common script; kaal-releases has neither a release of its own nor a `test:releases`.

**Target:** REQ2: a release lives in `02-releases/<major>/<minor>/<patch>/[<prerelease>/]` as `release.md` whose `id` is its SemVer and equals its folder path, its Case sits next to it, and the package declares `test:releases`.

A declaration only: no status and no Case pointer.
