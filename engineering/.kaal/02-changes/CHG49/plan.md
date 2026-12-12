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

1. A new script `sync-fact.sh <base> <head> <main>` (Engineering, beside the six, run from main's checkout) establishes the fact from Git alone: it prints `sync` and exits 0 only when the head commit has exactly two parents, the first is the base tip, the second is main's tip or an ancestor of it (main moves on while a SYNC waits, so a SYNC taken at an older main commit is still a pure SYNC of main's content; the tip itself is not required), and the head tree is exactly the tree of the conflict-free merge of those two parents (nothing hand-resolved, nothing added). Anything else prints `not-sync (<why>)` and exits 1; an unreadable revision prints `UNKNOWN (<why>)` and exits 2. It never guesses and never turns UNKNOWN into a yes.
2. `route-line.sh` accepts `--sync` as its first argument and passes it to `kaal-releases route`; without it nothing changes. The verdict stays the package's: with `--sync` a delivery into `main` is still refused by RELEASES.
3. The `route` row of `kaal-releases.yml` (source) runs `sync-fact.sh` on a pull request event (base tip, PR head, main) and passes `--sync` only on `sync`. UNKNOWN fails the row; `not-sync` runs the row exactly as today. A merge group has no SYNC to establish and is unchanged.
4. Route and type stay independent: this Change touches no `.github/.kaal/config`, no CHANGES command and nothing of CHG44.

## Because

The fact is Engineering's to establish (the supplier states it as the consumer's), it is deterministic from Git, and RELEASES already knows what to do with it. One WIRE follows (the corrected `kaal-releases.yml` as of this Change), with the Owner's go on its exact PR, so its effect shows alone; it is separate from the CHG42 header WIRE and from W3 of CHG46. A SYNC pull request on a collector is the witness.

## Test Cases

[TC639](gaps/GAP1-route-line-passes-sync.case.test.ts) verifies [GAP1](gaps/GAP1-route-line-passes-sync.md); [TC640](gaps/GAP2-git-shows-a-pure-sync.case.test.ts) verifies [GAP2](gaps/GAP2-git-shows-a-pure-sync.md). RED today: no `--sync` is passed and `sync-fact.sh` does not exist. Both run the real scripts, TC639 against a stub RELEASES command in a temporary main checkout, TC640 in temporary Git repositories (a pure SYNC, a SYNC with a hand-added change, a plain commit, a merge of a branch that is not main, an unreadable revision).

## Order

The collector is cut from main. The DO waits until CHG46 is promoted and one SYNC has brought it in: the scripts then sit at `engineering/13-source/github/scripts/` (`route-line.sh` changes identically at the old path while both copies exist, `sync-fact.sh` is new at the new home only), and the source calls `.github/scripts/sync-fact.sh`, so W1 of CHG46 carries whichever of the six or seven scripts are on main when W1 is raised. **W1 does not depend on CHG49's promotion:** if CHG49 is promoted first, W1 carries seven; if W1 goes first with six, this Change's own WIRE (one WIRE, so its effect shows alone) carries the rest together: `.github/scripts/sync-fact.sh`, the changed `.github/scripts/route-line.sh` and the corrected `kaal-releases.yml`. No order of the two is required, and neither WIRE waits for the other. The Cases read the new home when it exists and the old one before.

## Out of scope

Any WIRE, ruleset or required-check change; CHG44 (the type row); the type of a SYNC (CHANGES); how a merge queue treats a SYNC; a hand-resolved SYNC (it is not a pure SYNC; the SYNC rules prefer an amendment and a pure merge).

## Amendment 1 - a failed Git command is UNKNOWN, not "not a sync"

Requested by the CPO on the DO (#4966): the DO's `sync-fact.sh` read any nonzero exit of `git merge-base --is-ancestor` and `git merge-tree --write-tree` as a proven "no". Git answers "no" with exit 1 for `merge-base --is-ancestor` (not an ancestor) and for `merge-tree` (conflicts); any other exit is a Git execution failure, which establishes nothing. Narrow: GAP2's target and TC640 only.

### From

TC640 has UNKNOWN only for a revision that cannot be read. Nothing distinguishes "Git answered no" from "Git could not answer".

### To

`sync-fact.sh` prints `not-sync (<why>)` (exit 1) only when Git answered no (exit 1 of `merge-base --is-ancestor`; exit 1 of `merge-tree`, a conflict). Any other exit of those commands, or of reading the parents, prints `UNKNOWN (<why>)` (exit 2): inability to establish the fact is never a "no" and never a yes.

### Test Case change

TC640 gains two tests, with a stub `git` earlier on `PATH` that fails the one subcommand with exit 128 and delegates everything else to the real Git (the environment is faked, not the behaviour): a failing `merge-base` and a failing `merge-tree` are each UNKNOWN with exit 2. RED against the current script (it answers `not-sync`, exit 1).

## Amendment 2 - SYNC first: identity is one fact, purity another

Requested by the Owner/CPO on the DO (#4966): a SYNC reconciles the collector with main, including necessary conflict resolution, without new Change intent; a conflict-resolved SYNC remains a SYNC (the witness is #4968, one conflict resolved to main's version). Kai accepted the proposal (12-12): main to X is a SYNC, X to main is a promotion judged by route, which also judges anything the resolution introduced; no route judgement is needed in both directions. Narrow: To item 1 and 3, TC640 and GAP2's target; no new workflow behaviour beyond them.

### From

`sync-fact.sh` defines a SYNC by its proof of purity (the head tree equals the conflict-free merge of the parents), so a conflict-resolved SYNC reads as `not-sync` and the row judges it as a delivery.

### To

1. `sync-fact.sh` answers **identity** first: `sync` (exit 0) when the head has two parents, the first is the base tip, and the second is main's tip or an ancestor of it; `not-sync (<why>)` (exit 1) otherwise; `UNKNOWN (<why>)` (exit 2) when Git cannot answer (Amendment 1 stands). Conflicts and hand resolution do not change identity.
2. For a `sync` it prints a second line, **purity**: `pure` when the head tree equals the conflict-free merge of the parents, otherwise `resolved (<paths>)`, the paths where the head tree differs from that merge (on a conflict, from the tree Git writes with the conflicts marked). Purity is information, never a verdict.
3. The `route` row passes `--sync` on identity alone, and writes the purity line to the step summary and a notice, so a resolution is visible and never silent. Route judges the hop only; the content a resolution introduced is judged where content is judged (Current testing on main, Target testing on the incoming branch, Change testing on the Change folder) and by route when the collector is promoted. No route judgement in both directions.

### Test Case change

TC640: the pure SYNC answers `sync` then `pure`; the same at an older main commit; "a merge that also carries a hand-added change is not a sync" becomes a `sync` answering `resolved (extra.txt)`; a new test: a conflict resolved by hand is a `sync` answering `resolved` with the conflicted path. A plain commit, a merge of a branch that is not main, a head whose first parent is not the base, an unreadable revision and the two Git-failure tests are unchanged. RED against the DO's current script (it answers `not-sync` for the resolved cases and has no purity line).
