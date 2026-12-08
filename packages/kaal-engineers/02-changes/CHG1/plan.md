# PLAN - kaal-engineers 0.0.1-rc.0: the Engineering workflow standard, shipped, checked and wired

## Why

Today's work on the KAAL workflows (Engineering CHG22 to CHG26) produced a workflow standard and found its weak spots by hand: a required row whose name comes from a matrix, a green run with no positive evidence, a live `.github` copy that drifted from its source, a verify row that did not wait for `prepare`. The standard lives in Engineering's own folder with two Cases (TC46, TC47); an agent working on a workflow does not meet it unless it happens to read that folder. Kai, 12-08: as a Skill it sits in front of the agent's nose, and as shipped code every package's workflow is judged by the same checks instead of copied shell snippets.

## What

The smallest useful package, three things and nothing else.

- **The standard** ([REQ1](11-requirements/REQ1.md)): row verbs identify, prepare, verify; fixed names for rows that may be required; every row states its decision or result in words and JSON from one value; positive evidence only; `prepare` as the fail-fast gate. Shipped as text (`kaal-engineers standard`) and as the Skill's reference. It packages the Engineering text of CHG26 and does not fork it.
- **`verify workflow FILE`** ([REQ2](11-requirements/REQ2.md)) and **`verify evidence FILE`** ([REQ3](11-requirements/REQ3.md)): PASS, FAIL, UNKNOWN or ERROR as SHARES results. TC46 and TC47 turned into reusable commands. Positive evidence never turns a missing run or zero tests into a PASS.
- **`wire SOURCE TARGET`** ([REQ4](11-requirements/REQ4.md)): installs a workflow source byte-identical and checks the live copy equals the source; `--check` only compares, so drift is detectable on every run. Opening the PR stays with the consumer.
- **`verify self`** ([REQ5](11-requirements/REQ5.md)), the SHARES contract ([REQ6](11-requirements/REQ6.md)), independence ([REQ7](11-requirements/REQ7.md)), determinism ([NFR1](11-requirements/NFR1.md)).

Out of scope: rulesets, Dependabot, hooks, cron, workflow generation from a package manifest, promotion and SYNC, any WIRE of a ruleset, any publication. Those stay Engineering's own configuration until these three pieces have proven themselves.

## Where

`packages/kaal-engineers`: `02-changes/CHG1` holds the intent, requirements, gaps, blocks and Cases; `13-source` is TypeScript built to `dist` by PACKAGES, with the Skill in `13-source/skills/kaal-engineers` (LASER: SKILL.md, references, scripts, evals). The DO adds `package.json` (`@kaihacksai/kaal-engineers`, `0.0.1-rc.0`, public, dist-tag `next`, the `kaal-engineers` bin), `AGENTS.md` and `14-operations/release-readiness.md`. Depends on SHARES and HOSTS only. CI checks it contributes are named `KAAL engineers - <specific name>`, and a workflow for it is Engineering's WIRE and needs Kai's go.

## Gaps, blocks and Cases

All Cases are RED today because the package does not exist; blocks are needs on other capabilities (BLK1 is already GREEN, BLK2 and BLK3 are RED until the supplier is on main) (the Change is BLOCKED until they are GREEN, no partial DO). Target Cases reach the package only through the built bin; change Cases verify gap and block guids and die with the Change. Case ids TC430 to TC449 are proposed for this package; confirm before the DO if another thread has taken them.

| Requirement | Gap | Target Case | Change Case |
|---|---|---|---|
| REQ1 | GAP1 | TC430 | TC438 |
| REQ2 | GAP2 | TC431 | TC439 |
| REQ3 | GAP3 | TC432 | TC440 |
| REQ4 | GAP4 | TC433 | TC441 |
| REQ5 | GAP5 | TC434 | TC442 |
| REQ6 | GAP6 | TC435 | TC443 |
| REQ7 | GAP7 | TC436 | TC444 |
| NFR1 | GAP8 | TC437 | TC445 |

| Block | Need | Supplier | Case |
|---|---|---|---|
| BLK1 | SHARES package on main | SHARES | TC446 |
| BLK2 | HOSTS package on main (file access) | HOSTS | TC447 |
| BLK3 | `standard.md` on main | Engineering CHG26 DO | TC448 |

## Questions for Kai (answers change the DO, not this PLAN)

1. **Who owns the standard text afterwards?** Recommended: the text moves into this package once CHG26's `standard.md` is on main, and Engineering's permanent Case then reads the package's copy, so there is one source. The alternative (Engineering stays the owner and the package copies at build time) keeps two copies in step.
2. **YAML reading.** `verify workflow` needs a YAML reader. Recommended: a third-party reader with a compatible licence as the package's one runtime dependency besides SHARES and HOSTS (the dependency rule allows third-party). Alternative: a minimal reader of the subset the standard needs, no dependency.
3. **`verify evidence`** (REQ3) goes slightly beyond the three things you agreed. Say so if it should wait.
4. **Mnemonic.** ENGINEERS = Engineer New Graph-Integrated Nodes Enhancing Edge Routing Semantics, from the owner-alignment review comment by `kaihacksai` on this PR (12-08). The emphasis is meaningful traces that help agents navigate the graph, not runtime orchestration. Applied as given; Kai, please confirm.

## Transition for consumers

None yet. HOSTS, SHARES, GUIDES and PACKAGES workflows keep their own text. Once the package is released, each consumer's workflow DO may call `kaal-engineers verify workflow` as a row; that is the consumer's own Change. No WIRE, ruleset or publication is authorized by this PLAN.
