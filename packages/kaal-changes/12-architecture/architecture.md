---
id: ARCH
guid: 33dd716d-f63a-4c30-8caf-7563d6c67fd8
---

# Architecture

## Components

Each is a file in [components/](components/), with `id` and `guid`.

- [guide](components/guide.md) is the Skill: how an agent places a Change (REQ1 to REQ4).
- [reference](components/reference.md) is `references/change.md` of the Skill: the container standard, in one page (REQ1 to REQ4, NFR1).
- [check](components/check.md) is the documented public check that reports conformance facts, for any consumer or Test Case to read (REQ8).
- [conformance](components/conformance.md) is the Test Cases K1 to K4 with their shared fixture (REQ1 to REQ4).
- [command](components/command.md) is the command `kaal-changes` with `help`, `check`, `verify self` and `list` (REQ10 to REQ13, REQ16).
- [record](components/record.md) is the Change record `change.md` and its reader (REQ14, REQ15).
- [open](components/open.md) is the documented public listing of Changes, with delivery derived from evidence (REQ9).

## Dependencies (named, hard)

- Supplier: Node >=24, which runs the Cases as TypeScript with erasable syntax.
- Consumer: none. A consumer meets kaal-changes by installing the Skill and running the Cases through its Observer.

## Interfaces (roles, unnamed)

- **Author** places a Change by the Skill.
- **Planner** supplies what the planning content (gaps, prerequisites, proposed verification) states. kaal-changes needs it to say where that content lives, but does not define it (a need, not a dependency).
- **Checker** reads a package through the documented check and receives facts, never a verdict (REQ8).
- **Observer** runs the Cases against a consumer's package and reports what it saw.
- **Judge** takes that report and decides blocked, ready or done. It is not part of kaal-changes.
- **Installer** places the Skill where an agent finds it. It is not part of kaal-changes.

## Contract

The standard in `references/change.md` and the Cases' target, set by `KAAL_CHANGES_TARGET` (a package directory). No import connects kaal-changes to another capability.
