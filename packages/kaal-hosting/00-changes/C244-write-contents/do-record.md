# C244 DO record

The DO on the merged PLAN (#3464, with the amendment recording the Owner's retention decision): the ability `write-contents`.

- `scripts/github/app-declaration.ts`: `Ability` gains `write-contents`; `ABILITY_PERMISSION` maps it to `contents: write`; the approver's line of `APP_ROLES` lists it. The comment says what it is for. `app-token.ts` and `app-manifest.ts` are unchanged: they take `permissionsOf`. No adapter function takes a grant for it.
- hosting/F129 and hosting/A57 are filed; the F98 sentence no longer says that no ability may write contents (it says no ability may write workflows, administration or secrets); one row in the testing table for A57 only: a delivered Case names F129, and the publisher refuses an element that is both covered and allocated.
- hosting/T1968 (`app-manifest.test.mjs`) and hosting/T1969 (`app-token.test.mjs`) are the drafts of the PLAN, unchanged but for the fixtures they import. Both failed on `main` for the reason the FAR names (`write-contents is not an ability`) and pass on this implementation. hosting/T319 loses its row that refused `write-contents`, as the PLAN says; its rows for workflows, administration and secrets stay.
- Locally on Node 22 the installed-package Cases and the two Cases that need the gitignored `verify.json` fail as on `main`; the three-host run is CI's.

Not done: no declaration change (Review's C245), no App permission change (done by Kai by hand), no WIRE, no ruleset, no promotion.
