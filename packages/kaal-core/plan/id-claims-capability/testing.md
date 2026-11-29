# Id claims for ids unique per capability: Testing

The planned outer tests live in `packages/kaal-core/test/plan/id-claims-capability.test.mjs`. Each title names the contracts it checks. They are immutable to DO and CHECK. The DO turns them GREEN and adds them to Core's `npm test`.

They call `judgeIdClaims`, `nextClaim`, `claimIndex` and `idClaimLane` from `kaal-core/id-claims` with data only. The capabilities, kinds and numbers are fixtures.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T1879: a per-capability claim in a file named `<capability>-<kind>-<id>.json` passes, and a name that lacks the capability, disagrees with the content, or a claim by a capability that has not adopted is a `mismatch` | core/F141, core/F142, core/A72 | Requirements |
| core/T1880: two capabilities may claim the same number of a per-capability kind, and one capability claiming it twice is a `duplicate` | core/F141, core/F143, core/A72 | Requirements |
| core/T1881: a use of a per-capability kind passes when its capability claimed it, is `unclaimed` with no claim and when only another capability claimed it, a record added below the capability's first claimable number is `below-start`, an existing one passes, and a capability that has not adopted is not judged | core/F142, core/F143, core/N35, core/A72 | Requirements |
| core/T1882: `nextClaim` with a capability gives one above that capability's highest claim of a per-capability kind or its first claimable number, is null with a reason without a capability or for one that has not adopted, and is unchanged for a shared kind | core/F144, core/N35, core/A73 | Requirements |
| core/T1883: `claimIndex` gives a capability's claimed ids by kind in ascending order, ignores other capabilities, does not depend on order and is null with a reason for a claim it cannot read | core/F145, core/N35, core/A73 | Requirements |
| core/T1884: `idClaimLane(folder, "capability")` gives an add-only row for the folder whose name pattern admits exactly `<capability>-<kind>-<id>.json` with the whole name as the key, and no file name matches both it and the shared row | core/F146, core/A74 | Requirements |

## RED evidence

Run with `npm run build -w kaal-core && node --test packages/kaal-core/test/plan/id-claims-capability.test.mjs`, outside Core's `npm test` until the DO. At `core/C218` all six are RED against the base, because `kaal-core/id-claims` has no `claimIndex`, no per-capability judgment and no per-capability row.
