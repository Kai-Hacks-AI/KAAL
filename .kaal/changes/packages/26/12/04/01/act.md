# ACT - Declared TypeScript builds in PACKAGES Pick

This retrospective covers [PACKAGES C2](../../../../../../../packages/kaal-packages/02-changes/C2/plan.md), delivered in [#3819](https://github.com/Kai-Hacks-AI/KAAL/pull/3819). It supplies [TESTS B1](https://github.com/Kai-Hacks-AI/KAAL/pull/3807).

## Liked

T8 started RED on the Pick and Pack baseline because the declared JavaScript entry point did not exist, so the Case showed the gap before the DO closed it. The offline fixture build was repeatable: two clean builds matched, and the installed JavaScript ran with a sibling import. The consumer review caught early that TESTS should declare its build and not supply a compiler, and the DO followed that ownership.

## Learned

- The consumer declares its need and the supplier owns the tooling. PACKAGES pins and bundles TypeScript 5.9.3, verifies the version that runs, and records it in the Pick receipt. The consumer supplies only the declaration and its build inputs.
- Pick keeps the existing copy behavior when no build is declared. The peer run rebuilt PACKAGES offline, matched its own archive byte for byte and kept the existing TESTS archive digest, so the build path did not disturb the npm-ready path.
- The peer run exercised only npm-ready inputs. The declared-build path is verified by T8 alone.

## Lacked

A real consumer build. TESTS does not yet declare `kaalBuild`, so the declared-build path has run against a fixture and not against real TESTS source. Ship and Confirm do not exist yet, and nothing in this Change is on `main`.

## Longed For

Verify the T8 Case against `main` after the promotion, which is when B1 counts as satisfied for TESTS. Then challenge the real TESTS source once it declares a build, and continue with Ship.

## Closed

The Change is closed on its collector. What `main` teaches after the promotion is not claimed here. No npmjs publication, ruleset, WIRE or migration of other packages was done or implied.
