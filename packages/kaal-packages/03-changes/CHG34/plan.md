# PLAN - CHG34, PACKAGES declares its own consumer AGENTS.md

## Intent

PACKAGES owns the convention of CHG31 (REQ30) and has not applied it to itself. Pick on PACKAGES reports the advisory that its delivered `AGENTS.md` is the development file. Before the first release the package follows its own standard, as it asks every other capability to do. This Change is the correction of PACKAGES' own package; it changes no convention.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-own-consumer-agents.md) | The tarball carries the development `AGENTS.md`; Pick reports the advisory for PACKAGES. | [REQ33](../../11-requirements/req33.md): `kaalBuild.agents.source` names a consumer file, written for the agents that use the delivered package, and Pick reports no advisory. |

Change Case: [TC83](gaps/GAP1-own-consumer-agents.case.test.ts), RED today. It reads the manifest and the declared file only; the artifact is shown by the DO's end-to-end Case below. The DO promotes an enduring Case that verifies REQ33; TC83 dies with the Change.

## What the DO does

- Writes the consumer file at `13-source/agents/AGENTS.md`, the location the CHG31 convention uses as its example: short guidance for an agent that installs `@kaihacksai/kaal-packages` (the five verbs, that the output is one `kaal-shares/result@1` result with exit 0 to 3, that the Skill holds the detail, that Ship and Confirm need the Owner's authorization and PACKAGES never creates it). Nothing from the development file about working on the repository.
- Adds `kaalBuild.agents: { "source": "13-source/agents/AGENTS.md" }` to `package.json`. `files` keeps listing `AGENTS.md`.
- Updates the `consumer AGENTS.md` row of the readiness record (CHG32) to "declared" if that record is on main; TC81 compares it with `package.json`.
- Demonstrates that the **packed artifact** delivers the declared consumer file, not the development file (CPO, 2026-12-13: source declaration alone is insufficient). The DO runs Pick and Pack on PACKAGES itself at the DO head, extracts the tarball and shows that `package/AGENTS.md` equals the declared source and differs from the root development `AGENTS.md`, that the receipt's content digest covers it, and that Pick reports no advisory. The evidence goes in `/mnt/project-files/packages/chg34/`.
- The enduring Case that keeps this true is an end-to-end Case (`11-requirements/e2e/`, which TC54 allows to use the real Pick and Pack): it picks and packs the package itself and asserts the same facts on the tarball. It verifies REQ33 and is registered on its row; the static TC83 is the gap Case and dies with the Change.
- The consumer file guides **independent consumers**, not developers working in the KAAL repository: it makes no reference to the development repository, its workflows or the engine, and states what a consumer needs (the five verbs, the result and exit codes, authorization boundaries, where the Skill holds the detail).

## Needs and order

No block. REQ30 and its implementation are on main (CHG31).

## Scope

PLAN only. PACKAGES' own package only; no other package is touched. No Pick, Pack, tag or publication, no WIRE, ruleset or permission change.
