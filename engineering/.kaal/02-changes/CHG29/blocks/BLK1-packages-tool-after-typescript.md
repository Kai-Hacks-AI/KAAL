---
id: BLK1
guid: fefa8f9f-3c43-4683-9607-1dab2c903643
---

# BLK1 - how the PACKAGES tool is run and its tool tarball made after TypeScript

**Need:** after CHG25, the one documented way to run Pick, Pack, Ship and Confirm from a repository checkout, and to make the tool tarball that Pack requires (`--tool-tarball`), with Node 24 and no seed tarball.

**Role:** consumer (Engineering workflows).

**Supplier statement:** PACKAGES #4535 (Owner verbally approved): for the TypeScript layout, Pick from source and `npm pack` the Pick output (`dist`), without a seed tarball. **Evidence (CPO hold on promotion #4585, no cycle).** "Main" cannot be the evidence, because PACKAGES CHG25 promotes only after the WIRE of this Change, and the WIRE needs this Change on main. The evidence is the **exact PACKAGES collector revision**, named by its SHA: `kaal/engineering/kaal-packages-chg25` at `0fd942b8a95fce5cda6d866c15174addd0d34ba3`, where `14-operations/run-from-checkout.md` exists and where, run as it states (Pick PACKAGES, `npm pack` of the dist, Pack from the built command), `pick shares`, the tool tarball and `pack` of `kaal-hosts` all succeed. That is an observation of the supplier's procedure, not a waiver and not an assumed GREEN. It must be repeated at the revision CHG25 will promote, before the WIRE merges, and the WIRE says which revision it was checked against. If the collector moves and the procedure no longer holds, the block is not GREEN.
