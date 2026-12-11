---
id: CHG45
guid: 9c2a6677-767b-45cc-964b-34bb8d04a236
---

# PLAN - a SYNC is a standard change with its own route, and both are declared in sources on main

## Why

A SYNC (merging `main` into a collector) is routine, content-blind work: nothing new is decided in it, main is only brought into a collector. The Owner (12-11) decided it is the `standard:sync` change type (CHANGES) and has its own explicit route `main -> kaal/**` (RELEASES), declared in `release.conf` for transparency, next to the route of a WIRE (`any -> wire/* -> main`). Neither exists as a source on main: `.github/.kaal/config/release.conf` was delivered once by a WIRE without a source, and there is no `changes.conf`. A WIRE copies from main and the copy must equal main (CHG44 rules), so the content has to be on main first, in `engineering/`.

## From

`.github/.kaal/config/release.conf` holds the wire route only and has no source on main. No `changes.conf` exists. A SYNC is neither typed nor routed.

## To

1. **A source for the release conf**: `engineering/.kaal/wiring/config/release.github.conf`, holding the existing wire route (`any -> wire/* -> main`, unchanged) and the sync route (`main -> kaal/**`), one route per line.
2. **A source for the changes conf**: `engineering/.kaal/wiring/config/changes.github.conf`, holding `standard:wire, standard:sync, emergency` in the format CHANGES defines (not guessed here).
3. **Delivery** of both sources is the normal DO, ACT and promotion. Their WIREs into `.github/.kaal/config/` are separate, one per Change and file, byte copies from main, each with the Owner's own go. **Nothing is wired and no ruleset or required check changes in this Change.**
4. The binding of a route to a change type in the `KAAL changes / type` row is not here: it is CHG44, re-planned once CHANGES CHG12 and this Change's blocks are GREEN.

## Because

Isolating each change (Owner) gives clean signals, and a WIRE that copies main needs its content on main first. The sync route is declared in the release conf, not hidden in CHANGES, so the whole delivery route stays readable in one place.

## Blocks

[TC631](blocks/BLK1-a-route-can-start-at-main-and-end-at-a-collector.case.test.ts) verifies [BLK1](blocks/BLK1-a-route-can-start-at-main-and-end-at-a-collector.md): RELEASES. [TC632](blocks/BLK2-the-changes-conf-has-a-format-and-standard-sync.case.test.ts) verifies [BLK2](blocks/BLK2-the-changes-conf-has-a-format-and-standard-sync.md): CHANGES. It establishes the supplier's capability by running the real CHANGES command extracted from `origin/main` on valid base, head and main trees: `verify standard sync --base --head --main` (the contract of CHANGES CHG13, REQ25: SYNC is judged against main, independently of governed spaces and `changes.conf`) must answer PASS (0) for a SYNC whose every changed path ends up as on main and FAIL (1) for a path that combines both sides. Today a template without a verifier answers UNKNOWN (2), so the block is RED until CHG13 is on main; ERROR stays the correct answer to a wrong call and is not what is asserted. A mention in a document or a PLAN cannot satisfy it. The DO does not start before both are GREEN. How the row recognises a SYNC pull request (its head branch is not named `main`) is for RELEASES to state; this Change calls whatever RELEASES provides and invents no recognition.

## Test Cases

[TC633](gaps/GAP1-the-routes-and-types-have-sources-on-main.case.test.ts) verifies [GAP1](gaps/GAP1-the-routes-and-types-have-sources-on-main.md). RED today: neither source exists. It reads the ACTIVE entries of each source (a comment, whole line or tail, never counts): the release source holds exactly the wire route and the sync route and the real RELEASES command reads it (a copy placed as the conf of a temporary main) and judges a delivery from `main` into a collector as fitting and any other source into `kaal/**` as refused; the changes source has exactly the three types as active entries, and compatibility is established through the supplier contract: the real CHANGES command of `origin/main` reads the source as the `changes.conf` of `.github/` and judges, with `verify standard wire` on valid trees, a copy of main into `.github/` as PASS and a copy outside every space as FAIL.

## Out of scope

Any WIRE, any ruleset or required-check change, the `type` row and the route-to-type binding (CHG44), a `hotfix` route, `wire` instead of `wire/*`, any change to RELEASES or CHANGES (they own the blocks).
