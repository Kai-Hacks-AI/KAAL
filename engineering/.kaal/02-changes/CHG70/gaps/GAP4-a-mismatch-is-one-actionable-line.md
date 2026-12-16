---
id: GAP4
guid: 77ff1f07-e28b-4d75-ba45-f4be5ef8893a
---

# GAP4 - a mismatch is one actionable line

**Current (main):** a red row names no cause and no action.

**Target:** Each mismatch is one line in the summary and one entry in `mismatches` of the result: `green-on-open-defect` with `planned: true` (a Gap of a Change targets D1: remove the record in the same delivery) or `planned: false` (nothing plans the closure: find out why it is green); `unlisted-red` with `on_base: true` (the Case is red on main too: record a defect or fix it) or `on_base: false` (a regression of this delivery). The base is the checkout of main the row already has.

A declaration only: no status and no Test Case pointer.
