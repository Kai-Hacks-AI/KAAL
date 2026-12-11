---
id: CHG49
guid: c8929cc5-d7b2-41c8-98db-cd95b2e337f3
---

# PLAN - the route row passes --sync when, and only when, Git shows the head is a pure SYNC

## Why

The Owner (12-11): the missing `--sync` is an existing route defect. Fix it now, in its own Change, not inside CHG44; route and type are independent judgements. `kaal-releases route` takes `--sync` as "a fact the consumer established from Git (the head is main's tip merged in, nothing else)", but the `route` row never establishes it and `route-line.sh` never passes it. A SYNC pull request (a collector taking main in) therefore reads as `<head branch> -> <collector>`, is not a hop of any declared route, and the row fails a legitimate delivery.

## From

`route-line.sh` runs `kaal-releases route --from <head branch> --into <base branch> <paths>` and nothing else; the row in `kaal-releases.yml` has no step that looks at the commits.

## To

1. A new script `sync-fact.sh <base> <head> <main>` (Engineering, beside the six, run from main's checkout) establishes the fact from Git alone: it prints `sync` and exits 0 only when the head commit has exactly two parents, the first is the base tip, the second is an ancestor of main's tip, and the head tree is exactly the tree of the conflict-free merge of those two parents (nothing hand-resolved, nothing added). Anything else prints `not-sync (<why>)` and exits 1; an unreadable revision prints `UNKNOWN (<why>)` and exits 2. It never guesses and never turns UNKNOWN into a yes.
2. `route-line.sh` accepts `--sync` as its first argument and passes it to `kaal-releases route`; without it nothing changes. The verdict stays the package's: with `--sync` a delivery into `main` is still refused by RELEASES.
3. The `route` row of `kaal-releases.yml` (source) runs `sync-fact.sh` on a pull request event (base tip, PR head, main) and passes `--sync` only on `sync`. UNKNOWN fails the row; `not-sync` runs the row exactly as today. A merge group has no SYNC to establish and is unchanged.
4. Route and type stay independent: this Change touches no `.github/.kaal/config`, no CHANGES command and nothing of CHG44.

## Because

The fact is Engineering's to establish (the supplier states it as the consumer's), it is deterministic from Git, and RELEASES already knows what to do with it. One WIRE follows (the corrected `kaal-releases.yml` as of this Change), with the Owner's go on its exact PR, so its effect shows alone; it is separate from the CHG42 header WIRE and from W3 of CHG46. A SYNC pull request on a collector is the witness.

## Test Cases

[TC639](gaps/GAP1-route-line-passes-sync.case.test.ts) verifies [GAP1](gaps/GAP1-route-line-passes-sync.md); [TC640](gaps/GAP2-git-shows-a-pure-sync.case.test.ts) verifies [GAP2](gaps/GAP2-git-shows-a-pure-sync.md). RED today: no `--sync` is passed and `sync-fact.sh` does not exist. Both run the real scripts, TC639 against a stub RELEASES command in a temporary main checkout, TC640 in temporary Git repositories (a pure SYNC, a SYNC with a hand-added change, a plain commit, a merge of a branch that is not main, an unreadable revision).

## Order

The collector is cut from main. The DO waits until CHG46 is promoted and one SYNC has brought it in: the scripts then sit at `engineering/13-source/github/scripts/` (`route-line.sh` changes identically at the old path while both copies exist, `sync-fact.sh` is new at the new home only), and the source calls `.github/scripts/sync-fact.sh`, so W1 of CHG46 must carry it as the seventh script. The Cases read the new home when it exists and the old one before.

## Out of scope

Any WIRE, ruleset or required-check change; CHG44 (the type row); the type of a SYNC (CHANGES); how a merge queue treats a SYNC; a hand-resolved SYNC (it is not a pure SYNC; the SYNC rules prefer an amendment and a pure merge).
