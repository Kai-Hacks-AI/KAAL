# PLAN - CHG25, PACKAGES in TypeScript, built by itself

## Intent

Kai (12-08): TypeScript is mandatory, and PACKAGES moves over. This is step 3 of the PACKAGES sequence. It is a redo in TypeScript of the code that exists, not new behaviour: Pick, Pack, Ship, Confirm, `bind` and the Skill behave as they do on main, and Pick and Pack keep working for the HOSTS, SHARES and GUIDES rc.0 builds throughout. The CHG15 and CHG17 contents are not carried over here; they are redone in TypeScript in step 4.

Today PACKAGES is seven `.mjs` files in `skills/kaal-packages/scripts/` and about thirty `.mjs` Cases. After this Change the source is `13-source/skills/kaal-packages/` (TypeScript, with the Skill's `SKILL.md` and references), the Cases are `.ts`, and the package is built by its own declared build, the one CHG18 made possible for a Skill-only package (SHARES does the same).

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-typescript-source.md) | JavaScript in `skills/kaal-packages/scripts/`, no declared build. | TypeScript in `13-source/skills/kaal-packages/`, a declared build in `package.json` and `tsconfig.json`, `bin` and `exports` pointing at the built JavaScript. |
| [GAP2](gaps/GAP2-builds-itself.md) | There is no build to repeat. | Pick builds PACKAGES from the TypeScript source run directly by Node, the built package builds it again to the same content, and the artifact that Pack packs holds JavaScript and no TypeScript implementation source. |
| [GAP3](gaps/GAP3-cases-in-typescript.md) | Cases and their fixtures are `.mjs`. | They are `.ts`. No `.mjs` is left among the Cases. |
| [GAP4](gaps/GAP4-run-from-checkout.md) | The verbs run from the checkout as `.mjs`; the tool tarball is `npm pack` of the package root. | `14-operations/run-from-checkout.md` states how to run every verb from the TypeScript source with Node 24 and how to make the tool tarball Pack requires, with no seed tarball. |

Change Cases: [TC57](gaps/GAP1-typescript-source.case.test.mjs), [TC58](gaps/GAP2-builds-itself.case.test.mjs) (its third test packs the built package with Pack and reads the tarball: only JavaScript, JSON and Markdown implementation files, no `.ts` other than `.d.ts` declarations, no `13-source`, and the command is there) [TC59](gaps/GAP3-cases-in-typescript.case.test.mjs) and [TC66](gaps/GAP4-run-from-checkout.case.test.mjs) (GAP4, the document exists and names the procedure; TC58 exercises it). All are executable and RED until the DO. They are written in `.mjs` because they test the move itself, and they die with the Change. New requirement [REQ21](../../11-requirements/req21.md) states the target; its enduring Case is the build-itself Case, promoted from TC58 in the DO.

## How the move starts (no seed tarball)

Node 24 runs erasable TypeScript directly. The first build therefore needs no previous tarball: `node 13-source/skills/kaal-packages/scripts/kaal-packages.ts pick <dir>` is the tool, run from source. The built package then runs the same Pick on the same source, and the two results must agree (TC58). That is the fixpoint, and it is the only bootstrap there is.

## Needs

| Block | Need | Owner |
| --- | --- |
| [BLK1](blocks/BLK1-shares-declarations.md) | The SHARES package carries type declarations, so that code importing `@kaihacksai/kaal-shares` compiles under `strict`. | SHARES |

Until SHARES ships authoritative declarations, the DO holds one minimal local declaration file for the functions PACKAGES imports. That is a temporary stopgap, named here, not a design. The obligation to remove it stays open: when SHARES delivers its declarations, PACKAGES deletes the local file and proves strict compilation against the declarations as SHARES ships them. Publication of SHARES alone does not satisfy the block.

## Scope

PLAN only. The DO moves and types the code (no change of behaviour), writes `tsconfig.json` and the `kaalBuild` declaration, moves `SKILL.md` and the references into the Skill source, points `bin` and `exports` at the built files, and converts the Cases and fixtures. It does not touch the SHARES contract (step 4), Confirm and registry reading (step 6) or HOSTS (step 7), and it does not retire the Ship and Confirm Cases (CHG8, CHG10), which are promoted into requirement Cases in step 6. The collector is cut from main. CHG22, CHG23 and CHG24 are on their own collectors, so the DO runs on their converged result, in a SYNC amendment, before it starts.

The move also changes what an installed PACKAGES looks like, and two Cases read that shape. The installed tool is now the built single-Skill package (REQ17): SHARES and the compiler are carried inside `skills/kaal-packages/node_modules`, and its manifest no longer lists them or bundles them at the package root. [TC30](../C13/gaps/GAP1-bundled-library-manifest.case.test.mjs) (CHG13) and [TC6](../../11-requirements/e2e/T6-independent-install.test.mjs) (NFR1) are converted in the DO and follow that shape, which is a change of what they read and not of what they verify: TC30 reads the plain version and the presence of each KAAL library in the Skill's own `node_modules`, with `npm ls` still valid and no other KAAL package installed; TC6 takes the compiler version from the Skill's copy. The fixtures that install the tool make the tool tarball the way `14-operations/run-from-checkout.md` says (Pick from source, then `npm pack` of its output); the Cases that name Case files by path (TC51, TC53) follow the `.ts` names. A Pick of another package with `--compiler <dir>` still refuses a toolchain whose version differs from the one the tool carries.

GAP4 answers Engineering CHG29 BLK1 (#4530): its workflow script runs the verbs from the `.ts` when present, and needs this procedure documented. It adds one document and no behaviour.

Evidence for the DO, before and after: Pick and Pack digests for SHARES main, SHARES #4358, the HOSTS branch and GUIDES main identical (the tool changes language, not output); the whole suite; the installed command `help` and a Pick and a Pack of a small package unchanged; the fixpoint. No publication, WIRE, permission or ruleset change; PACKAGES stays private.
