---
id: CHG8
guid: f9273057-922e-45fd-82b1-a8331c6bd520
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: db001c8c-316d-4df2-9ae7-5fc115c28fae
    kind: planned
    reason: GAP1 - the command lies outside the Skill; RED until the CHG8 DO
---

# PLAN CHG8 - the kaal-releases command ships inside the Skill

## Why

The Owner/CPO decision (12-10): prepare the move of the executable into the Skill now, separate from the wire protection (STOP 2). The Distribution standard says a single-Skill package carries all its distributed content inside the Skill, and the LASER bin rule says a Skill has its scripts: the executable lives in `skills/<name>/scripts/`, and `dist` is only where Pick prepares the pack. HOSTS-style packages (GUIDES, TESTS, PACKAGES) already follow it; kaal-releases does not. Pick says so today: the command `dist/kaal-releases.js` is reported as lying outside the Skill. CHG7 deliberately left it.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-command-outside-skill.md) | Source `13-source/kaal-releases.ts`; `bin` is `dist/kaal-releases.js`; `files` ships `dist/`; every Case calls `dist/kaal-releases.js`. | REQ8 (guid `109cca55-6957-4498-9220-153eb4e0a075`, named by the gap): the command is part of the Skill: its source sits in `13-source/skills/kaal-releases/scripts/`, `bin` names `skills/kaal-releases/scripts/kaal-releases.js`, and nothing the package ships lies outside `skills/` and its own docs. |

## What the DO does

- Moves the source to `13-source/skills/kaal-releases/scripts/kaal-releases.ts` (and the SHARES declarations beside it), with no change to what any command answers.
- Sets `bin` to the shipped path, drops `dist/` from `files`, and adjusts `tsconfig.json` and the `build` script so a build puts the command and the Skill at the same relative paths the tarball has (`dist/skills/kaal-releases/...`).
- Points every Case at the built command at that path. They keep running the real command; only the path changes. This touches the Cases of closed Changes, as a correction on touch, with no change to what they assert.
- Updates the Skill text, `AGENTS.md` and the README where they name the old path. No new dependency.
- Adds REQ8 and its permanent Case. A Pick of the package is then expected to report nothing outside the Skill; that is PACKAGES' check, witnessed by Engineering's `prepare releases`, not run by a Case here.

## Needs (stated, not placed)

Engineering: nothing new. The workflow's build and Pick steps already build the package and read `package.json`; the DO keeps `npm ci --ignore-scripts && npm run build` exiting 0 (REQ6) and the Skill built (REQ7).

## Not here

No WIRE, ruleset or publication, and nothing for STOP 2. Whether other packages (HOSTS, SHARES, BOOTS) relocate their commands is theirs.
