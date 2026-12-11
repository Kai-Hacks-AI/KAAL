---
id: PLN12
guid: 7f1521d8-5745-4a49-9e3e-190c4e24529a
---

# PLAN CHG12 - kaal-changes: the types of a Change, and the standard change `wire`

## Why

Kai (12-11): CHANGES owns what a Change is, and a Change is of a **type**, aligned to ITIL: a **normal** change (PDCA, new content), a **standard** change (a pre-approved template whose shape can be checked) and an **emergency** change (the hotfix). If CHANGES owns the types we have one coherent view; a WIRE is then a standard change, and only that: its content is already reviewed and on main, and the WIRE only copies it into place. Start with `wire` only; the standard change `plan` is left out. Engineering's [CHG44](https://github.com/Kai-Hacks-AI/KAAL/pull/4832) states the same rule as a CI row and has seven scenarios (TC629); this PLAN takes the rule into CHANGES as a command whose scenarios are reused, so that any consumer can run it. Kind and type keep their meaning: the *kind* is the artifact class (a Change), the *type* is the variant within the kind.

## The move

Current truth: a Change has no type, and nothing says what a standard change is or how to check one. Intended truth: [REQ22](../../11-requirements/REQ22.md) (the types), [REQ24](../../11-requirements/REQ24.md) (where a folder says which types may change in it) and [REQ23](../../11-requirements/REQ23.md) (the command `kaal-changes verify standard wire`), and the command component.

- [GAP1](gaps/GAP1-a-change-has-no-type.md) targets REQ22, [GAP2](gaps/GAP2-a-wire-cannot-be-verified.md) targets REQ23 and [GAP3](gaps/GAP3-a-folder-cannot-say-what-may-change-in-it.md) targets REQ24. The target Test Cases [TC32](../../11-requirements/TC32.test.ts), [TC33](../../11-requirements/TC33.test.ts) and [TC36](../../11-requirements/TC36.test.ts) sit beside their requirements and are RED at this PLAN (the planned RED). The change Test Cases [TC34](gaps/TC34.test.ts), [TC35](gaps/TC35.test.ts) and [TC37](gaps/TC37.test.ts) verify each Gap's own delta and die with the Change.
- No Block belongs to this Change.

## What is part of it, and what is not

- **The types.** `change.md` may carry `type: normal | standard | emergency`; absent means normal, so no Change that exists is rewritten. A standard Change names its template with `template: <name>`, and `wire` is the only template this PLAN knows. Emergency is only named: it has no template and no check yet. The public check reports a fact (REQ22) for a `type` that is none of the three and for a standard Change with no known template.
- **Every standard template has its verifier.** A standard template ships with its own verifier in the Change that introduces it; no verifier, no standard template. `wire` is the only one with a verifier. A type or a template that is listed or named without one, `emergency` today, gives UNKNOWN for a delivery of that type (`kaal-changes verify emergency`, `kaal-changes verify standard <template>`), never PASS.
- **Where a type may change things: `changes.conf`.** A folder declares the types allowed in it in `<folder>/.kaal/config/changes.conf`, for example `.github/` holding `standard:wire, emergency`. The nearest file above a path decides, as in RELEASES; CHANGES reads only its own `changes.conf` and never the `release.conf` of RELEASES (`release.conf` says how a change gets here, `changes.conf` which types a folder allows). Emergency can be listed and has no verifier yet. The files of the base, the tree of main, govern a delivery, never those it brings, so a delivery cannot grant itself a space.
- **The rule of `wire`.** Starting from the protected space and not from a registry of what was wired: WIRE copies existing content from anywhere on main into the governed space, UNWIRE removes existing content from it, both may be in one delivery, and nothing outside the governed space may change. Every file added or changed in a space must equal some file of the base in content and in the executable bit; a rename is an add; a removal inside the space is allowed and reported as unwired; any path outside every space fails. The symmetry is at the destination, so no source is remembered and no registry exists. Conformance to the template is not an authorization: the Owner's authorization stays separate.
- **The command.** `kaal-changes verify standard wire --base <dir> --head <dir>`: `<dir>` is a checked-out tree, the base the tree of main and the head the tree of the delivery. It reads the two trees and nothing else: it runs no Git, no GitHub and no Test Case, and it knows no branch. Exit and outcome follow SHARES: PASS (0) when every change is a copy into a space or a removal from it (copies name their source); FAIL (1) when a path is outside every space or a file is not a copy, naming each path; UNKNOWN (2) when a symlink or a submodule is among the changes (a symlink retargeted between base and head is a change, read without following it; outside every space it is a FAIL like any path), or a tree or a `changes.conf` cannot be read; ERROR (3) for a wrong invocation. UNKNOWN is never PASS. A delivery that changes nothing passes.
- **Branch-blind.** CHANGES does not know that a `wire/*` branch exists. RELEASES owns the routes, and Engineering binds a delivery from `wire/*` to the standard change `wire`, checks out the two trees and wires the row; making it a required check is a ruleset and needs the Owner's go.
- **Guidance.** The Skill gains a section on the types and on `verify standard wire`, and its help names both.

## Needs, not decided here

ENGINEERING: bind `wire/*` to `standard:wire`, put the `changes.conf` of `.github/` on main (a normal change first, since the base governs), supply the checked-out trees, and carry the result into its row (CHG44 keeps its row as the consumer of this command or as its prior art; that choice is Engineering's). RELEASES: routes. CTO: how a symlink or submodule is read in a checkout is stated by the command; enforcement design is not decided here.

## Out of scope

The standard change `plan`, the emergency change beyond its name, a template registry, any WIRE, ruleset or publication, and the required check.

## Amendment 1 (CPO review of the DO)

The DO review found that an existing symlink whose target changes could read as unchanged. The scenario is added to [TC33](../../11-requirements/TC33.test.ts) (retargeting an existing symlink is UNKNOWN inside a governed space, FAIL outside, never PASS; an unchanged symlink is no change) and REQ23 says that a retargeted symlink is a change. No other Case, requirement or Gap changes. The new test is RED at this amendment, as the command is not on the collector yet.
