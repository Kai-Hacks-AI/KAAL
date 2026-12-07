---
id: GAP4
guid: da2ed4fe-a287-4246-80bd-13c3c2c213e1
targets: [ce9dcbfb-3569-4bcb-8742-d3c3fd5d07fc]
---

# GAP4 - Pick ships the Test Cases a package selects for its self-check

**Current:** A package cannot ship Test Cases. Development tests are not distributed, and nothing lets a package select the delivered-product Cases that demonstrate its intent.

**Target:** The manifest declares `kaal.selfCheck` as `{cases, location}`: the source paths of the selected Cases and the shipped location (inside the Skill when the package has a single Skill, at package level otherwise). Pick copies exactly the selected Cases to the location together with the files each one reads beside it (a local fixture, a data file), adds the location to what ships, and ships no other test. Each shipped Case keeps its `verifies` metadata. A selected path that does not exist is a Pick finding.

A declaration only: no status and no Case pointer.
