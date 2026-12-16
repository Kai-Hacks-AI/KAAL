---
id: CHG53
guid: e30de256-b755-4d5e-8fd7-1fee17ab112e
---

# PLAN - the installed Skill folders `.agents/` and `.claude/` get the route of `.github/`

## Why

Kai: "Lock down .agents and .claude first. Straight forward. .kaal afterwards." The installed Skills (`.agents/skills`, `.claude/skills`) shape what every agent does in this repository, so their content must reach main by the same hardest route as `.github/`: only wired, byte-identical from main, never authored in place. Neither folder exists on main today, so nothing can slip in before the route does.

## From

No route is declared for `.agents/` or `.claude/`. A pull request from any branch may add a Skill there, and RELEASES `route` does not treat the paths as governed.

## To

1. Two sources, each installed byte for byte by a later WIRE (like `release.github.conf`): `engineering/13-source/agents/config/release.agents.conf` for `.agents/.kaal/config/release.conf` and `engineering/13-source/claude/config/release.claude.conf` for `.claude/.kaal/config/release.conf`.
2. Each holds exactly the two routes `.github/` holds: `any -> wire/* -> main` (the WIRE route) and `main -> kaal/**` (the SYNC route), and nothing else active.
3. With a conf in place on main, every path under the folder is governed by RELEASES `route`, which is already a required check of the default branch (no ruleset change is needed for this step).

## Because

One mechanism for every live place: a folder declares its route in `<folder>/.kaal/config/release.conf`, RELEASES judges it, and the required `route` check enforces it. The same two lines are the least that lock the folder.

## Needs (stated, not solved here)

- Installing the two confs is a WIRE each (or one WIRE of two files; Kai decides), with Kai's own go on the exact PR. Creating those files is the first act that governs the folders.
- After the lock, Skills reach `.agents/` and `.claude/` only through a `wire/*` branch, so the installer (BOOTS `kaal init`, a skill install) must produce its change on such a branch. That is BOOTS' to answer, not solved here.
- A `changes.conf` for the two folders (which change types they accept) is the CHANGES side and is left to its own Change; the route alone locks the folders.
- `.kaal` comes afterwards, with its installed part and its authored configuration sorted out.

## Test Cases

[TC648](gaps/GAP1-the-two-skill-folders-have-route-sources.case.test.ts) verifies [GAP1](gaps/GAP1-the-two-skill-folders-have-route-sources.md), RED today (no sources): each source exists and holds exactly the two active routes.

[TC649](gaps/GAP2-the-route-locks-both-folders.case.test.ts) verifies [GAP2](gaps/GAP2-the-route-locks-both-folders.md), RED today: with each source placed as the conf of its folder in a temporary tree, the real RELEASES route command (through `route-line.sh`, as the CI row runs it) refuses a change to the folder from `feature/x` into `main`, accepts it from `wire/x` into `main`, and accepts main into `kaal/engineering/x`.

## Out of scope

Any WIRE, ruleset or variable, the installer's way of producing a `wire/*` branch, `changes.conf`, `.kaal`, and the content of the two folders (none is added).
