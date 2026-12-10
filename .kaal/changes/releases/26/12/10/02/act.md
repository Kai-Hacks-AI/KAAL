# ACT - kaal-releases CHG7: ready to pack

This retrospective covers [CHG7](../../../../../../../packages/kaal-releases/02-changes/CHG7/plan.md): the PLAN [#4655](https://github.com/Kai-Hacks-AI/KAAL/pull/4655) and the DO [#4663](https://github.com/Kai-Hacks-AI/KAAL/pull/4663), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

Engineering's first live run of `KAAL releases` found what a developer's checkout hides, and sent it as a block with an exact reproduction. The fix was a README and one line in `files`, and a scratch copy showed it worked before the PLAN was written, so the PLAN could be small and carry no implementation.

## Learned

- CHG4 (scopes), CHG6 (build) and CHG7 (pack) are three links of one chain: `verify`, build, Pick. Each only showed up when the next row ran for real. The next link was not visible until the previous one was green.
- A Case of this package must not run Pick (that reaches into PACKAGES), so TC14 states what the package itself holds and the live Pick stays Engineering's evidence.
- The first CI run of the DO was red for a reason outside the package: the workflow's Pick step did not install `packages/kaal-releases`, so its bundled SHARES dependency was missing. Reproduced by removing `node_modules` and sent to Engineering, who own that row.

## Lacked

- One standard check that a package is ready to pack, run at the start of a package's life, so CHG4, CHG6 and CHG7 would have been one Change.
- The command still sits outside the Skill (`dist/kaal-releases.js`), which Pick reports; relocating it is a separate Change and was not planned here.
- The debt marker in the approved `plan.md` still names TC13, now GREEN; it dies with the Change.

## Longed For

A package standard that makes "scopes, builds from a clean checkout, ready to pack" one check every package gets.

## Closed

CHG7 is closed. No WIRE, ruleset, tag or publication was done or implied. Whether Engineering's Pick step installs the package's own dependencies is Engineering's.
