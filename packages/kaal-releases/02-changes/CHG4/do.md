# DO CHG4 - kaal-releases runs its own Cases in the three scopes

Delivered as planned: `test:source`, `test:changes` and `test:releases` in `package.json`, run by the runners HOSTS and GUIDES keep (`02-changes/CHG4/blocks/`: one `discover.ts`, three thin runners, names adapted only; the same temporary bridge), and REQ4 with its permanent Case TC9. No command behaviour changed.

The Owner's condition on #4599 is met by TC9: it runs the three real scripts with a name pattern that matches no test (so each selects and lists its files and runs no test body, hence no recursion) and proves that, together, they select exactly the files plain `node --test` discovers, each once, with every file under `02-changes/` in `test:changes`, under `02-releases/` in `test:releases` and the rest in `test:source`. It reads the files the scripts actually select, not the scripts' text.

The change Case TC8 (GAP1) is GREEN; the INTERIM debt marker in the approved `plan.md` still names it and dies with the Change at its ACT. Locally `test:source` and `test:releases` pass; `test:changes` fails only on CHG3's gap Case TC6, RED by design until the CHG3 DO (#4577) lands. `#4577` also edits `package.json` scripts (a `build` script), so whichever merges second resolves a one-line conflict.

Needs, stated and not placed: none new. No WIRE or ruleset.
