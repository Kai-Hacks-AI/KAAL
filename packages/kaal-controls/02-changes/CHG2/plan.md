# PLAN - kaal-controls CHG2: retire the legacy Controls machinery, keep its knowledge

## Why

CHG1 delivers the new `kaal-controls check` in `packages/kaal-controls`, where the legacy Controls still sit. We are not maintaining a second CONTROLS capability. Kai (5 Dec): retire the machinery and preserve the knowledge. Legacy Cases and enforcement may disappear, and nothing is migrated or kept GREEN. Requirements, rationale, architectural decisions and learnings stay recoverable.

## What

**Scope** (what CHG2 touches): the legacy package `packages/kaal-controls` except `02-changes/` and `14-operations/release-readiness.md`; the legacy placement lane `engineering/placement/`; and three release-management Cases that import legacy scripts or documents, C131 T1419, C134 T1523 and CTL1 T540.

**Knowledge** is every Markdown or SVG file in scope, plus the LICENSE. **Machinery** is every other file in scope: Cases, scripts, mutation patches and logs, manifests, the lane.

1. **Snapshot first.** An annotated tag on main names the exact tree. `snapshot.json` in this Change records the commit, the tag, the tree id and a SHA-256 digest of every file in scope, so retired machinery and retained knowledge are both recoverable. The inventory is exhaustive and is verified against the tagged tree, not by counts.
2. **Keep the knowledge.** The legacy package's knowledge moves with `git mv` (history kept) to `packages/kaal-controls.old`. Placement and release-management knowledge stays where it is. `packages/kaal-controls` is then free for CHG1. The LICENSE is kept in both.
3. **Retire the machinery, except the gate scripts.** Everything in scope that is not knowledge is deleted, except one interim exception: the 31 scripts in `packages/kaal-controls/skills/kaal-controls/scripts/` stay in place, unchanged, because the live CI gates (Branching, Change Isolation, Promotion Source, verify Triggers) import them. Kai (5 Dec): shut the old approach down stepwise, whenever it blocks or hinders us. Engineering retires those gates in their own steps, each with its own WIRE go, and the last step deletes the scripts. CHG2 does not touch the gates. No `package.json`, Case or script remains in `packages/kaal-controls.old`, so it is not a package and nothing runs there. The interim scripts are not a second CONTROLS: nothing new uses them and they ship nowhere (the new package ships only `dist/`).
4. **Retire the wiring.** The `packages/kaal-controls` entry leaves root `workspaces` and both lock entries, and the placement lane step leaves root `test:engineering`. References inside the knowledge files are not rewritten. The new package returns to the workspaces in CHG1.
5. **Recovery is verified.** The documented procedure (restore the tagged tree into a clean folder, recompute the digests, compare to `snapshot.json`) is run by a Case before the DO merges.

## Where

`packages/kaal-controls/02-changes/CHG2` holds the intent, requirements, gaps and Cases. The DO is the move and the deletions in one Change, plus the snapshot tag and `snapshot.json`.

## Requirements and Cases

[10-intent](10-intent/intent.md); REQ1 to REQ5 in [11-requirements](11-requirements/), each with an executable target Case; GAP1 to GAP5 in [gaps/](gaps/), each with its own Case. All are RED today. REQ2 (knowledge retained) and REQ3 (machinery retired) split the scope by one rule, so they cannot overlap.

## Out of scope

The new package (CHG1), rewriting references, deleting `packages/kaal-controls.old`, publication, and any WIRE or ruleset change. An existing tag is never moved.
