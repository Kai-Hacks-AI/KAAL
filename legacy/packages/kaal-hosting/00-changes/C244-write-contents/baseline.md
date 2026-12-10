# C244 baseline

Read from `main`; nothing was changed.

- `app-declaration.ts`: `Ability` is a closed union of seven; its note says no ability writes contents ("the Apps never push"). `permissionsOf` takes the highest level per GitHub permission. `APP_ROLES.approver` holds `read-contents`, `read-pull-requests`, `read-checks` and `approve-pull-requests`.
- `app-token.ts` step 5: the installation's permissions must equal `permissionsOf(declaration.abilities)`, else `APP_INSTALLATION_MISMATCH`. An App widened by hand to `contents: write` under a declaration that lists `read-contents` therefore cannot mint a token.
- `app-manifest.test.mjs` T319 asserts that `write-contents` is refused as an ability. The Approver declaration is `packages/kaal-review/13-source/github-apps/approver.json` (owner Review).
- Probe #3457 (C243): `kaal-approver[bot]` APPROVED head 81811f25 at 20:14:32Z, association `NONE`, merge state `blocked`.
