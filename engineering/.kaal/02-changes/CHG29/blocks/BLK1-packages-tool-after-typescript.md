---
id: BLK1
guid: fefa8f9f-3c43-4683-9607-1dab2c903643
---

# BLK1 - how the PACKAGES tool is run and its tool tarball made after TypeScript

**Need:** after CHG25, the one documented way to run Pick, Pack, Ship and Confirm from a repository checkout, and to make the tool tarball that Pack requires (`--tool-tarball`), with Node 24 and no seed tarball.

**Role:** consumer (Engineering workflows).

**Supplier statement:** PACKAGES #4535 (Owner verbally approved): for the TypeScript layout, Pick from source and `npm pack` the Pick output (`dist`), without a seed tarball. **Not GREEN** until the supplier evidence exists on main.
