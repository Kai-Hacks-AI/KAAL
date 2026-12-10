---
id: GAP2
guid: 234505af-e0a2-40d9-96b8-4d310526728e
---

# GAP2 - in the TypeScript layout Pack runs the TypeScript source, which PACKAGES says it cannot

**Current (collector):** `packages-tool.sh pack` runs the tool the checkout holds, the `.ts` source, and adds the tool tarball. Run against PACKAGES CHG25 at its collector revision, Pack refuses: "Tool tarball does not match the running PACKAGES installation", because the running installation is then the source tree, which is not what a tarball holds.

**Target:** in the TypeScript layout `pack` runs the built command of the PACKAGES Pick output, as PACKAGES' `14-operations/run-from-checkout.md` states; the other verbs run from the source.

A declaration only: no status and no Case pointer.
