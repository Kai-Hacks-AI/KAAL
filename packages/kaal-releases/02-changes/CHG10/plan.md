---
id: CHG10
guid: 66d05e58-fbb0-4641-8d37-d5e03198c7c3
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: c0bc0066-0fff-43db-a3af-0ea4a5f23a53
    kind: planned
    reason: GAP1 - a route cannot start at main and a config holds one route only; RED until the CHG10 DO
  - guid: bf00d55a-6194-43b9-8604-cb26cfe94ec1
    kind: planned
    reason: GAP2 - a SYNC from a head branch cannot be told from main; RED until the CHG10 DO
---

# PLAN CHG10 - a folder may declare a SYNC route (`main -> kaal/**`) beside its shipping route

## Why

Owner go (12-11): a SYNC gets an explicit route, `main -> kaal/**`, alongside `any -> wire/* -> main`. Routes stay content-blind: whether a delivery is a faithful SYNC is CHANGES' `standard:sync`, not the route's. Engineering found two gaps, both RELEASES decisions: a config holds one route that must end at `main`, and a SYNC pull request's head is a branch such as `claude/...-sync`, never `main`. I checked the command as it is on main with a config holding both lines, and with the SYNC line alone: both answer UNKNOWN, `the route is not one line of steps ending at main`. So `route` cannot express it today. The `release.conf` content itself is Engineering's source plus WIRE; this Change only makes the command able to read and judge it.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-sync-route.md) | A config is exactly one line, and a route must end at `main` and may not name `main` earlier. | REQ3 amended (guid `34c6fd5a-e37b-44d4-92f7-67210b03aec3`, named by the gap): a config may hold several route lines; a route ends at `main` (a shipping route) or starts at `main` (a SYNC route, `main -> <step>...`); a delivery fits when `--from` and `--into` are two consecutive steps of any route of its path's config. |
| [GAP2](gaps/GAP2-sync-recognition.md) | `--from` is only a branch name; a SYNC head `claude/x-sync` matches no `main` step, and the command reads no Git. | REQ3 amended (same guid): `route` accepts a flag `--sync`, a fact the consumer establishes from Git (the head is main's tip merged into the collector, nothing else) and passes in. With it, the delivery's source is `main` for the hop and the result's `detail` records `sync: true`; without it the head is only its branch name, so a governed path cannot reach a collector from a head. |

## What the DO does

- Lets `release.conf` hold several non-comment lines, each one route. A line is a shipping route (ends at `main`, never names `main` earlier) or a SYNC route (its first step is `main` and it never names `main` again). Anything else is still a config problem (UNKNOWN).
- Judges a hop against every route of the nearest config; one hit fits. `main -> kaal/**` with `--from main --into kaal/x` fits; `any -> kaal/x` carrying the same path stays refused, because no route has that hop.
- Adds `--sync` to `route`. RELEASES defines what it means and what it changes; it does not establish it. The command still reads no Git and no delivery content: Engineering (the consumer) computes from Git that the head is main's tip merged in with nothing beyond it, and passes the fact; CHANGES `standard:sync` still judges the content. A false `--sync` is the consumer's error, visible in `detail.sync`. `--sync` into `main` is refused (no SYNC route ends there), and an explicit SYNC never falls back to a shipping route: `--from wire/x --into main --sync` is judged as a SYNC from `main` and refused, although `wire/x -> main` is a permitted shipping hop.
- Keeps nested configs tightening: a nested config keeps every route of its nearest ancestor (each line tightened by one of its lines); dropping a route is a config problem (UNKNOWN).
- Keeps reserved steps as they are, with one stated decision: the steps of a SYNC route after `main` (here `kaal/**`) are **not reserved**. A SYNC carries no content of its own, and reserving `kaal/**` would refuse every ordinary pull request from any branch into a collector for every ungoverned path. A shipping route's steps stay reserved exactly as today.
- Amends REQ3 and its permanent Case TC7 (a correction on touch for the one-line wording; the existing assertions stay), documents the SYNC route in the Skill and README, and adds nothing else.

## Needs (stated, not placed)

Engineering: computing the `--sync` fact from Git for a pull request into `kaal/**`, passing it to `route`, and the `release.conf` content (`any -> wire/* -> main` and `main -> kaal/**` as two lines) and the WIRE that installs it, each with the Owner's own go. Nothing for CHANGES: `standard:sync` stays where it is.

## Owner decisions (12-11)

Both decisions below were agreed by the Owner. A SYNC lands as a merge commit, never squash or rebase, because the `--sync` fact relies on main's tip staying in the history; the merge method belongs to the consumer's merge settings (Engineering), not to `route`.

## Decisions agreed

1. Recognition by a passed fact (`--sync`) and not by a naming convention: a head name proves nothing, and the command must stay Git-free. If the Owner prefers a convention, the flag is replaced by a pattern in the config; that is a different gap.
2. The SYNC destination is not reserved (above). If the Owner wants collectors reserved for SYNC deliveries of governed paths only, that is a stricter second rule for a later Change; this one stays the smallest that lets the route be stated and judged.

## Not here

No WIRE, ruleset, tag or publication; no content judging; no change to `next`; the CHG5 question and the inventory-root symlink rule stay separate.
