---
id: REQ9
guid: 4aefddc9-28ff-4649-93d4-670f885af818
---

The package exposes one documented public listing, `openChanges(pkg)`, that reads a package and reports the Changes that are not yet delivered. A Change is open while its folder `02-changes/CHG<n>/` exists in the package at the revision read; the ACT that closes a Change removes its folder, and with it the change Cases. Each open Change is reported as `{ id, guid, folder, gaps, blocks }`: its id and guid, its folder, and the guids of its gap and block elements, sorted by id. A package without an open Change yields an empty list, and a Change whose id does not follow REQ7 is still listed by the id found. The listing reports facts only: no verdict, no phase, no status. It reads files and never runs Git, GitHub or a Case. Its contract is documented in [the open component](../12-architecture/components/open.md).
