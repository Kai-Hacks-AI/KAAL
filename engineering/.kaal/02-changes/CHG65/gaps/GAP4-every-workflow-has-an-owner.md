---
id: GAP4
guid: fdb631a9-9764-4ca8-aa7e-1828c6dd5056
---

# GAP4 - every workflow belongs to a capability or to Engineering

**Current (main):** the standard names no owner of a workflow. `kaal-publishing.yml`, `codeql.yml` and `dependency-review.yml` belong to no capability, and nothing says whether that is intended.

**Target:** the standard gains item 13: every workflow in `.github/workflows` is owned, either by a capability (its one `kaal-<capability>.yml`) or explicitly by Engineering (listed in the `workflows` key of `engineering/.kaal/config/engineering.conf`, for supporting workflows and prototypes). Engineering owning a prototype is legitimate, not an exemption: Engineering has the duty to prototype and to look for the capability that should own the workflow, and moves its ownership when one is established. A workflow that is demonstrably unowned is FAIL; ownership evidence that cannot be read is UNKNOWN. An Engineering-owned workflow is not counted against the one-workflow-per-capability rule.

A declaration only: no status and no Test Case pointer.
