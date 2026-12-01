# C263 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- The PLAN placed the rule once, on the consumer side (I8, F22 to F24, A103), and added no check anywhere: the DO was a move, two pure functions and one amended Requirement, with npmjs untouched.
- The CPO's three challenges (not every judgement is a ratchet; Foundation and Hosting stay narrow; explicitness on success as much as failure) went straight into F22, F24 and the strategy column of A103.

## Learned

- A Case that pins an API shape (T29 pins the export list of `records.mjs`) fails the moment a function is added. The PLAN named T26 but not T29. Search the package's Cases for the file a DO edits, not only for the Requirement it amends.
- Per the Case rule, a Case changed in a DO needs a narrow PLAN amendment first. With one branch, that was done in sequence: the DO commit set aside, the amendment merged (#3549), the DO re-applied as a fresh PR (#3553).
- Toggling auto-merge or draft state right after opening a PR cancels the Branching sub-checks, and the aggregate Branching check then reports failure although nothing is wrong. A cancelled run needs one re-run, and the repeated toggling should not happen.

## Lacked

- A pre-DO search of Cases that pin a file's exports or dependency list.
- A judge that exercises `readInterface` and `kaalSiblingDependencies` on the real capabilities: Controls' level-1 judge (C264) and Engineering's scanner come next.

## Longed For

- Each capability's first interface declaration by its owner, one at a time.
- Foundation's closed list of semantics and the Hosting abilities that move platform use out of other packages.
