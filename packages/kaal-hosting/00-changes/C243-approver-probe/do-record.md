# C243 DO record

No code. The readings of the probe, taken with the existing read-only REST calls. Times are UTC, 30 November 2026.

- Throwaway collector `kaal/hosting/approver-probe`, cut from `main`. First SYNC #3450 failed before it could be read: its body lacked a `## Reason` chapter (`verify Sync`: no-reason), and `main` moved after it opened, so the Approver abstained (`not-sync-ancestry`). It was closed unmerged. Second SYNC #3457 (head 81811f25, a merge commit of the collector tip and current `main`) opened 20:13:44 with a body that has `## Change` and `## Reason`.
- 20:14:32: `kaal-approver[bot]` posted APPROVED on 81811f25, author association `NONE`.
- 20:15 to 20:25: `mergeable_state` `blocked`; the required checks were still running (Hosting on three hosts, Guard). A `blocked` reading in this window cannot tell a pending check from an uncounted review.
- About 20:25: Kai widened the Approver App to `Contents: read and write` by hand and said so. The Approver's review on 81811f25 stayed in place; nothing was re-run (the Approver skips a head that already has its approval).
- 20:33:47: `blocked`, the only unfinished required check Hosting (macOS), which completed 20:33:50.
- 20:34:10: `mergeable_state` `clean`, `mergeable` true, every check green, no other review, no open thread, no auto-merge set. #3457 was not merged and auto-merge was not enabled (the PLAN's rule).
- Reference reading from the PLAN's baseline: on SYNC #3440, with the App at `Contents: read`, the Approver's APPROVED on a green head still left the merge box asking for a review, and Kai's hand approval merged it.
