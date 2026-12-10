# ACT - kaal-releases CHG4: the three test scopes `verify releases` runs

This retrospective covers [CHG4](../../../../../../../packages/kaal-releases/02-changes/CHG4/plan.md): the PLAN [#4599](https://github.com/Kai-Hacks-AI/KAAL/pull/4599) and the DO [#4602](https://github.com/Kai-Hacks-AI/KAAL/pull/4602), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

A follow-up Change, raised at Engineering's request, kept CHG3's approved PLAN closed and kept the eval (RH1) unblocked. The Owner's condition (completeness proven by execution, not by script text) gave a sharper Case than the PLAN had asked for.

## Learned

- A Case that proves what the scripts select cannot run the scripts for real: `test:source` would run the Case itself. Running the real scripts with a name pattern that matches no test makes each one select and list its files without running a test body, so the evidence is the scripts' actual selection and there is no recursion.
- The per-package runner bridge is copied, not shared (HOSTS, GUIDES, now RELEASES). Three copies is the point where a shared home becomes a real question.
- `test:changes` stays RED while CHG3's gap Case TC6 is RED by design; the debt marker of the approved CHG3 PLAN, not a waiver, is what keeps that honest.

## Lacked

- A shared runner owned by PACKAGES or Engineering instead of one copy per package.
- The CHG4 debt marker in the approved `plan.md` still names TC8, now GREEN; it dies with the Change.

## Longed For

One shared scope runner, so a package declares its three scripts and nothing more.

## Closed

CHG4 is closed. No WIRE, ruleset, tag or publication was done or implied.
