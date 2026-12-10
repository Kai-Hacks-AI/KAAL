---
id: PLN9
guid: b9fe2229-52d9-434b-8ab8-ef0b4267eec2
---

# PLAN CHG9 - kaal-changes: the rest of the structure, a command for the listing and the indexes of the package

## Why

Kai (12-10): kaal-changes needs a minimum base, compliance with the package structure and alignment with the GitHub UI concept. The base ([CHG7](../CHG7/plan.md)) and the record ([CHG8](../CHG8/plan.md)) are in; the listing of Changes with their release and derived delivery is a library ([CHG6](../../12-architecture/components/open.md) states it) that a consumer can only call from code. What remains of the structure is small and stated here: a command for the listing, the release readiness record that every package keeps at `14-operations/release-readiness.md` (a pointer to the evidence from which status is derived, never a second declared status), and the two indexes of the package (`requirements.md` and `architecture.md`), which no longer name what the package holds.

## The move

Current truth: the listing has no command; the package has no release readiness record; `requirements.md` and `architecture.md` name only part of the requirements and components. Intended truth: [REQ16](../../11-requirements/REQ16.md), [REQ17](../../11-requirements/REQ17.md) and [REQ18](../../11-requirements/REQ18.md), and [the command component](../../12-architecture/components/command.md) with the listing.

- [GAP1](gaps/GAP1-the-listing-has-no-command.md) targets REQ16, [GAP2](gaps/GAP2-no-release-readiness-record.md) targets REQ17, [GAP3](gaps/GAP3-the-indexes-do-not-name-the-package.md) targets REQ18. The target Test Cases [TC20](../../11-requirements/TC20.test.ts), [TC21](../../11-requirements/TC21.test.ts) and [TC22](../../11-requirements/TC22.test.ts) sit beside their requirements and are RED at this PLAN (the planned RED). The change Test Cases [TC23](gaps/TC23.test.ts) to [TC25](gaps/TC25.test.ts) verify each gap's own delta directly and die with the Change.
- No blocks. The command reads the listing, which is a library of CHANGES; the DO starts when that library is on main.

## What is part of it, and what is not

- **The command.** `kaal-changes list [package] [--report <file>] [--open]` prints the listing as one `kaal-shares/result@1` result. A listing is an observation, not a judgement: it carries the derived `delivered` of each Change as data and no outcome of its own, so exit 0 means the listing was produced, an empty one included (a package with no Change, an open list with nothing open: successful observations), and 3 means a wrong invocation or a package that cannot be read. Missing or unreadable evidence leaves `delivered` UNKNOWN and is no error of the command. Delivery stays derived from the report the consumer passes in; the command never runs a Test Case.
- **No `check` against `engineering/.kaal`, no index form.** The `.kaal/changes` index is Engineering's, form included, and CHANGES defines nothing for it. A consumer composes what the listing says with what its index says.
- **Old ids.** C1 to C3 keep their ids until each is next touched; no sweep.

## Out of scope

Cross planning ([CHG10](../CHG10/plan.md)), the active Change (paths to Changes), any WIRE, ruleset or publication, and the build of `dist/AGENTS.md`, which PACKAGES assembles from `files`.

## Status: READY for DO once this PLAN merges and the listing is on main
