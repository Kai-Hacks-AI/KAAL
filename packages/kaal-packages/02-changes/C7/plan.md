# PLAN - PACKAGES carries non-TypeScript files through a declared build

## Intent

PLANS ([#3924](https://github.com/Kai-Hacks-AI/KAAL/pull/3924), block B5) needs a declared build to carry the Skill written in `13-source` into the shipped output at the path an Installer reads. Today the declared build ([REQ7](../../11-requirements/req7.md)) copies only compiled JavaScript, so `SKILL.md`, references and Case data never reach `dist`. This PLAN proposes that PACKAGES carry them. Where in `dist` the Skill lands is the Owner's decision. The design keeps it out of PACKAGES: the consumer declares the destination, so PACKAGES holds no Skill layout.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [G1](gaps/G1-skill-files-not-carried.md) | A declared build emits only compiled JavaScript into the shipped output. A consumer's Skill files in `13-source` are lost, or the consumer copies them by hand. | The declaration can name source folders of non-TypeScript files and their destinations in the shipped output. Pick copies them unchanged, records them in the receipt and its integrity, and refuses a missing source or a destination outside the output. |

New requirement [REQ10](../../11-requirements/req10.md) carries this, and [T11](../../11-requirements/T11-declared-build-carries-files.md) verifies it. The declaration shape (a list of source and destination pairs beside the existing `kaalBuild` fields) is a DO decision, kept inside the public behavior above.

## Verification

The enduring Case T11 verifies REQ10 through the installed command only. The change Case beside G1 tests the delta directly on the same kind of fixture and runs and reads no other Case. T8, T10 and the other Cases stay GREEN. PLANS reads T11's Observer report for its block B5 as a consumer. No file stores a status.

## Scope

PLAN only. No destination is fixed here, so the Owner's choice of where the Skill lands needs no PLAN change: it is the `to` that PLANS declares. This PLAN adds no npm publication and no Ship or Confirm work.
