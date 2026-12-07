# PLAN - CHG19, the distribution standard: a single-Skill package carries its content inside the Skill

## Intent

The Owner set a product principle (12-07): a package that delivers a single Skill contains all its distributed capability-specific content inside that Skill, and only essential package metadata and distribution files sit outside it. It is a distribution standard, not a source-layout standard. PACKAGES owns the standard and the Cases and Controls that uphold it, with the TESTS and CONTROLS machinery. Today nothing judges it: Pick selects what the package declares, so a package that keeps its command in a package-level runtime folder beside its Skill (for example `dist/cli.js`) reads ready-to-pack.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-single-skill-distribution.md) | Pick does not judge where a single-Skill package keeps its content. | Pick reports, for a package that delivers exactly one Skill, which selected files lie outside the Skill and are not essential package metadata. The report names each path, and states nothing about a package without a Skill or with several. |
| [GAP2](gaps/GAP2-bundled-dependency-in-the-skill.md) | A dependency the package bundles is placed at the package level, outside the Skill. A Skill copied alone cannot resolve it. | For a single-Skill package, a bundled dependency the Skill imports is placed inside the Skill (`skills/<name>/node_modules/`), so the Skill copied alone runs. |

The change Cases [TC39](gaps/GAP1-single-skill-distribution.case.test.mjs) and [TC40](gaps/GAP2-bundled-dependency-in-the-skill.case.test.mjs) test the delta through `pick`, `pack`, install and run with small fixtures. They are executable and RED until the DO. REQ17 is new and has no Case of its own yet: the DO promotes a target Case for it.

GAP2 answers a need from GUARDS (CHG2, BLK2, #4259): the CPO wants a Skill that runs when copied alone, so bundled dependencies such as SHARES travel inside the Skill. npm's own bundling places dependencies only at the package level, so the DO must make Pick assemble them inside the Skill and Pack carry them. How is the DO's decision. The Case is the PACKAGES side that GUARDS reads.

## Scope and decisions

PLAN only. A single Skill is a `skills/<name>/` folder with a `SKILL.md` in the selection. Outside the Skill, a file is essential when it is `package.json`, the identity PACKAGES writes, a README or licence file, or the package-root `AGENTS.md`. Anything else outside is reported, including a dependency the package bundles, which belongs inside the Skill (GAP2). The DO decides the report's shape.

Owner decisions (12-07 review) folded in:

1. **Detect first, prevent later.** The finding is reported in the Pick report and does not change the verdict. Making it a gate is a later decision. PACKAGES owns the standard and defines its Cases and Controls, TESTS and CONTROLS provide the machinery, Engineering wires. The Case encodes the report-only behaviour.
2. **`AGENTS.md`.** A package-root `AGENTS.md` is explicitly desired distribution metadata, so it is essential and not reported. TC39 now includes it in the fixture. How GUIDES addresses the nearest `AGENTS.md`, and any Cases CORE defines for its own requirements, are not part of this Change.
3. **Several Skills.** A multi-Skill package must have a reason to coexist, and genuinely shared assets may sit alongside its Skills. This Change prescribes no shared folder layout and no declaration mechanism before a real example exists. Pick says nothing about such packages.
4. **Controls.** The Pick report is the evidence. No TESTS or CONTROLS Change is opened.

No publication, WIRE, permission or ruleset change.
