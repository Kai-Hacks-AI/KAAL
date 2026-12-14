# ACT - kaal-releases CHG13: the first route config of a folder rides `wire/*`

This retrospective covers [CHG13](../../../../../../../packages/kaal-releases/02-changes/CHG13/plan.md): the PLAN [#5074](https://github.com/Kai-Hacks-AI/KAAL/pull/5074) and the DO [#5085](https://github.com/Kai-Hacks-AI/KAAL/pull/5085), both on main. Evidence stays in the Cases and the DO record, not in this file.

## Liked

Engineering reproduced the refusal against main, and Kai's decision on the card was one sentence, so the PLAN could state the exception exactly: only the config file, only when it is not on main and nothing governs it, only the hop `wire/* -> main`. The CPO's boundary (an ancestor-governed folder is judged by that ancestor) was already in the PLAN and became an explicit guard Case.

## Learned

- An exemption is safest when it is stated by what it does not reach: an existing config still governs its own file, another file of the folder is not exempt, a collector is not a destination, an ancestor still judges. Each is a Case.
- Whether a config is "first" is a fact about main (the file is not there), which the command already reads; no Git was needed.

## Lacked

The step name `wire/*` is a constant in the command (Owner decision recorded in the PLAN); letting a config name its own first-config route would be a later Change. The content of a first config is not judged here; Engineering validates it in the WIRE that delivers it, with the Owner's go.

## Longed For

A way for a folder to declare, before it has a config, which route its first config rides.

## Closed

CHG13 is closed. The debt marker in the approved `plan.md` names TC32, now GREEN; it dies with the Change. No WIRE, ruleset, tag or publication.
