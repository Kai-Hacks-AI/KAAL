# C258 baseline

Read from `main`; nothing was changed.

- `app-declaration.ts`: `Ability` is a closed union; no ability creates a tag. `APP_ROLES` names three Apps (approver, inspector, dispatcher); `checkAppRole` names a role that is none of them as "not one of the three Apps". The one ability that writes contents, `write-contents` (hosting/C244, on a collector, not on `main`), is the approver's alone, for recognition, with no operation.
- GitHub has no tag-only permission. Creating a tag (`POST /repos/{repo}/git/refs`) needs `contents: write`; the same token can update (`PATCH`) and delete (`DELETE`) a ref, and an App that is a bypass actor of a ruleset bypasses the whole ruleset, including its update, deletion and non-fast-forward rules.
- The adoption check (`app-token.ts` step 5) already requires the installation to equal `permissionsOf(declaration.abilities)`.
- The adapter functions (`postReview`, `enableAutoMerge`, `postCheckRun`) each take a grant that holds one named ability, send one request of a fixed form, and verify what GitHub made.
