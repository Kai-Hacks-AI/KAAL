# C243 change

## From

A review from the Approver does not clear the merge box on a SYNC. Two causes fit and the reads do not tell them apart: the App has no write access (GitHub counts required reviews only from accounts with write access), or the rule's `require_extra_approval_for_unattributed_changes` asks for a second approval on a SYNC's merge commit. On `main` a third cause holds for certain: a code-owner review is required and the App is not the code owner.

## To

One observation, made on a throwaway SYNC on a throwaway collector, with no permission changed. (hosting/C243)

1. **Setup (the DO).** A throwaway collector `kaal/hosting/approver-probe` cut from `main` six commits back. A SYNC PR into it, titled `SYNC: kaal/hosting/approver-probe with main`, its head a true merge commit of the collector tip and current `main` and nothing else, the same shape as #3440, with the same checks and no auto-merge. Release's `sync verify` and `sync act` run on it by themselves and the Approver reviews it with no one asking (`KAAL_SYNC_APPROVE` is `on`); the judge abstains if `main` or the collector moves after the PR opens, so neither is touched once it is open. Nobody reviews it by hand and nobody comments: only the Approver acts on it, through Release's own Approver route.
2. **Reading (Hosting).** With the existing read-only commands (`kaal-hosting-pulls` and the REST reads of the PR's reviews, `mergeable_state`, checks and auto-merge), before the Approver acts and at intervals after it: the reviews (login, state, commit, association), the merge state, the checks, the open threads and whether the PR merged (it should not).
3. **Reading rules, fixed before the run.** `counts`: the merge state is `clean`, with the Approver's APPROVED on the head, every required check green and no other approving review. `does not count`: the Approver's APPROVED is on the head, every check is green, no thread is open and no other approval exists, and the merge state stays `blocked` for ten minutes. Anything else (a check pending or failed, a missing approval, another approval present, a merge state still `unknown`) is `unknown`, never read as either.
4. **A matched second probe, to tell the two causes apart (CPO review of this PLAN).** The SYNC arm reproduces #3440 but cannot tell insufficient App access from `require_extra_approval_for_unattributed_changes`, because a SYNC's merge commit is the unattributed change. The second arm is an ordinary PR into the same throwaway collector under the same ruleset: one non-merge commit by an attributed author (the same `claude` account that wrote #3440's other commit), no auto-merge, and a controlled Approver approval on the head through a route Release names as authorized. Same readings, same rules, same ten minutes. The result is then read as a pair: the Approver's approval counts on the ordinary commit but not on the SYNC means the extra-approval rule; it counts on neither means access (or the identity); it counts on both means something else changed since #3440. **Release has answered that no authorized route exists:** the App key is read only by `sync-act.yml` and `cli.mjs approve-judged`, which run only after `sync verify` on a `SYNC:` title, and the judge abstains unless the head has two parents. A route for an ordinary PR would be a new capability that needs its own PLAN and Kai's go, and would break the rule that the Approver approves only a clean SYNC. So **this arm is not performed**: the ACT reports that limitation and the SYNC reading alone, and infers no cause. One further arm uses the existing route and is offered, not done: a SYNC whose head is a true merge commit authored by a human, in the same collector. If the Approver's review is still not counted there, the cause is not the authorship. It needs a human to author the merge commit, so it is Kai's or the CPO's to do, and only if they choose it. It is on record that Kai's own review counts on Claude-authored SYNC merge commits already merged (#3428 and others), so authorship alone does not block a human approval. Hosting holds no App key and does not mint one; no permission, ruleset or workflow changes.
5. **Reported, not decided.** The answer (`counts`, `does not count` or `unknown`, with the readings of each arm performed) goes to Kai in the ACT. If it does not count, the probe says which of the two causes remain: a PR into `main` is explained by CODEOWNERS alone. Widening the App to `Contents: write`, a write-access user reviewer, or any ruleset change is Kai's and is not done here.
6. **Clean up.** The throwaway SYNC is closed unmerged if it did not merge, and the collector is left for Kai to delete.

## Because

Kai must choose between widening the App (an Owner go) and a write-access reviewer, and the reads cannot tell which cause holds. A probe on a throwaway PR answers it without touching a permission.

## FAR (because of Features we have to Accept Regression)

1. Regression: none. No code, Case, ruleset, permission or flag changes.
2. Accept list: none.
3. Feature Cases: none. The Change is a measurement, not code: its red observation is the one in the From (a SYNC that the Approver approved and GitHub still blocked, #3440). T1964, offered by Core, is handed back unused. If the CPO wants a recorded Case, the observation is kept as a record in the Change folder.

## Not in this Change

A permission, ruleset, CODEOWNERS or flag change, a WIRE, a new App, key or installation, the Approver's workflow, and any call Hosting makes with a token it holds (it holds none). Widening or the user reviewer.

## Questions

1. **How the Approver reviews a given PR** is answered by Release: it acts by itself on every SYNC whose title starts with `SYNC:` and whose base starts with `kaal/`, so nothing is run for it; Release only needs to be told when the PR is up. For the ordinary-commit arm Release is asked whether any authorized route has the Approver review a non-SYNC PR. Hosting does not use the App key.
2. **A Change with no Case.** This PLAN adds none, because it adds no code. If Controls' "no change without red" wants a Case for a measurement, say so and the observation of #3440 becomes one.

## DO

Not authorized by this PLAN until it is approved. Then: cut the throwaway collector and the SYNC (as in the To), ask Release to run the Approver, and take the readings. The readings are recorded in `do-record.md`.

## ACT

The result and the retrospective, in the ACT template's chapters, after the DO.
