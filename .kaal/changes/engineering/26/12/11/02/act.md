# ACT - Engineering CHG46: GitHub has one home in Engineering, legacy is in legacy

This retrospective covers [CHG46](../../../../../../../engineering/.kaal/02-changes/CHG46/plan.md): PLAN [#4894](https://github.com/Kai-Hacks-AI/KAAL/pull/4894), amendments [#4900](https://github.com/Kai-Hacks-AI/KAAL/pull/4900) and [#4906](https://github.com/Kai-Hacks-AI/KAAL/pull/4906), and DO [#4916](https://github.com/Kai-Hacks-AI/KAAL/pull/4916). The workflow sources, standard, Cases, conf sources and the ruleset now live in `engineering/13-source/github/{workflows,scripts,config,rulesets}` (Option B); the 14 legacy files are in `legacy/engineering-github/`. The six shared scripts are copied to the new home and kept byte-identical at the old path for the four installed workflows. TC634, TC635 and TC636 are GREEN, 8/8 (0/8 before the DO). The 40 earlier Case files follow the move by path constants only: 171 individual results are identical before and after, test by test. Nothing is wired: `.github` is untouched, no ruleset or required check changed.

## Liked

- The per-test before/after comparison made a mechanical move of 40 Case files reviewable without reading each edit.
- Keeping the six scripts at the old path meant no state of the collector breaks an installed workflow.

## Learned

- `git checkout -B <other>` carries staged changes: a later `git add -A` swallowed the move into an amendment PR; repaired by a fast-forward tree commit. Check `git status` before switching branches.
- A Case that guards a path must say what ends a path name (TC634's legacy regex had to stop on a letter, digit, underscore or hyphen), and a guard against reaching into `engineering/` has to name the data reaches it allows.

## Lacked

- Eight Case files fail before and after for their own reasons (CHG3, 4, 12, 14, 17, 21, 26 GAP1 and CHG39 TC621, RED by plan); the estate is not clean, and CHG46 does not claim it is.
- The five data and source reaches into `engineering/` (`publishing.json`, `engineering/.kaal/ci/`, `dependency-review.json`, `engineering.conf`, the workflow sources) are allowed by GAP3 and need their own Change.

## Longed For

Promotion, then W1 (the six scripts into `.github/scripts/`, one WIRE) with the Owner's own go, then W2 to W5 one WIRE per installed workflow, then the follow-up Change that retires the six old copies and the empty `engineering/.kaal/wiring`. The CHG39 WIREs copy from the new home after W1.

## Reconciled

CHG48 reached main first and took ACT number 26/12/11/01; this retrospective moved to 26/12/11/02. The new-home copy of `packages-tool.sh` was brought to CHG48's version so it stays byte-identical to the old path (TC635).

## Closed

The Change is closed on its collector `kaal/engineering/github-home`. Nothing is claimed about `main` before the promotion.
