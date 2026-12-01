# C285 baseline

Read from `main` on 1 December; nothing was changed.

- Release `engineering/release-management/05-src/promotion-raise/raise.mjs` (`raiseAll`): reads the open, closed and merged pull requests of a head to look for its own marker, reads the tip of the head, then `POST /repos/{repo}/pulls` with `draft: true`, and reads GitHub's 422 text ("pull request already exists") to answer `exists`. `dispatch.mjs` `makeApi` is a raw-token `fetch` that allows only GET and that one POST.
- Release `gather.mjs`: lists branches under `kaal/`, lists open pull requests into `main`, and reads one collector's facts: `compare` (`ahead_by`), the ref, the closed pull requests of its base (sorted by `merged_at`) and the open ones of its head. It is pure GitHub reading.
- Hosting already holds, behind a grant: `listBranches`, `compareRevisions`, `listPullRequests` (its fact has `merged` as a flag, no merge time), `readRef`, `listReviews`, `readPullRequestFacts`, `postReview`, `postCheckRun`, `enableAutoMerge` and `raisePullRequest` (which raises from the owners' declared types and refuses a caller's draft or merge choice).
- Hosting's `APP_ROLES` maps the three App names (approver, inspector, dispatcher) to abilities; `checkAppRole` names a role outside them. No act is named.
- Hosting depends on no KAAL package; Controls may depend on Foundation and Hosting, so Hosting takes the act names as text.
