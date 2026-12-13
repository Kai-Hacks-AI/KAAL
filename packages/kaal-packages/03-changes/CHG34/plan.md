# PLAN - CHG34, PACKAGES declares its own consumer AGENTS.md

## Intent

PACKAGES owns the convention of CHG31 (REQ30) and has not applied it to itself. Pick on PACKAGES reports the advisory that its delivered `AGENTS.md` is the development file. Before the first release the package follows its own standard, as it asks every other capability to do. This Change is the correction of PACKAGES' own package; it changes no convention.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-own-consumer-agents.md) | The tarball carries the development `AGENTS.md`; Pick reports the advisory for PACKAGES. | [REQ33](../../11-requirements/req33.md): `kaalBuild.agents.source` names a consumer file, written for the agents that use the delivered package, and Pick reports no advisory. |

Change Case: [TC83](gaps/GAP1-own-consumer-agents.case.test.ts), RED today. It reads the manifest and the declared file only. The DO promotes an enduring Case that verifies REQ33; TC83 dies with the Change.

## What the DO does

- Writes the consumer file at `13-source/agents/AGENTS.md`, the location the CHG31 convention uses as its example: short guidance for an agent that installs `@kaihacksai/kaal-packages` (the five verbs, that the output is one `kaal-shares/result@1` result with exit 0 to 3, that the Skill holds the detail, that Ship and Confirm need the Owner's authorization and PACKAGES never creates it). Nothing from the development file about working on the repository.
- Adds `kaalBuild.agents: { "source": "13-source/agents/AGENTS.md" }` to `package.json`. `files` keeps listing `AGENTS.md`.
- Updates the `consumer AGENTS.md` row of the readiness record (CHG32) to "declared" if that record is on main; TC81 compares it with `package.json`.
- Shows Pick's report on PACKAGES (no advisory, `ready-to-pack`) as evidence.

## Needs and order

No block. REQ30 and its implementation are on main (CHG31).

## Scope

PLAN only. PACKAGES' own package only; no other package is touched. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change.
