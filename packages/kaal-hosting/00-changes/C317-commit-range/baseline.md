# C317 baseline

Read from `main` on 2 December; nothing was changed.

- `revision.ts` holds `revision(root, ref)` (resolves a ref to a commit, with `REVISION_NOT_FOUND` and `REVISION_UNREADABLE` kept apart) and `readRevision(root, ref, { under })` (the files of a revision, three Git starts however many files). Git is started through `startPlan` with a ref passed after `--end-of-options`; nothing is checked out, fetched or written.
- No function lists the commits between two revisions, their parents or the paths a commit changed.
- Hosting also has GitHub-side reads behind a grant (`listBranches`, `compareRevisions`, `listPullRequests`, `readRef`); `compareRevisions` gives ahead and behind counts and the changed files of the whole range together, not per commit and not with parents.
