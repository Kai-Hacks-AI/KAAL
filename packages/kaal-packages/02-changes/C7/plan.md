# PLAN - PACKAGES carries a Skill through a declared build

## Intent

PLANS ([#3924](https://github.com/Kai-Hacks-AI/KAAL/pull/3924), block B5) needs a declared build to carry the Skill written in `13-source` into the shipped output at the path an Installer reads. Today the declared build ([REQ7](../../11-requirements/req7.md)) copies only compiled JavaScript, so `SKILL.md`, references and Case data never reach `dist`. This PLAN proposes that PACKAGES carry them. Where in `dist` the Skill lands is the Owner's decision. Kai's model is that PACKAGES owns the layout of what it ships: Pick compiles into `dist`, Pack packs from `dist`, Ship ships that result and Confirm checks it. The Skill's place in `dist` is therefore PACKAGES's to fix, not the consumer's.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [G1](gaps/G1-skill-files-not-carried.md) | A declared build emits only compiled JavaScript into the shipped output. A consumer's Skill files in `13-source` are lost, or the consumer copies them by hand. | The declaration can name a Skill, a source folder and a name. Pick copies the folder unchanged into `dist` at `skills/<name>/`, records the files in the receipt and its integrity, and refuses a missing source, a bad name or a duplicate name. Pack packs `dist` unchanged. |

New requirement [REQ10](../../11-requirements/req10.md) carries this, and [T11](../../11-requirements/T11-declared-build-carries-files.md) verifies it. The path `skills/<name>/` follows the package layout PACKAGES already ships (its own Skill sits at `skills/kaal-packages/`) and is proposed for the Owner's review. The declaration shape (a Skill entry with a source and a name beside the existing `kaalBuild` fields) is a DO decision, kept inside the public behavior above. BOOTS reads the fixed path at install and places the Skill under `.agents/skills/<name>`, and that belongs to BOOTS.

## Verification

The enduring Case T11 verifies REQ10 through the installed command only. The change Case beside G1 tests the delta directly on the same kind of fixture and runs and reads no other Case. T8, T10 and the other Cases stay GREEN. PLANS reads T11's Observer report for its block B5 as a consumer. No file stores a status.

## Scope

PLAN only. The proposed path `skills/<name>/` is the one open choice for the Owner. It sits in REQ10 and T11 only, so changing it is a one-line amendment. This PLAN adds no npm publication and no Ship or Confirm work.
