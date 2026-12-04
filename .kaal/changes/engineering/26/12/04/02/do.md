# DO - Pick to dist and Pack

Implements the Pick and Pack portion of the [delivery PLAN](../../../../../../../packages/kaal-packages/02-changes/C1/plan.md).

- `dist/` is the package tree materialized by Pick from the declared npm source package. Pick returns its location in a fresh delivery workspace.
- The sibling `pick.json` receipt carries package identity, selected paths and file digests, and the selected-content integrity. Pack reads the receipt and verifies the associated tree. Pack records the running PACKAGES version and the integrity of the supplied installation tarball after checking its contents against the running installation.
- Pack still accepts previously issued receipts with a sibling `content/` directory.

The executable Cases live with the PACKAGES requirements. This DO accepts npm-ready runtime files. TypeScript emission is a [separate prerequisite](../../../../../../../packages/kaal-packages/02-changes/C1/blocks/B4-typescript-emission.md) for a TypeScript source package. Ship and Confirm are separate DO work.
