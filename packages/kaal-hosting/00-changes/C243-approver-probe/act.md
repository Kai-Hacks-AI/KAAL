# C243 ACT: result and retrospective (4L)

Written by the agent that carried the Change.

## Result

**Counts, with the widened App.** On #3457 the Approver's review (association `NONE`) is the only review and the PR reads `clean` with every check green after Kai widened the App to `Contents: read and write`. With the App at `Contents: read`, the same kind of review on #3440 did not clear the merge box. The suspected cause (GitHub counts a required review only from an account with write access) is therefore the likeliest explanation and is not contradicted by anything read.

What the probe does not show:

- It did not see the review `blocked` on its own after the widening and then `clean`: the last required check and the clean reading fell within 20 seconds of each other. The comparison is #3457 (widened) against #3440 (not widened), not one PR before and after.
- The second suspected cause, the rule's `require_extra_approval_for_unattributed_changes`, is not separated: a SYNC's merge commit has the same effect on it either way, and there is no ordinary-commit arm on a collector (no route to one exists). The result holds for a SYNC only.
- #3457 was not merged, and auto-merge was not enabled. That the Approver's approval lets a SYNC merge with no human is shown by the next real SYNC, once the Approver can mint again.

## Consequence (not decided here)

The widened App holds `Contents: write` while Hosting's mint refuses it (the installation must equal the declaration). Until hosting/C244 and Review's declaration change land, the Approver posts nothing on a new SYNC and Kai approves by hand. Kai decided on 30 November 2026 to keep it ("I'll keep it"): the Approver retains `Contents: write` permanently, solely so that its approvals are recognised, and no content-writing operation is authorized. A later withdrawal is the Owner's, in the order App (Kai), declaration (Review), ability (Hosting). The alternative that needs no write access, a write-access reviewer, is not tested.

## Liked

- Kai's go and Release's description of the Approver made the probe small: a throwaway SYNC, reads only, no permission changed by me.
- The first failure was readable: the judge named `no-reason` and then `not-sync-ancestry` and left a comment.

## Learned

- A SYNC needs `## Change` and `## Reason`, and it must be cut from fresh `main` at once: if `main` moves, the Approver abstains and comments once for that head.
- `blocked` is two readings in one word. A probe of a review must wait for every required check first, or it cannot name the cause.
- The Approver skips a head that already has its approval, so a re-run after a permission change posts nothing; GitHub re-judges the existing review by itself.
- The standard's own adoption check turns a widening done first into a loss of the Approver's token. Say so before the widening, not after.

## Lacked

- A reading of the same PR blocked-by-review alone and then clean, which a throwaway PR with no slow required check would have given.
- A route to an ordinary-commit arm on a collector.

## Longed For

- The next real SYNC under the declaration that matches the App, to show the unaided merge.
