# DO CHG6 - kaal-releases builds in a clean checkout

Delivered as planned: `typescript` 5.9.3 and `@types/node` 24.19.4 are exact devDependencies (the versions kaal-hosts declares) with the lockfile updated, and REQ6 with its permanent Case TC12 states and proves the clean build, including the built Skill. No source change was needed: with the type declarations installed the one TS2534 error disappears too, so no command behaviour changed.

Evidence: the change Case TC11 (GAP1) is GREEN; locally `npm ci --ignore-scripts && npm run build` exits 0 in a clean copy; `test:source` passes 12 of 12 with TC12 included and `test:releases` passes. The INTERIM debt marker in the approved `plan.md` still names TC11 and dies with the Change at its ACT.

Needs, stated and not placed: none new. Engineering's WIRE #4598 is no longer blocked on the build step; whether to raise it is Engineering's and the Owner's. No WIRE or ruleset here.
