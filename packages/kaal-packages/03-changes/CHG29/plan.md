# PLAN - CHG29, PACKAGES is a target-agnostic standard row and serves every prepare row

## Intent

Kai (12-10): "plan for all of it, for all packages; don't break current plans". The CI shape is: identify impact, then information rows (open releases, open changes), then prepare, with two branches under it: an active change, and `verify <capability> standard [targets]`. Kai: "a given capability does not know the details, so its controls and tests must be target agnostic; Engineering, our consumer, would wire this". Engineering names the targets of each package in its own per-package configuration in `.kaal/config/`. This is PACKAGES' part: say that `pick <folder>` is its standard row, and that Pick plus Pack is every capability's prepare row. Nothing new is invented.

"The existing `verify <package>`" is read here as `pick <folder>`: PACKAGES has no `verify` verb today, `pick` is the one check that takes any package folder, and the Engineering workflows already call it (`packages-tool.sh pick`) for HOSTS, SHARES and GUIDES. No verb is added. CHG27 plans a separate `verify self` for PACKAGES' own Cases; it is a different thing and is left as planned.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-standard-row-any-package.md) | `pick <folder>` checks one folder but is not stated to be the standard row for every package, and its result does not name the folder it judged. | `pick <folder>` is the target-agnostic standard row: any folder, one verdict, the folder named in the result, exit 0 or 1 per the SHARES contract. `14-operations/run-from-checkout.md` states how a consumer loops its own targets. |

Change Case: [TC72](gaps/GAP1-standard-row-any-package.case.test.ts), RED until the DO. New requirement [REQ27](../../11-requirements/req27.md) states the target.

## Confirmed, no change: the prepare row

The prepare row of every capability is Pick, then Pack with the tool tarball made once per run (CHG24, TC56). It takes a package folder and nothing else, so it serves every capability as it is. It needs no change and no Case beyond the existing ones.

## Does not break current plans

- CHG26 (SHARES result on every command) and CHG27 (verify self, labels, workflow bridge) are untouched. This Change depends on CHG26 only through BLK1 and adds no file to their folders.
- Purely additive: one document change, one Case, one requirement. No verb, option, manifest key or convention is added, no code path of Pick or Pack changes beyond what CHG26 already plans.
- The Engineering rows that exist today (`packages-tool.sh pick|pack`) keep working unchanged.

## Not in this Change

- PACKAGES showing up as a violator of the HOSTS standard (it calls `npm` and `tar`) is HOSTS rc.2. Nothing is fixed here.
- Per-package configuration, the target loop and the workflow wiring belong to Engineering. No WIRE, permission, ruleset or publication is part of this Change.

## Needs

- [BLK1](blocks/BLK1-shares-result-on-every-command.md): the CHG26 DO on main. The DO of this Change waits for it and for Kai's go.
