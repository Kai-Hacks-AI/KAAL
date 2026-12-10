---
id: REQ13
guid: c11d556e-9ea1-4af2-b99b-ce0e0327cf2f
---

# REQ13 - GUIDES is a self-contained package that depends on the published SHARES

The package declares `@kaihacksai/kaal-shares` as an ordinary dependency at an exact version that exists on npmjs. It bundles nothing and carries no vendored tarball of SHARES, so installing the package from the registry gets the same SHARES everyone else gets. Making the package public (removing `private`) and publishing it are the Owner's separate decisions and are not part of this requirement.

[TC54](../02-changes/CHG15/gaps/GAP1-bundled-shares.case.test.ts) verifies the declaration while the Change is open; the permanent Case is added by the DO.
