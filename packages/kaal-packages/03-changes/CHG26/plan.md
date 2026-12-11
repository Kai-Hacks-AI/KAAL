# PLAN - CHG26, every PACKAGES command follows the common command contract

## Intent

Step 4 of the PACKAGES sequence (Kai 12-08). Today only Ship and Confirm report through the SHARES result (`kaal-shares/result@1`, exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR). `help`, `--help` and `-h` are a usage error (exit 2, stderr), a wrong invocation exits 2 with no result, and Pick, Pack and `bind` print bare JSON. A caller cannot tell a misuse from a finding, and Pick and Pack cannot be composed like every other KAAL command. Kai also decided that a package declares itself a KAAL package in its own manifest and that PACKAGES lists the declared ones, so Engineering CI needs no edit when a package is added.

This Change redoes, in TypeScript and in one place, what the CHG15 and CHG17 collectors held as `.mjs`. Those two are not promoted and their contents are not carried over as files: this PLAN restates the targets (REQ14 and REQ16 keep their ids and guids) and the DO writes them once, on the TypeScript source from CHG25.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-help-and-misuse.md) | Help is a usage error, a wrong invocation has no result. | `help`, `--help`, `-h` for the command and for Pick, Pack, Ship, Confirm and `list` print plain help, exit 0, no result. A wrong invocation is a conforming ERROR result with the usage in its diagnostics and the exit code the SHARES library gives it. |
| [GAP2](gaps/GAP2-whole-outcome-through-the-result.md) | Pick and Pack print their own bare JSON report. | Pick and Pack print one conforming result. Their existing report is kept unchanged in `detail.report`. Nothing is printed on stdout outside the result. What they judge does not change. |
| [GAP3](gaps/GAP3-declare-and-list.md) | A package cannot declare itself, nothing lists the declared ones. | The manifest key `kaal` (an object) declares a KAAL package. `kaal-packages list <dir>` reports the declared packages directly under `<dir>` as a conforming result: malformed declaration FAIL, unreadable manifest UNKNOWN, folder without a manifest skipped. Read only. |

Change Cases: [TC60](gaps/GAP1-help-and-misuse.case.test.ts), [TC61](gaps/GAP2-whole-outcome-through-the-result.case.test.ts), [TC62](gaps/GAP3-declare-and-list.case.test.ts). They ask the SHARES library what conforms and restate none of it, test through the installed command, and die with the Change. REQ14 and REQ16 are requirements; the DO promotes an enduring Case for each.

## Consumers of the bare Pick and Pack shape

GAP2 changes what is on stdout, so the DO first lists every reader: the shared Case helper `output()` in `fixtures/pick-pack.mjs`, the Cases that read `handoff` and `tarball` from it, Ship and Confirm reading the Pack report, the receipts, `bind`, and the evidence script used for CHG22 to CHG24. Each is moved to `detail.report` in the same DO, and the DO ends with a Case that no command prints a report outside the result (TC61). Handoff and tarball files on disk do not change, so Pick and Pack digests for HOSTS, SHARES and GUIDES stay identical.

## Needs and order

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-typescript-baseline.md) | The CHG25 DO is merged: PACKAGES is TypeScript and built by itself. This is a completion prerequisite, and the CHG25 acceptance evidence stays as it is. | PACKAGES (CHG25) |
| [BLK2](blocks/BLK2-shares-runtime-contract.md) | The SHARES runtime and result contract is on main and verified for this Change: `kaal-shares/result@1`, the exit codes, and the library functions the Cases use (`problemsOf`, `exitCodeOf`). | SHARES |
| [BLK3](blocks/BLK3-engineering-chg48.md) | Engineering CHG48 is on main: `packages-tool.sh` prints one Pick and Pack shape for the old and the new PACKAGES output. Block Case [TC78](blocks/BLK3-engineering-chg48.case.test.ts). Completion prerequisite for the promotion to main, not for the DO. | Engineering (CHG48) |

The two dependencies on SHARES are kept apart. The **runtime and result contract** is a real dependency of this Change: the DO builds on it and TC60 to TC62 ask the library what conforms, so BLK2 must be met and verified before the DO. The **type declarations** are a different matter and not a block of this Change: for rc.0 PACKAGES keeps the temporary local declaration of CHG25 (accepted by Kai, as for GUIDES). Its retirement is carried into the rc.1 PLAN as a release block: consume the authoritative SHARES declarations (SHARES CHG4, #4358), remove the local declarations, and demonstrate strict compilation against them. This Change does not widen the local declaration beyond the functions it needs.

PACKAGES and GUIDES are main-only (Kai 12-08), so the dependency is what is on main; it switches to the npmjs package only when SHARES publishes and PACKAGES gets there. This PLAN may land now.

## Scope

PLAN only. The public command surface this Change makes conform is Pick, Pack, Ship, Confirm and `list`. `bind` is not a public command in the target (Owner/CPO): its checks are needed, its public command is not. Today its only consumers are its own entry in the dispatcher and the CHG10 Case TC29; this Change leaves both untouched and adds no conformance Case for `bind`. Step 6 establishes the actual consumers (Confirm and any other lifecycle step that needs the identity check), keeps the required behaviour and the existing evidence, and moves the check into a shared internal helper of the PACKAGES Skill that those commands call, without duplicating it and without limiting it to Confirm. The internal design stays with Engineering. Confirm reading the registry, `verify self`, Case labels and HOSTS work are other steps. No publication, WIRE, permission or ruleset change. PACKAGES stays private. CHG15 and CHG17 are not promoted.

## Amendment 1 - TC61 hands Pack the tool tarball

Pack has required `--tool-tarball` since the CHG25 layout (a Pick handoff that carries a layout is packed with the tool tarball of the run, `pack <pick.json> --tool-tarball <file>`). TC61 as written calls `pack <handoff>` without it, so the command answers ERROR before the result shape the Case observes can be seen: the Case, not the target, is wrong. The Case now passes the tool tarball that `setup` already makes for the run. What TC61 verifies does not change: stdout holds one conforming result, the previous Pack report is in `detail.report`, and the exit code is the one the library gives. No requirement, target or other Case changes.

The same amendment moves the three Change Cases to the source tier setup. TC54 (CHG23) lets only the end to end Cases run the real setup, and the real setup is `fixtures/pick-pack.ts`. TC60 to TC62 import `setup` from there, so the DO would turn TC54 RED. They import it from `fixtures/source.ts` instead, which has the same shape (`work`, `command`, `toolTarball`, `pick`). What the Cases observe does not change.

Two paths the DO touches are named here so no one finds them in the diff: the Change folder moves from `02-changes/CHG26` to `03-changes/CHG26` (TC53, CHG23: the Change folders are under `03-changes`), and the other Cases that read Pick or Pack output (listed in the DO) read `detail.report`, as the PLAN section on consumers says.

## Amendment 2 - BLK3, Engineering CHG48 holds the promotion

The Pick and Pack report moves into `detail.report` of the common result. Engineering's workflows read the bare report through `packages-tool.sh`; Engineering answered that no WIRE is needed because its CHG48 makes that script print the same shape for the old and the new output. Per the cross-scope rule (Owner 12-10) this is a block with a block Case, and evidence decides readiness: BLK3 states the need and TC78 reads Engineering's TC637 in a supplied, complete Observer report bound to a commit on main. The DO may merge on this collector before it; the promotion of this collector to main waits until TC78 is GREEN. No requirement or other Case changes.
