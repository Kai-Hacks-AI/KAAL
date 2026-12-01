# C285 DO record

Change: hosting/C285. Implement: `PullRequestFact.mergedAt` (hosting/F133) in `app-reads.ts`; `createDraftPullRequest` (hosting/F134) in the new `app-pulls.ts`, with the named failures `INVALID_PULL_REQUEST`, `PULL_REQUEST_FAILED`, `PULL_REQUEST_EXISTS` and `PULL_REQUEST_MISMATCH` in `app-error.ts`, exported from `index.ts`; F133, F134 and A59 in the requirements and architecture documents; A59 allocated in testing.md to T2080 (an outer Case that reads the source).

Cases delivered: T2076 to T2078 as `04-test/package-check/app-pulls.test.mjs`, T2080 as `04-test/engineering-check/plan/app-pulls.test.mjs` (added to `test:publisher`). Observed red on the base source (T2076 to T2078 failed, the amended T322 failed); green now. T322 amended as the PLAN says: its expected fact gains `mergedAt`.

Not in this DO: F135, A60 and T2079 (withdrawn in the PLAN), Release's and Controls' adoption.

Refactor: none.
