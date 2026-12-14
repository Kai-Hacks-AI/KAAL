---
id: GAP2
guid: 7b8351a3-20d6-4d00-ae97-dc41a61f5ea3
---

# GAP2 - the live tree has one workflow and one conf per capability

**Current (main):** the standing Cases read the source copies under `engineering/13-source/github/workflows`. Capabilities without a wired `kaal-<capability>.yml`, without a `<capability>.conf`, or with two workflows are seen by nothing.

**Target:** the judge reads `.github/workflows` and `.github/.kaal/config` of the root and reports, per capability package, a missing workflow (FAIL), a missing conf (FAIL) and a second workflow that Engineering does not own (FAIL), each by name. A workflow the `workflows` list of `engineering.conf` names is Engineering's and is not a second workflow (GAP4). Source-only workflows do not count as present.

A declaration only: no status and no Test Case pointer.
