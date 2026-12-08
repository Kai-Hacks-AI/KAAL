# ACT - A declared build can carry a Skill that holds all its TypeScript (CHG18)

This retrospective covers the PLAN [#4257](https://github.com/Kai-Hacks-AI/KAAL/pull/4257) and the DO [#4267](https://github.com/Kai-Hacks-AI/KAAL/pull/4267) on the collector `kaal/engineering/kaal-packages-chg18`. It follows Kai's rule (12-07) that a Skill has its scripts, that the `bin` in `skills/<name>/scripts/` is correct, and that compilation is part of Pick with no separate build step.

## Liked

The change is small and stays inside Pick. A declared build with a `skill` may now have no project-level TypeScript at all: Pick treats "no inputs" (TS18003) as "the project emits nothing" only when a Skill is declared, assembles the Skill, and still demands runnable JavaScript. TC37 (the change Case) went from RED to GREEN, and REQ10 got its enduring target Case TC38, which runs Pick, Pack, install and the bin in the Skill end to end. The CPO's condition, preserved refusal guards, is checked in the same Cases: a build that emits nothing and a Skill folder that already exists still yield no receipt.

## Learned

- Compiling a Skill-only package needed no new verb or flag; the existing declaration already says enough.
- The end-to-end Case is what proves the guards stay: unit-level reasoning about TS18003 alone would not have shown that the "nothing emitted" refusal survives.
- The CI check "KAAL tests - verify packages" shows 5 UNKNOWN Cases because the observer cannot import the SHARES library there (Engineering CHG5). It is non-required and not caused by this Change.

## Lacked

- Promotion to main. SHARES (CHG4), BOOTS (CHG10) and GUARDS need the Skill-only build on main before they can move their `bin` into the Skill.
- Integrated evidence on main. The whole suite on Node 24 on this collector is 63 tests, 59 pass, 0 fail, 4 skipped: `/mnt/project-files/packages/chg8/full-suite-chg18-do-2026-12-07.txt`. It needs to run again after promotion.

## Longed For

Promotion of this collector, then the suppliers' Skill-only builds, and the distribution standard (CHG19) judging where a single-Skill package keeps its content.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs publication, ruleset or WIRE was done.
