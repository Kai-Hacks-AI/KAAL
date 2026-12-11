---
id: PLN12
guid: 7f1521d8-5745-4a49-9e3e-190c4e24529a
---

# PLAN CHG12 - kaal-changes: the types of a Change, and the standard change `wire`

## Why

Kai (12-11): CHANGES owns what a Change is, and a Change is of a **type**, aligned to ITIL: a **normal** change (PDCA, new content), a **standard** change (a pre-approved template whose shape can be checked) and an **emergency** change (the hotfix). If CHANGES owns the types we have one coherent view; a WIRE is then a standard change, and only that: its content is already reviewed and on main, and the WIRE only copies it into place. Start with `wire` only; the standard change `plan` is left out. Engineering's [CHG44](https://github.com/Kai-Hacks-AI/KAAL/pull/4832) states the same rule as a CI row and has seven scenarios (TC629); this PLAN takes the rule into CHANGES as a command whose scenarios are reused, so that any consumer can run it. Kind and type keep their meaning: the *kind* is the artifact class (a Change), the *type* is the variant within the kind.

## The move

Current truth: a Change has no type, and nothing says what a standard change is or how to check one. Intended truth: [REQ22](../../11-requirements/REQ22.md) (the types) and [REQ23](../../11-requirements/REQ23.md) (the command `kaal-changes verify standard wire`), and the command component.

- [GAP1](gaps/GAP1-a-change-has-no-type.md) targets REQ22, [GAP2](gaps/GAP2-a-wire-cannot-be-verified.md) targets REQ23. The target Test Cases [TC32](../../11-requirements/TC32.test.ts) and [TC33](../../11-requirements/TC33.test.ts) sit beside their requirements and are RED at this PLAN (the planned RED). The change Test Cases [TC34](gaps/TC34.test.ts) and [TC35](gaps/TC35.test.ts) verify each Gap's own delta and die with the Change.
- No Block belongs to this Change.

## What is part of it, and what is not

- **The types.** `change.md` may carry `type: normal | standard | emergency`; absent means normal, so no Change that exists is rewritten. A standard Change names its template with `template: <name>`, and `wire` is the only template this PLAN knows. Emergency is only named: it has no template and no check yet. The public check reports a fact (REQ22) for a `type` that is none of the three and for a standard Change with no known template.
- **The rule of `wire`.** A WIRE contains only byte copies, with the same mode, of files that already exist on main, from anywhere on main, and nothing new. Every file the delivery adds or changes against its base must equal some file of the base in content and in the executable bit. A rename is an add. A deletion is not new content: it is reported and does not fail.
- **The command.** `kaal-changes verify standard wire --base <dir> --head <dir>`: `<dir>` is a checked-out tree, the base the tree of main and the head the tree of the delivery. It reads the two trees and nothing else: it runs no Git, no GitHub and no Test Case, and it knows no branch. Exit and outcome follow SHARES: PASS (0) when every added or changed file is a copy of a file of the base (each copy names its source); FAIL (1) when one is not, naming the path of each; UNKNOWN (2) when a symlink or a submodule is among the changes, or the base or the head cannot be read; ERROR (3) for a wrong invocation. UNKNOWN is never PASS. A delivery that changes nothing passes with no copies.
- **Branch-blind.** CHANGES does not know that a `wire/*` branch exists. RELEASES owns the routes, and Engineering binds a delivery from `wire/*` to the standard change `wire`, checks out the two trees and wires the row; making it a required check is a ruleset and needs the Owner's go.
- **Guidance.** The Skill gains a section on the types and on `verify standard wire`, and its help names both.

## Needs, not decided here

ENGINEERING: bind `wire/*` to `standard:wire`, supply the checked-out trees, and carry the result into its row (CHG44 keeps its row as the consumer of this command or as its prior art; that choice is Engineering's). RELEASES: routes. CTO: how a symlink or submodule is read in a checkout is stated by the command; enforcement design is not decided here.

## Out of scope

The standard change `plan`, the emergency change beyond its name, a template registry, any WIRE, ruleset or publication, and the required check.
