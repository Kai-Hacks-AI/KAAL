---
id: CHG7
guid: 8b771764-196c-4965-a748-13864af0cc8c
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: b9dbd32b-877c-4c04-bdd9-486405ebc6f9
    kind: planned
    reason: GAP1 - the package is not ready to pack; RED until the CHG7 DO
---

# PLAN CHG7 - kaal-releases is ready to pack

## Why

On the first live run of `KAAL releases`, `prepare releases` fails: PACKAGES' Pick of `packages/kaal-releases` on main answers `needs-fix` with two findings, "The tarball is missing README.md" and "The tarball is missing skills/kaal-releases/SKILL.md". Reproduced locally with `bash engineering/.kaal/wiring/workflows/packages-tool.sh pick packages/kaal-releases`. The package has no README and its `files` does not list `skills/`, so the Skill it declares (`kaalBuild.skill`) never reaches the tarball. Found by Engineering; CHG6 made the build work, this is the next link of the same chain.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-not-ready-to-pack.md) | No `README.md`; `files` lists `dist/` and `AGENTS.md` but not `skills/`; Pick answers needs-fix. | REQ7 (guid `42024b78-999a-4515-827d-e7516a5b775c`, named by the gap): the package carries a `README.md` and ships the Skill it declares, so a Pick of it is ready to pack. |

## What the DO does

Adds a short `README.md` in the shape HOSTS and GUIDES keep (what it is, how to run it, the contract belongs to SHARES) and lists `skills/` in `files`. I tried both on a scratch copy: Pick then answers ready-to-pack with no findings. It adds REQ7 and its permanent Case, which reads only this package: the README exists, `files` names `skills/`, and the Skill source the package declares has a `SKILL.md`. No command behaviour changes.

The Case does not run Pick, because a Case of this package must not reach into PACKAGES; that Pick answers ready is the consumer's evidence, which Engineering already runs in `prepare releases`.

## Needs (stated, not placed)

Engineering: nothing new; the existing `prepare releases` row is the evidence. 

## Noticed, not planned here

Pick reports the command `dist/kaal-releases.js` as lying outside the Skill. The Distribution standard (a single-Skill package carries its content inside the Skill, executables in `skills/<name>/scripts`) would move it; that changes the `bin`, the source layout and every Case that calls the command, so it is its own Change and only with the Owner's go.

## Not here

No WIRE, ruleset or publication.
