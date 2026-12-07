# C212 baseline

The baseline is the C210 collector on `main` once it is promoted (the Cases use `classifyPlatformFailure`, and the failure of a GraphQL answer is added to it here), with hosting/C114 (declarations, grants, manifests), hosting/C117 and hosting/C174.

- `ABILITY_PERMISSION` holds six abilities. `raise-pull-requests` and `approve-pull-requests` are both `pull_requests: write`, and a declaration may not hold both. Nothing else says what an App may hold: each declaration states it, and Hosting does not compare it with a role.
- `raisePullRequest` (hosting/C113, gated by C114) enables auto-merge itself, with a GraphQL mutation under the raise grant, and reports only "enabling auto-merge failed" with the first error text. It names no commit in the mutation, reads nothing back and verifies nothing.
- GitHub answers a failed GraphQL mutation with status 200 and an `errors` array whose entries carry a `type` (`FORBIDDEN`, `NOT_FOUND`, `RATE_LIMITED`, others). `classifyPlatformFailure` reads a status and a message, so a GraphQL refusal looks like a success to it.
- The Dispatcher workflows still use their old names (`vars.KAAL_DISPATCHER_APP_ID`, `secrets.KAAL_DISPATCHER_KEY`) and Release's C196 moves them; none of this touches a workflow, a variable, a secret or an App.
