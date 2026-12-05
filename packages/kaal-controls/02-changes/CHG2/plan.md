# PLAN - kaal-controls CHG2: move the legacy Controls out of the way, retire what the move breaks

## Why

CHG1 delivers the new `kaal-controls check` in `packages/kaal-controls`. That folder still holds the legacy Controls, whose package.json is pinned by legacy Cases (private, version 0.0.1, no dependencies), which is a root workspace, and whose path is hardcoded in about 110 files. Kai's decision (5 Dec): rename the legacy content to `.old` without rewriting references, retire what breaks, and loosen the old governance. Existing enforcement is preserved except what is retired here, and everything retired stays recoverable.

## What

1. **Snapshot first.** An annotated tag on main names the exact legacy tree, and `snapshot.json` in this Change records the commit, the tag, the tree id and a SHA-256 digest of every legacy file.
2. **Move.** Everything in `packages/kaal-controls` except `02-changes/` and `14-operations/release-readiness.md` moves to `packages/kaal-controls.old` (`git mv`, history kept). `LICENSE` stays in both. `packages/kaal-controls` is then free for CHG1's package.
3. **Retire** ([retired.json](retired.json)): the 93 legacy Cases that fail only because they build the path `packages/kaal-controls`, and two release-management Cases that import legacy scripts from it (C131 T1419, C134 T1523). They are deleted from the tree; the snapshot recovers them.
4. **Retire instead of repair** (Kai, 5 Dec). The legacy placement lane (`engineering/placement/`, 20 files including its 8 Cases) is deleted and the `node engineering/placement/lane/lane.mjs` step leaves root `test:engineering`. The `packages/kaal-controls` entry leaves root `workspaces`, and its two entries leave `package-lock.json`. Nothing else is rewritten; the new package returns to the workspaces in its own Change (CHG1).
5. **Recovery is verified.** The documented procedure (restore the tagged tree into a clean folder, recompute the digests, compare to `snapshot.json`) is run by a Case before the move is allowed to merge.

## Where

`packages/kaal-controls/02-changes/CHG2` holds the intent, requirements, gaps and Cases. The DO is the move itself: renames, deletions, the snapshot record and the repairs above, in one Change.

## Requirements and Cases

[10-intent](10-intent/intent.md); REQ1 to REQ5 in [11-requirements](11-requirements/), each with an executable target Case in `11-requirements/test-cases/`; GAP1 to GAP5 in [gaps/](gaps/), each with its own Case verifying the delta independently. All are RED today.

## Out of scope

The new package (CHG1), repairing or rewriting any other legacy reference, deleting the `.old` package, publication, and any WIRE or ruleset change. A tag that already exists is never moved.
