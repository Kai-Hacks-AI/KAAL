# ACT - kaal-plans CHG12, the PLANS command lives in the Skill

This retrospective covers [PLANS CHG12](../../../../../../../packages/kaal-plans/02-changes/CHG12/plan.md): the PLAN [#5035](https://github.com/Kai-Hacks-AI/KAAL/pull/5035) and the DO [#5041](https://github.com/Kai-Hacks-AI/KAAL/pull/5041). The Skill source is `13-source/skills/kaal-plans/` with `SKILL.md`, `references/` and the command in `scripts/`; `bin` names the command built beside the Skill and `files` lists `AGENTS.md` and `skills/kaal-plans/`. GAP1 and its change Case TC46 were kept through the DO and retire here, their history in the PRs above.

## Liked

CHANGES and GUIDES already had the shape, so PLANS invented nothing: the DO was a move, four manifest fields and one paragraph of `AGENTS.md`, with the command's code untouched. A packed tarball, installed in a fresh consumer, ran the command from the Skill folder.

## Learned

- The order of rc.0 gaps follows what each one needs: `verify self` runs Cases shipped beside the command, so the command had to be in the Skill first. Reorder a list when a dependency shows, and say so.
- A PLAN that moves a file amends only the paths the Cases read; no assertion changed, and the same 61 Cases passed on the base before the PLAN.

## Lacked

`verify self` and `verify standard` are not there yet, and no Case ships inside the Skill. That Pick and Pack deliver the Skill is PACKAGES' to report; nothing here claims it. The RH2 scorer still reads the old interface and the eval pin is held by the CPO until the remaining rc.0 gaps are on main. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4).

## Longed For

`verify self` and `verify standard` (next PLAN), the readiness record, `verify <plan.md>` and plans found by `kind: plan`, the `02-plans` folder in the layout and gaps moved out of PLANS; then the scorer reconciled, the eval re-pinned and a run authorized by the Owner.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
