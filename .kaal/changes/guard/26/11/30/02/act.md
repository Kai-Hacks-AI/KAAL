# guard/C228 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C228 in its collector. What `main` teaches after the promotion is not claimed here.

## Liked

Kai's direction was short and complete: Guard is a Skill, deterministic tooling in `scripts/`, judgement in `SKILL.md`, wired into CI and hooks so every surface gets one answer, loud on CI. The CPO's reviews each named a real gap: stacking (a nested declaration must not bypass a parent), the whole answer compared across surfaces, an empty route intersection held, a missing route list failing closed, and a malformed record answered as cannot judge. Controls answered the call shapes of `judgeAllowedRed` and the merge-route judge in minutes, and Core's ids came back in a minute.

## Learned

- Strictest-wins is a small rule: cannot judge anywhere, then held anywhere, then allowed with the intersection of the declared routes. Writing it down first made the Cases short.
- A Case that writes code into a temporary file with interpolated values is a CodeQL finding (improper code sanitization). Fixed judge modules as fixtures, with the answer in a data file, keep it clean.
- A Skill is an installed directory asset. Adding two scripts changed what `init` writes into consumer repositories, so the catalogue in `contract.json`, the lifecycle Cases and guard/T45 all follow. guard/F19 already allowed a script when a deterministic step justifies one; guard/T45 asserted none. That was a Case change inside a DO, so it needed its own narrow amendment (#3330) first.
- The architecture Case (guard/T31) reads a regex literal `from "` in a test as an import. Writing `\bfrom\s+"` avoids the false match.
- The CPO's two late findings (no routes, malformed record) were within planned Cases; the Case-discipline rule still wanted them recorded, and Amendment 2 in the Change README does that.

## Lacked

A place to ask "what does a declaration need to be usable" before writing one: the schema of `guard.json` lives in the PLAN and the scripts, not in a validator. A judge adapter for Controls' pure library functions, which Guard calls by module path and file, so each judge needs a thin wrapper.

## Longed For

`guard.json` declarations in the capability, Change and delivery folders themselves, with T32, T34, T35 and the identity pin migrated onto them; the CI wiring of `ask` as Release's WIRE with its own go; the merge-route judge from Controls (C229) on main; and the package version and layout decisions before npmjs.

## Closed

guard/T1914 to guard/T1917 are GREEN in the collector, with the two strengthened assertions. The package version is not bumped. No WIRE, ruleset, retirement or publication was done or implied, and no judge or CI wiring was written.
