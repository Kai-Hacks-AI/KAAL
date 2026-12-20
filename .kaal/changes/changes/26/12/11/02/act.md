# ACT - kaal-changes: the second standard change, `sync`

This retrospective covers [CHANGES CHG13](../../../../../../../packages/kaal-changes/02-changes/CHG13/plan.md): the PLAN [#4847](https://github.com/Kai-Hacks-AI/KAAL/pull/4847) carried onto a fresh collector as [#4853](https://github.com/Kai-Hacks-AI/KAAL/pull/4853), its amendment 1 [#4860](https://github.com/Kai-Hacks-AI/KAAL/pull/4860) and the DO [#4865](https://github.com/Kai-Hacks-AI/KAAL/pull/4865).

## Liked

The template is the mirror of `wire` and says so in one rule: every path a SYNC changes must end up exactly as on main, and a removal is main's only when the common ancestor held the path. Main is the only authority, so no governed space and no `changes.conf` are needed. The real case that started it, [#4844](https://github.com/Kai-Hacks-AI/KAAL/pull/4844), is a Test Case: a command document and a requirements index combined from both sides fail the verifier and name both paths.

## Learned

- SYNC first, change second (Kai): on a conflict the SYNC takes main's version and the collector's own content comes back as a normal change with its own review. Combining both sides is neither.
- Ending up as main is not enough for a removal. Independent collector work looks the same as an incoming deletion unless a fourth tree, the common ancestor, tells them apart; without it a removal is UNKNOWN, never PASS.
- A merge of main into a collector also carries main's `.github` paths and meets the `route` check. Cutting a fresh collector from main and carrying the approved content onto it worked for CHG12, CHG11 and this Change; do it before the second collector goes stale, and wait for the first promotion when two Changes touch the same files.

## Lacked

How a consumer finds the common ancestor from Git, and the route that binds a SYNC to `standard:sync`, are not decided here (CTO, Engineering, RELEASES). Until then a SYNC that brings paths outside the route stays blocked. Conformance is not an authorization.

## Longed For

Promote CHG13, then Engineering wires the SYNC route with the three trees and the ancestor. A required check is a ruleset and needs the Owner's go.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-standard-sync`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
