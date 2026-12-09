---
id: GAP1
guid: 97b60392-17d6-46c1-be3f-df40a0fcf612
targets: [8d754c9f-f459-481b-bf0a-c15ea8f53c5d]
---

# GAP1 - a Change cannot point at a Release and the Release's Changes are not derived

**Current:** A Release is a `release.md` with no fixed place; which Changes deliver it is only in prose.

**Target:** REQ2: a Release lives in `02-releases/<major>/<minor>/<patch>/[<prerelease>/]` with `id` equal to its SemVer, a Change names it with `release: <release guid>` (or omits it while unscheduled), and `kaal-releases release` derives the pointing Changes and fails on a pointer that resolves to no Release, an `id` that differs from the folder path, or a duplicate guid.

A declaration only: no status and no Case pointer.
