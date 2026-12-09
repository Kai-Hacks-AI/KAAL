# ACT - HOSTS CHG23: HOSTS reports what npmjs shows publicly and what a stage publish returns

This retrospective covers [CHG23](../../../../../../../packages/kaal-hosts/02-changes/CHG23/plan.md): PLAN [#4567](https://github.com/Kai-Hacks-AI/KAAL/pull/4567) and DO [#4570](https://github.com/Kai-Hacks-AI/KAAL/pull/4570). `viewPackage` also reports per version `stub`, the publisher name, `trustedPublisher`, `approver` and `attestations` (the address and the provenance predicate type), exactly as the package document states them, `null` when not stated. `stagePublish` returns the stage id, the tarball's own name and version, the tag, the sha512 HOSTS hashed and the raw output, on success and on refusal. TC87 and TC88 turned GREEN; TC89 proves REQ19.

## Liked

- The shapes were settled from real public packuments recorded as fixtures (khai-cvi, kaal-hosts, sigstore), not from memory or a fake.
- "Not stated" stays `null` and never becomes `false`, so a missing trusted publisher is never read as "not configured".

## Learned

- The first PLAN read the staged queue and the trusted-publisher configuration through the authenticated npm CLI. The Owner rules out credentials, and both answer 401 publicly, so the PLAN was reworked before any DO.
- I first read `approver` from two places and `attestations` as a boolean; the recorded documents showed `approver` only inside `_npmUser`, and the CPO required the real `dist.attestations` shape.

## Lacked

- The stage id is read only from npm's line `staged with id <uuid>`, recorded from one real run; no other output shape is recorded.
- The trusted-publisher configuration itself is not observable by HOSTS; staging success shows only that npmjs accepted the identity for that operation.

## Longed For

- Confirm comparing these observations with the authorized release, and a staging receipt kept by the workflow independently of Confirm (not a HOSTS matter).

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no version, tag, staging or publication is given here.
