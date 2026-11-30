# C241 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- Nothing in Hosting's fifteen parked `.red.mjs` files was red: the classification was a rename, not a repair. Hosting's red-ratchet baseline is 0, and T1953 keeps it so: a `.red.mjs` is allowed only in a Change folder with no `act.md`, looked up at the Change's root, so a file nested under a finished Change is found too.
- Running the seven defect Cases made their records true: D5 to D14 changed only file links and Case-version blob ids, and no `status` was edited by hand.
- The CPO's asks (nested detection, three-platform evidence) were each one comment and one push.

## Learned

- A Case that reads the source tree is an outer Case (`04-test/engineering-check/publisher/`); package-check Cases run on the installed package. T1953 went to the former.
- A Case of the old defect folder resolved `../dist` and `<package>/skills`, paths of the source layout. Moved into package-check, it reaches the package by its name and reads its shipped tree (`dist/skills`, `dist/docs/{intent,requirements,architecture}`, README). The D7 record quotes the legacy name on purpose, so it is not read as guidance. That is a choice of input, stated in the DO record, and the assertion is unchanged.
- Three-platform runs show host skips that are not the Change's (Windows T226, T135, T136; one T208 elsewhere). Say which skips are existing before the CPO asks.
- A Change's own draft is renamed in its ACT; T1953 would otherwise fail the ACT, which is the point of it.

## Lacked

- An id of the Case before the DO: the T1953 home was settled in the DO and stated there, not in the PLAN. A PLAN that names where a Case lives avoids the question.
- A local run on Node 24; the installed-package Cases fail locally on Node 22 and CI is the real run.

## Longed For

- Controls' shared red-list format and Hosting's adoption of the ratchet at baseline 0 (nothing to list), when Controls' C239 is on `main`.
- Removing the generated `dist/docs/defects` copy of the defect records from the build if nothing reads it.
