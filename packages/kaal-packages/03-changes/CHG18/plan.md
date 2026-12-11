# PLAN - CHG18, a declared build can carry a Skill that holds all the TypeScript

## Intent

The Owner decided that a Skill has its scripts, and SHARES (CHG4, BLK1) is moving its command and library into its Skill, with all its TypeScript under the declared Skill folder. BOOTS will need the same. Pick's declared build cannot carry such a package: the project compile must find inputs, and a project that leaves the Skill out has none (`error TS18003: No inputs were found`), so no receipt is produced. Reproduced on main with a fixture whose only TypeScript is in `13-source/skills/demo/`.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-skill-only-typescript.md) | A declared build fails when the project compile has nothing to compile, although the declared Skill holds the TypeScript. | Pick yields a receipt and a built package whose `skills/<name>/` holds the compiled JavaScript, and the installed package runs through its `bin` in the Skill. |

The change Case [TC37](gaps/GAP1-skill-only-typescript.case.test.mjs) tests the delta through `pick`, `pack`, install and run, and checks that the refusals stay. It is executable and RED until the DO. REQ10 gets one narrow sentence; no other requirement and no existing Case change.

## Scope

PLAN only. The DO decides how a project with no inputs is judged (the build must still fail when nothing at all is emitted) and keeps every other refusal: a link among the inputs, a Skill folder that already exists in the package, a missing `SKILL.md`, TypeScript sources in the release. It also keeps the compiler pin and the runtime-JavaScript qualification. No publication, WIRE, permission or ruleset change.
