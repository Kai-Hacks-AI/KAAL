# ACT - kaal-releases CHG2: releases have a place, a Case next to them, and a workflow that reports them all

This retrospective covers [CHG2](../../../../../../../packages/kaal-releases/02-changes/CHG2/plan.md): the PLAN [#4561](https://github.com/Kai-Hacks-AI/KAAL/pull/4561) and the DO [#4565](https://github.com/Kai-Hacks-AI/KAAL/pull/4565), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

The Owner's questions cut the first idea down to the smallest step that helps now: a convention for where a release lives, a script each package declares, and one report-only workflow. The first draft (a `record` command, an authorization file, Change pointers, lifecycle states) was dropped to later Changes without losing the direction.

## Learned

- RELEASES covers the whole release lifecycle (planned, authorized, shipped, confirmed); PACKAGES keeps Pick, Pack, Ship and Confirm. Wording must never say RELEASES judges or ships.
- Workflows are named per package (`KAAL hosts`, `KAAL guides`, `KAAL releases`); the "four prefixes" reading was wrong.
- The publishing workflow reads the authorization as JSON (`jq`), so the authorization format is a real decision before that Change.
- Nested SemVer folders (`02-releases/<major>/<minor>/<patch>/[<prerelease>/]`) sort correctly and match the ACT date nesting; a Change would point at a release by guid.

## Lacked

- The `KAAL releases` workflow (a need on Engineering; its WIRE needs the Owner's go) and `test:releases` in the other packages. Until then nothing reports releases across packages.

## Longed For

Small Changes, in this order of need: the authorization record and its format, the `release` command (name open), the Change to Release pointer by guid, then the lifecycle states.

## Closed

CHG2 is closed. No WIRE, ruleset, tag or publication was done or implied.
