---
id: GAP5
guid: e6904442-dbdb-4db8-a4b8-5ce949b182bd
---

# GAP5 - a branch name of the wrong depth gets no protection and nothing refuses it

**Current (main):** the shapes are `kaal/<capability>/<name>`, `hotfix/<name>`, `wire/<name>` and `plan/<name>`, but only `31 - wiring names` refuses a wrong shape (for `wire/`). A `**` in a ruleset pattern covers one level only, so `hotfix/x/y` is matched by no ruleset at all, `plan/x` by none, and the real collector shape `kaal/engineering/x` is matched only by `old integration` (`10 - integrating` has `kaal/**` and matches `kaal/x`, not `kaal/<capability>/<name>`).

**Target:** for each family a naming ruleset refuses the creation of every name that is not of its shape (too shallow, too deep; the capability name itself is not judged by a ruleset, the workflow judge catches a stray capability), and every name of the shape is matched by the protection ruleset of its family. `plan/<name>` has a protection ruleset of its own (`00 - planning`), and the numbering follows the flow: 00 planning, 10 developing (reserved), 20 collecting, 30 wiring, 40 hotfixing, 50 promoting, 60 publishing, each with its names rule at x1. The patterns are checked against what GitHub really matched, so no rule rests on an assumption about `**`.

A declaration only: no status and no Test Case pointer.
