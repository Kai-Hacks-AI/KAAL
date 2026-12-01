# C244 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- The smallest change that made filed truth match the App: one entry in the permission map, one in the approver's role, nothing in the mint or the manifest renderer, and no function that uses the ability. The adoption check already gave the ordering rule for free.
- Kai's two decisions (try the widening, keep it) arrived as his own words and were written into the PLAN and the ACT as such; the CPO's first review made the PLAN say what the authority is, not only what Hosting does with it.

## Learned

- Widening an App before its declaration agrees makes the mint refuse it. I found that in the code, not in the request, and said it before Kai widened. Read the adoption check before any permission change.
- The publisher refuses an element that is both covered by a delivered Case's name and allocated in the testing table, and one that is neither. F129 is covered by T1968 and T1969; A57, which no Case names, is allocated. The first push of the DO failed Acceptance and Hosting on it, and my local run had skipped the manifest step.
- A Change's own draft is renamed in its ACT (T1953), so the DO keeps `.red.mjs` and the ACT renames it.
- A push to a PR dismisses the CPO's approval: an amendment after an approval needs a second review, and the CPO gave it.

## Lacked

- A local run of `manifest.mjs` in my routine before pushing a DO that touches a requirement or architecture element.
- The first real SYNC under a matching declaration, which is the only proof that the Approver's approval merges a PR unaided.

## Longed For

- Review's C245 declaration change and a promotion of this collector, so the Approver can mint again.
- The CPO's rule, in the Change template, that a permission change names the order of App, declaration and ability.
