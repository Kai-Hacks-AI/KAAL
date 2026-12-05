# PLAN - PACKAGES carries a Skill through a declared build

## Intent

PLANS ([#3924](https://github.com/Kai-Hacks-AI/KAAL/pull/3924), block B5) needs a declared build to carry the Skill written in `13-source` into the shipped output at the path an Installer reads. Today the declared build ([REQ7](../../11-requirements/req7.md)) copies only compiled JavaScript, so `SKILL.md`, references and Case data never reach `dist`. This PLAN proposes that PACKAGES carry them. The Owner decided that `dist` is the tarball root, so the Skill lands at `dist/skills/<name>/`. Kai's model is that PACKAGES owns the layout of what it ships: Pick compiles into `dist`, Pack packs from `dist`, Ship ships that result and Confirm checks it. The Skill's place in `dist` is therefore PACKAGES's to fix, not the consumer's.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [G1](gaps/G1-skill-files-not-carried.md) | A declared build emits only compiled JavaScript into the shipped output. A consumer's Skill files in `13-source` are lost, or the consumer copies them by hand. | The declaration can name a Skill, a source folder and a name. Pick copies the non-TypeScript files unchanged into `dist` at `skills/<name>/`, compiles any TypeScript anywhere in the folder (scripts and libs alike) with the same build so the JavaScript lands beside its source in that folder, records the files in the receipt and its integrity, and refuses a missing source or a bad name. Pack packs `dist` unchanged. |
| [G2](gaps/G2-skill-evals-refused.md) | Pick refuses `skills/<name>/evals/` in the shipped selection, and the package standard says evaluation cases stay outside the tarball. | The `evals/` folder of a Skill, its definitions and fixtures, ships with the Skill. Evaluation results stay outside. |

New requirement [REQ10](../../11-requirements/req10.md) carries this, and [TC11](../../11-requirements/TC11-skill-carried-into-dist.test.mjs) verifies it. The path `skills/<name>/` follows the package layout PACKAGES already ships (its own Skill sits at `skills/kaal-packages/`) and is settled: the Owner chose `dist` as the tarball root. The declaration shape (a Skill entry with a source and a name beside the existing `kaalBuild` fields) is a DO decision, kept inside the public behavior above. BOOTS reads the fixed path at install and places the Skill under `.agents/skills/<name>`, and that belongs to BOOTS.

## Verification

The enduring Case TC11 (beside REQ10) verifies REQ10 through the installed command only. It and the change Cases TC12 and TC13 are executable and RED on the C7 collector until the DO closes G1. The change Case TC12 beside G1 (the gap file) tests the delta directly on the same kind of fixture and runs and reads no other Case. T8, T10 and the other Cases stay GREEN. PLANS reads TC11's Observer report for its block B5 as a consumer. No file stores a status.

## LASER

The Skill is the unit of portability and carries its own scripts, libraries and resources. The LASER convention (Owner, 2026-12-05) names the folders: `libs/` libraries, `assets/` resources, `scripts/` entry points, `evals/` evaluation definitions and fixtures, `references/` documentation, with `SKILL.md` as the entry point. They are optional. PACKAGES assembles whatever the source folder holds into `dist/skills/<name>/`, creates no empty folder and keeps no whitelist, so it competes with no Skill specification. No shared package-level runtime folder is needed. Evaluation results stay outside the Skill and the tarball. The consumer declares only the source folder and the name. This amendment is limited to what PACKAGES assembles: the BOOTS installation, GUIDES evaluation and the BOOTS rc.0 scope belong to their own Changes.

## Path and layout

`dist` is the tarball root, so `dist/skills/<name>/` is `skills/<name>/` in the tarball and `node_modules/<package>/skills/<name>/` after `npm install`. BOOTS reads that installed path. Any TypeScript in a Skill folder, scripts and libs alike, compiles with the package's declared build and the emitted JavaScript lands in the same `skills/<name>/` folder, beside its source's place and the carried files, so the folder is self-contained. No TypeScript source ships. This is to be confirmed with BOOTS C5, which names `dist/skills/<name>/` and `skills/<name>/`: they are the same place seen from the build and from the tarball.

## Duplicate Skill names

The first draft of REQ10 also refused a second Skill of the same name. That clause is removed because a declaration names exactly one Skill, so a duplicate cannot occur. If the DO's declaration shape allows several Skills in one package, the duplicate-name refusal comes back with it, with a Case, through a narrow amendment.

## Scope

PLAN only. The proposed path `skills/<name>/` is the one open choice for the Owner. It sits in REQ10 and TC11 only, so changing it is a one-line amendment. This PLAN adds no npm publication and no Ship or Confirm work.

## Package version identity (ownership only)

Owner decision, 2026-12-05: PACKAGES owns package version identity. A package delivers Capabilities, Agents, Skills and Exchanges, and they inherit the package's identity; versioning a single element on its own is deferred. Identity is SemVer plus a content digest, resolved from the package version, then the relevant Git SemVer tag, then `0.0.0`.

This Change records that ownership and does nothing more about it. It adds no gap, no Case, no digest, no derivation rule and no metadata. Those remain CTO decisions and belong to a later Change. The Skill assembly above is unchanged, and nothing in it limits a package to one Skill.
