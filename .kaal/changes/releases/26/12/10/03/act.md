# ACT - kaal-releases CHG8: the command ships inside the Skill

This retrospective covers [CHG8](../../../../../../../packages/kaal-releases/02-changes/CHG8/plan.md): the PLAN [#4680](https://github.com/Kai-Hacks-AI/KAAL/pull/4680) and the DO [#4689](https://github.com/Kai-Hacks-AI/KAAL/pull/4689), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

The CPO's two conditions made the evidence stronger than the PLAN first asked: a structural Case became a Case that runs the built Skill alone, and then a Case that places nothing itself. Pick now reports nothing outside the Skill, and the command extracted alone from the real tarball answers.

## Learned

- A structural Case (bin path, source place) does not show that a relocated command works. The function check that exposed the difference was running the built Skill folder in an empty place from another working directory.
- The bundled dependency has to be inside the Skill as built. A Case that places it only proves the Case. The package's declared build placing it makes the Case honest, and Pick doing the same for the shipped tarball is the separate witness.
- Moving a command touches every Case that calls it, including Cases of closed Changes. A path-only correction on touch, with assertions unchanged, kept that small.
- A delivery with no path answers UNKNOWN, while a call with missing flags is misuse (ERROR); the first draft of the Case mixed them up and the real command corrected it.

## Lacked

- One place that states the built layout (`dist/skills/<name>/...`) so each package's Cases do not each spell the path.
- The CHG8 debt marker in the approved `plan.md` still names TC15, now GREEN; it dies with the Change.
- `prepare releases` stays red on CI until Engineering's workflow installs the package's own dependencies before Pick; it is not part of this Change.

## Longed For

A shared fixture that gives a Case the built Skill folder, so a package states its command's place once.

## Closed

CHG8 is closed. No WIRE, ruleset, tag or publication was done or implied. CHG5 (release status) remains separate and parked on CHANGES defining the `release:` pointer and delivery verdict.
