---
id: CHG24
guid: be364a50-66ca-4858-8c5d-01c27bff3d75
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: bd30938c-8586-4f68-937a-33f554342bb7
    kind: planned
    reason: GAP1 - HOSTS ships no standard Test that finds machinery used outside HOSTS in a subject folder; RED until the CHG24 DO
  - guid: 42933ed3-b78f-435f-9282-d43e8b506ebd
    kind: planned
    reason: GAP2 - the standard Test is not yet target agnostic (it names no target, reads no configuration); RED until the CHG24 DO
---

# PLAN - HOSTS ships the standard Test "machinery only through HOSTS", target agnostic (rc.2)

## Why

Owner (Kai, 2026-12-10): a capability does not know the details of the others, so its controls and tests are target agnostic. Engineering, the consumer, wires them. "Machinery only through HOSTS" is the statement that makes HOSTS worth having: operating system, Git, GitHub, npmjs and archive handling are reached through HOSTS and nowhere else. Today nothing checks it, and PACKAGES, BOOTS and others still carry their own copies of that machinery (the consumer migration is theirs).

HOSTS owns what "machinery" is, so HOSTS ships the check. HOSTS names no subject: it takes any folder it is given, and knows no package, no workflow and no list. Engineering owns the list of subjects (its `hosts.conf`) and the workflow shape, and passes the subject folders in. This PLAN adds a new capability to HOSTS and changes none of the current Cases, requirements or PLANs. A package that is not on Engineering's list is untouched, so no plan in flight breaks.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-machinery-check.md) | HOSTS offers no way to ask whether a folder reaches the operating system, Git, GitHub, npm or tar other than through HOSTS. | A library function `findMachinery(subject)` and the command `kaal-hosts verify standard <subject-folder>...` read the source of each subject folder and report every direct use of machinery, with file, line and kind (`os`, `git`, `github`, `npm`, `tar`). No finding is PASS, any finding is FAIL, a folder that cannot be read or holds no source to scan is UNKNOWN, never PASS. |
| [GAP2](gaps/GAP2-not-target-agnostic.md) | Not applicable: nothing exists. | The standard Test is target agnostic: its subject comes only from its arguments. It names no package, reads no `hosts.conf` or other list, and has no exemption of its own; what a subject does about a finding is the subject's and Engineering's concern. |

Change Cases: [TC90](gaps/GAP1-no-machinery-check.case.test.ts) and [TC91](gaps/GAP2-not-target-agnostic.case.test.ts). They are TypeScript, RED today, and die with the Change. The DO adds REQ20 (guid `9d303fb8-523f-4b01-adb4-065485f1439d`, the target both gaps name) and its requirement Case beside the other TCs, on Linux, Windows and macOS.

## What the DO does

- Adds REQ20 and the library function and command, with `kaal-hosts verify standard` in the command's help. The command takes one or more subject folders as arguments, prints one finding per line and the SHARES-style result, and exits 0, 1, 2 or 3 as `verify self` does (an invalid invocation is exit 3).
- What counts as machinery is stated once in REQ20 by kind and decided by the requirement Case (hostile and benign fixtures, made by the Case): direct use of the operating system and its programs (child processes, platform detection, the shell), Git and GitHub (`git`, GitHub endpoints), npm and npmjs, and tar or other archive programs. HOSTS itself is never a subject of its own check; it is simply not on anyone's list.
- Detection reads source text only and runs nothing of the subject. A construct the check cannot classify is UNKNOWN with the location named, never PASS and never a guessed FAIL.
- Ships as a standard Test that Engineering can call with any target, and the same function is a public export, so a package can also run it in its own Cases. Where it lives follows LASER (Owner, 12-05) and the rc.2 reorganisation (library inside the Skill, CTO owns the design): the detection library goes in the Skill's `libs/`, the command is its entry, and the explanation of the kinds goes in `references/`. Until that reorganisation lands, the DO places the library beside the other HOSTS source in `13-source/`; the requirement Cases use only the public interface, so the move changes no Case.

## Engineering's side (not here)

Engineering owns the workflow shape: identify impact, the info rows (open releases and open changes, which come from kaal-releases and kaal-changes machinery), then prepare, with two branches under it: the active change (verify change, OS, GitHub fake) and `verify hosts standard [targets]`. Targets are read from Engineering's `hosts.conf` and passed to HOSTS as arguments, one subject per package as each package migrates. Engineering may prototype this wiring against the DO.

## Standard check

Checked on main: HOSTS has no scan of other folders, and the retired `kaal-hosting` portability audit is prior art only (the retirement inventory keeps its learning, not its mechanism). The command follows `verify self` (REQ13): one command family, exit codes and result as SHARES defines them, nothing new in vocabulary.

## Not here

Any WIRE, workflow, ruleset or `hosts.conf`; the list of targets; migration of PACKAGES, BOOTS or any other package off its own machinery; exemption or ratchet rules for existing findings (Engineering and the consumer decide what a finding means for them); the Skill reorganisation itself; any release, version, tag or publication. HOSTS rc.1 is not reopened.
