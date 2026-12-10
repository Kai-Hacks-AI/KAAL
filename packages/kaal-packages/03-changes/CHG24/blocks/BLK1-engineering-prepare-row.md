---
id: BLK1
guid: 2ad76e84-db2d-4484-8707-78e9b1945387
need: A CI row that makes each package's tarball once and passes its path and integrity to the rows that follow, so that no other row packs or checks it again.
role: Engineering
---

# BLK1 - the tarball is made once by a prepare row

PACKAGES offers Pick, Pack and the tarball check (GAP1, GAP2). Engineering's KAAL packages workflow needs a prepare row that calls them once per package. The workflow is Engineering's: PACKAGES does not write it, and a WIRE needs the Owner's go.
