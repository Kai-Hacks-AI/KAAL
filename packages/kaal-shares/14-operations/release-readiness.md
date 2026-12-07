# Release readiness - SHARES 0.0.1-rc.0

A pointer, not a record. The answer to "what does SHARES expect for rc.0, and where do we stand?" is derived from [CHG5](../02-changes/CHG5/plan.md): thirteen blocks, each with a Case that reads an Observer report. Run `kaal-tests verify` on a block Case for its state.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. The first publish is Kai's manual go. No authorization exists yet.

## Delivered scope (on main)

CHG1 to CHG3: the result contract, the `kaal-shares` command with `check` and `help`, the Skill with its eval and rehearsal, and the external eval definition. The executables still ship as `dist/cli.js` and `dist/index.js`, with no type declarations; CHG4 (executables in the Skill, type declarations) is planned on its own collector.

## Outstanding (not part of rc.0)

Further shared conventions (for example diagnostics codes) only when two capabilities need them. Adoption by other capabilities is their own Changes.

## Dependencies

Runtime: none. Build and publication: PACKAGES (Pick, Pack, Ship, Confirm), Engineering (tag protection, CI evidence).
