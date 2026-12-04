# DO - Pick to dist and Pack

Implements the Pick and Pack portion of the [delivery PLAN](../../../../../../../packages/kaal-packages/02-changes/C1/plan.md).

- `dist/` is the package tree materialized by Pick from the declared npm source package. Pick returns its location in a fresh delivery workspace.
- The sibling `pick.json` receipt carries package identity, selected paths and file digests, and the selected-content integrity. Pack reads the receipt and verifies the associated tree. Pack records the running PACKAGES version and the integrity of the supplied installation tarball after checking its contents against the running installation.
- Pack still accepts previously issued receipts with a sibling `content/` directory.

Node 24.22.3 and npm 11.19.1: two clean workspaces with the promoted TESTS source yielded identical Pick and Pack digests. The tarball matched the prior TESTS artifact, installed offline and ran one fixture test. Missing or changed handoff content and a mismatched tool archive were rejected. The independent-install and Pick/Pack regression case passed.

The trial uses the current npm-ready TESTS source as a packaging fixture. The observer changes and their execution evidence remain in TESTS. Ship and Confirm are separate DO work.
