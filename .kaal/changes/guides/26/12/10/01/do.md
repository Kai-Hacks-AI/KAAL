# DO - GUIDES `verify skill` is the standard row

The DO is on the CHG13 PLAN [#4622](https://github.com/Kai-Hacks-AI/KAAL/pull/4622), merged as [#4639](https://github.com/Kai-Hacks-AI/KAAL/pull/4639).

## What changed

- **Command.** `kaal-guides verify skill <location>...` judges each location and answers once: PASS when every one passes, FAIL with each diagnostic naming its location, ERROR when any location cannot be judged (it does not exist, or the rule suite did not run), usage ERROR for none. One location behaves exactly as before. The command reads no configuration and has no default location.
- **Requirement.** REQ4's text names "each location" and states that GUIDES knows no target; its guid is unchanged. TC50 is the permanent Case (several locations, no location, a `guides.conf` beside the working folder is ignored). TC12 and the REQ7 Cases are untouched.
- **Skill.** `references/skill-validity.md` states the usage; `SKILL.md` is unchanged, so no earlier evaluated digest of it moved.

## Verified

TC49 (GAP1) RED before (3 of 4 failing), GREEN after. With locked dependencies installed: `test:source` 22 pass, `test:changes` 29 pass, 1 todo (TC16), `test:releases` exit 0. `verify kaal-guides` GREEN on the DO. No workflow, WIRE, ruleset or Engineering file changed.
