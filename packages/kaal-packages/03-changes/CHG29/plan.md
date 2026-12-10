# PLAN - CHG29, verification of a package source and of its artifact, apart from delivery

## Intent

Kai (12-10): "plan for all of it, for all packages; don't break current plans". The CI shape is: identify impact, then information rows (open releases, open changes), then prepare, with two branches under it: an active change, and `verify <capability> standard [targets]`. Kai: "a given capability does not know the details, so its controls and tests must be target agnostic; Engineering, our consumer, would wire this". Engineering names the targets of each package in its own per-package configuration in `.kaal/config/`.

Owner/CPO decision on this PR (12-10): Pick, Pack, Ship and Confirm are the delivery lifecycle, and standard verification is distinct from it. Both the source and the distributable artifact need independent verification: `verify package source <folder>` and `verify package artifact <artifact>`. They reuse the verification machinery that exists, duplicate no logic, and initiate no delivery. Confirm stays delivery evidence against the authorization. This PLAN follows that decision. It replaces the first reading of this Change ("verify <package>" read as `pick <folder>`), which the decision corrects.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-verify-package-source.md) | The only check of a source is `pick <folder>`, which is also the first delivery step: it stages `dist` and writes the handoff. | `verify package source <folder>`: the SHARES result of the standard for that folder, folder named, nothing delivered, folder unchanged. The checks are Pick's, shared. |
| [GAP2](gaps/GAP2-verify-package-artifact.md) | Pack checks the tarball it just made against its own handoff. Nothing judges a tarball alone. | `verify package artifact <artifact>`: the SHARES result of the standard for any package tarball, from the tarball alone, named with its integrity, no delivery. Pack's tarball checks and this verb are one piece of code. |

Change Cases: [TC72](gaps/GAP1-verify-package-source.case.test.ts) (also checks that `14-operations/run-from-checkout.md` states both rows for a consumer, once per target, and names no package) and [TC73](gaps/GAP2-verify-package-artifact.case.test.ts), RED until the DO. Requirements [REQ27](../../11-requirements/req27.md) (source) and [REQ28](../../11-requirements/req28.md) (artifact) state the targets.

## The lifecycle and the verification are apart

Delivery is Pick, Pack, Ship, Confirm and keeps its behaviour in this Change: no verb, option or output of those four changes. Verification is read only and sits beside it: it never produces a handoff, tarball, receipt or authorization and never reaches a registry. Each verification verb takes exactly the thing it judges (a folder, an artifact) and nothing else, so PACKAGES knows no package list, no target and no way a consumer finds them: a consumer calls the row once per target, from its own per-package configuration.

## Confirmed, no change: the prepare row

The prepare row of every capability is Pick, then Pack with the tool tarball made once per run (CHG24, TC56). It takes a package folder and nothing else, so it serves every capability as it is.

## Not decided here, for the DO

- The grammar `verify package source|artifact` is the Owner's. CHG27 plans `verify self`, a separate subcommand of the same `verify` verb for PACKAGES' own Cases; the two do not overlap, and the DO of the second Change to land reads the first.
- Where the compile that source verification needs is done, so that the folder stays unchanged: TC72 requires only the outcome (folder unchanged, no `dist` left behind).
- What a consumer does with the artifact verdict (for example run it between Pack and Ship) is Engineering's wiring.

## Does not break current plans

- CHG26 (SHARES result on every command) and CHG27 are untouched; this Change adds no file to their folders. Both verbs answer with the SHARES result as CHG26 plans it, so BLK1 is the CHG26 DO on main.
- The Engineering rows that exist today (`packages-tool.sh pick|pack`) keep working unchanged.

## Not in this Change

- PACKAGES showing up as a violator of the HOSTS standard (it calls `npm` and `tar`) is HOSTS rc.2. Nothing is fixed here.
- Per-package configuration, the target loop and the workflow wiring belong to Engineering. No WIRE, permission, ruleset or publication is part of this Change.

## Needs

- [BLK1](blocks/BLK1-shares-result-on-every-command.md): the CHG26 DO on main. The DO of this Change waits for it and for Kai's go.
