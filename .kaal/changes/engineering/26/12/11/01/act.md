# ACT - Engineering CHG48: packages-tool.sh prints Pick and Pack in one shape

This retrospective covers [CHG48](../../../../../../../engineering/.kaal/02-changes/CHG48/plan.md): PLAN [#4908](https://github.com/Kai-Hacks-AI/KAAL/pull/4908) and DO [#4917](https://github.com/Kai-Hacks-AI/KAAL/pull/4917). `packages-tool.sh pick` and `pack` (both layouts) and the tool tarball step now print the bare report whichever shape PACKAGES emits (a `kaal-shares/result@1` with `detail.report`, or the bare report); anything else is printed byte for byte and the exit status is PACKAGES' own. TC637 is GREEN, 5/5 (2 of 5 before). The eight existing Case files that name `packages-tool` give the same counts before and after. No workflow changed and nothing is wired.

## Liked

- The one script that reaches PACKAGES absorbed the supplier's change, so four installed workflows needed no WIRE.
- A stub PACKAGES tool in a temporary checkout let the real script run against both shapes.

## Learned

- The unwrapping must go through a temporary file, not command substitution, or trailing bytes of unconforming output would change.

## Lacked

- No run against the real PACKAGES CHG26 output yet; TC637's stub follows the shape of PACKAGES' DO branch, and the PACKAGES block (BLK3) must be GREEN before its promotion.

## Longed For

Promotion before PACKAGES CHG25 and CHG26 reach main. The Owner decided the compatibility is temporary: the backlog item [retire-packages-old-output-support](../../../../../../../engineering/.kaal/01-backlog/retire-packages-old-output-support.md) removes the old interface and moves the consumers to the SHARES result contract before PACKAGES rc.0.

## Closed

The Change is closed on its collector `kaal/engineering/packages-output-shape`. Nothing is claimed about `main` before the promotion.
