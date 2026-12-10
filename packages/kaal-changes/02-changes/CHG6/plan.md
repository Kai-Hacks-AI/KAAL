---
id: CHG6
guid: 9720c7c9-fcbf-4acf-b194-23588d3414df
---

# PLAN CHG6 - kaal-changes: list the open Changes of a package

## Why

Kai (12-10): open Changes come from kaal-changes machinery, open Releases from kaal-releases machinery, Engineering may prototype, and the new CI concept reads both as info rows ("open changes", "open releases") before it prepares. Today a consumer can only find a package's open Changes by walking the folder itself, which re-states what a Change is in every consumer. CHANGES owns what a Change is, so it owns what open means and the listing of it.

## The move

Current truth: no public output lists the open Changes of a package. Intended truth: [REQ9](../../11-requirements/REQ9.md) and [the open component](../../12-architecture/components/open.md): `openChanges(pkg)` returns `{ id, guid, folder, gaps, blocks }` for every Change not yet delivered, as facts, with no verdict.

- [gaps/GAP1](gaps/GAP1-open-changes-are-not-listed.md) targets REQ9. The target Case [TC8](../../11-requirements/TC8.test.ts) sits beside REQ9 and is RED at this PLAN (the listing does not exist yet): the expected, planned RED. The change Case [TC9](gaps/TC9.test.ts) verifies the gap's own delta directly and dies with the Change.
- No blocks: this needs nothing from any other capability.

## What open means

A Change is open while its folder `02-changes/CHG<n>/` exists. The ACT that closes a Change removes the folder and with it its change Cases, as already ruled (change Cases die with the Change). Nothing is read from Git or GitHub, and no marker is added to `plan.md`.

## Consequences, stated not swept

- C1, C2, C3 and CHG4 still have their folders, so the listing reports them as open. C1 really is open (its GAP2 and GAP3 await real evidence). C2, C3 and CHG4 are delivered but not yet removed. The Owner ruling (12-04) stands: no blanket migration, each is assessed individually and retired when next touched. The listing tells the truth about the folders, and that is the finding.
- CHG5 (the release blocks supplier, on its collector) is open until its own ACT.

## Not here

Phase (plan or do) and strategy (standard or emergency) per Change: a separate need, not answered by this listing, and no field is added for it. The list of Releases (kaal-releases), impact, `prepare` and `verify`, any CLI (CHANGES has none and none is added), any WIRE or publication. Engineering may prototype the info row first; this PLAN adopts the contract, not its prototype, and a prototype that proves a different shape is a reason for a PLAN amendment, not a conflict.

## Status: READY for DO once this PLAN merges

The DO adds `11-requirements/open.ts` (shipped as `dist/11-requirements/open.js`) with the Cases passing, and nothing else.
