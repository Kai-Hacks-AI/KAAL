# PLAN — KAAL PACKAGES owns package delivery

## Intent

Point KAAL PACKAGES at a target package and use one delivery process for KAAL packages. Each target provides its source and declares its release contents. PACKAGES owns Pick, Pack, Ship and Confirm. The consumer provides destination and protection policy. Release Management authorizes delivery.

## Change

The [bootstrap](https://github.com/Kai-Hacks-AI/KAAL/pull/3800) demonstrated a temporary Pick handoff, packing and clean offline installation. [Ship guidance](https://github.com/Kai-Hacks-AI/KAAL/pull/3802) already defines the checks before publishing. The target contract makes `dist/` the explicit handoff and carries the identity of the verified artifact through delivery and confirmation.

| Step | Contract |
| --- | --- |
| Pick | Take the target package source and materialize its declared release contents into a repeatable `dist/`. Record the source revision and content digest. |
| Pack | Consume the successful Pick result and pack its verified `dist/` into one npm tarball. Record package name, version, tarball integrity and the exact installed PACKAGES revision. Refuse a missing or changed handoff. |
| Ship | Deliver that exact tarball under the consumer's policy. Require verified artifact identity, Release Management authorization, a confirmed destination and mechanism, and confirmed protections. Stop and report an unresolved prerequisite. |
| Confirm | Check the destination for the expected package name, version and tarball integrity, including the configured dist-tag when applicable. Record the observed result. A missing version or a mismatched artifact leaves delivery unconfirmed. |

## Verified by

- **B1 — repeatable Pick.** Run the same installed PACKAGES release against the same TESTS source revision in two clean Node 24 workspaces. Record the source revision, exact PACKAGES revision and installed tarball integrity, Node version and both `dist/` content digests. Both runs must succeed and the digests must match. Pick derives the outputs from source without a preassembled `dist/`.
- **B2 — Pack from dist.** Pack the successful Pick output and record the exact PACKAGES tool identity and output tarball integrity. In a separate attempt, change a selected file after Pick and verify that Pack refuses the handoff.
- **Ship and Confirm.** Rehearse delivery of the recorded tarball to an authorized trial destination. Verify that Ship stops when a prerequisite is unresolved and that Confirm reports success only after observing the expected version and exact artifact integrity. A missing or mismatched artifact must leave the trial unconfirmed. Carry the Pack integrity through the trial record.

## Validated by

Owner review of the ownership boundary, four-step contract and acceptance evidence. TESTS is the first package used to prove the shared machinery. [TESTS #3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807) remains one blocked observer PLAN. B1 and B2 are supplier prerequisites. Launch requires execution of the planned observer tests.

## Scope

This PR records the PLAN. The CTO owns implementation design. A live npmjs release requires separate Release Management authorization.
