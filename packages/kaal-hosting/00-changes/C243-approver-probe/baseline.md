# C243 baseline

Read only, from `main` at 252afe3b and the PRs named; nothing was changed.

- SYNC #3440 (base `kaal/controls/no-kaal-dependency`): `kaal-approver[bot]` APPROVED the head 335d321f at 19:14:41Z, author association `NONE`. `kaihacksai` (`MEMBER`) APPROVED the same head at 19:33:06Z; `ChBrain` merged it.
- The ruleset on the collector branches (id 24952357) has a pull-request rule with `required_approving_review_count: 1`, `require_code_owner_review: false`, `require_extra_approval_for_unattributed_changes: true`, `required_review_thread_resolution: true`, `dismiss_stale_reviews_on_push: true`. The rule on `main` is the same but with `require_code_owner_review: true`, and `.github/CODEOWNERS` is `* @kaihacksai`: on `main` only the code owner's review can count, whatever the Approver's access.
- The repository allows auto-merge, and squash, merge commit and rebase.
- The Approver's own access is not readable from here: the collaborator-permission and installation endpoints are not reachable, and Hosting holds no App credential.
- The prerequisites of the third-party auto-approve action Kai shared (a token with `pull_requests: write`; a token owner with code-owner or admin rights; branch protection with CODEOWNERS; auto-merge enabled) were compared: only the second is open for the Approver.
