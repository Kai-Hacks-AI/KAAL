---
id: RV1
guid: 903a2d49-8fa0-4603-98b4-6c8fec239156
status: observed
---

# RV1 - Supplier readiness is not consumer success

An observed learning, not a standard. It carries no requirement, Case or rule.

## What happened

While planning kaal-tests rc0 ([#3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807)), each need on another capability became a block with a Case beside it. Two of those Cases asked for kaal-tests' own output, not for the supplier's capability:

- The B4 Case looked for recorded eval runs inside kaal-tests, which is kaal-tests' own eval of its own Skill.
- The B1 Case required `packages/kaal-tests/dist` and a build record of kaal-tests, which is kaal-tests' own build.

Those Cases could only turn GREEN after kaal-tests had done its own work, and kaal-tests could only start that work once the blocks were GREEN. The two would have waited on each other.

## The learning

A block tests the availability of an external prerequisite: the supplier can do the thing, shown on the supplier's own fixture. A gap tests the intended change within the capability itself: kaal-tests' own eval and kaal-tests' own `dist` belong to its gaps and target Cases (G9, `NFR6`, G10).

This applies to any capability that states needs on others.

## Evidence

- B4 Case narrowed to the method on a fixture, with the real eval left to G10: commit `49753f0` on #3807, after the consumer review of GUIDES [#3813](https://github.com/Kai-Hacks-AI/KAAL/pull/3813#issuecomment-7410467157).
- B1 Case narrowed to the supplier's capability, with kaal-tests' own `dist` left to `NFR6` and G9: commit `c4d0bbe` on #3807, after the consumer review of PACKAGES [#3819](https://github.com/Kai-Hacks-AI/KAAL/pull/3819#issuecomment-7411468127).
- The consumer no longer supplies the compiler: commit `a276902`, with [the correction on #3819](https://github.com/Kai-Hacks-AI/KAAL/pull/3819#issuecomment-7411793053).

Whether this becomes a requirement, a control or a new Change is a separate product decision.
