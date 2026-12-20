---
id: GAP2
guid: 82d3dc3d-2690-460f-8aef-9840ffbc1592
---

# GAP2 - identify hosts impact states its decision

**Current (main):** `identify hosts change` filters `packages/kaal-hosts/` in the workflow and states `files` and `rows`, but from no conf and under the old name.

**Target:** the identify step of the source `kaal-hosts.yml`, run on a fixture delivery with a fixture main, writes `changed`, and a `decision` with `changed`, `files` and `rows` (the five names of item 9 among them) to the step output and one summary from the same value. A delivery no conf covers decides `changed=false`; a conf that cannot be read as `key = value` lines fails the step (UNKNOWN), and the decision is never read from the delivery.
