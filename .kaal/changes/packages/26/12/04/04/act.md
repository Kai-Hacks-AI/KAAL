# ACT - PACKAGES requirement Cases use only the public interface

This retrospective covers [PACKAGES C5](../../../../../../../packages/kaal-packages/02-changes/C5/plan.md): the PLAN [#3885](https://github.com/Kai-Hacks-AI/KAAL/pull/3885), its amendment [#3895](https://github.com/Kai-Hacks-AI/KAAL/pull/3895) and the DO [#3892](https://github.com/Kai-Hacks-AI/KAAL/pull/3892).

## Liked

The CPO reviews caught the same flaw twice in different clothes. T8 first edited the installed package, then rewrote a tarball before installing it. Both depended on the package layout. The fix was a public input, not a cleverer test.

## Learned

- A Case that needs an invalid input needs a public way to supply it. PACKAGES now takes `pick --compiler <directory>`: the whole build toolchain, with every pinned bundled package checked at its own pin and refused when missing or at another version.
- T6 reads the compiler identity from the Pick receipt and compares it with what `npm ls` lists, so it uses only documented outputs.
- Define the contract for all its parts at once. The first amendment named the compiler only, and the typings part had to be added in two further rounds.

## Lacked

A scan that finds layout-dependent Cases. Public-interface testing is Skill guidance, so review is the only check. The C6 negative typings Case waits for this Change to reach the C6 line.

## Longed For

Promote C5, then let C6 extend the same toolchain input with `@types/node`, which covers the typings negatives with no new interface.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
