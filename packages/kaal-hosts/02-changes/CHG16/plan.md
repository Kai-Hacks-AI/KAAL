---
id: CHG16
guid: 9b44daea-fa3e-408d-bbe1-302792e9c631
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 3cff20a0-a9be-4607-944d-2fe7d58f62dc
    kind: planned
    reason: GAP1 - the package ships no Cases; RED until the CHG16 DO
  - guid: 07b1b65b-145c-4685-acca-1b67a5690db9
    kind: planned
    reason: GAP2 - there is no kaal-hosts verify self command or verifySelf function; RED until the CHG16 DO
---

# PLAN - HOSTS verifies itself from what it ships

## Why

Kai (2026-12-08): HOSTS misses the self test that GUIDES has. SHARES' `verify self` runs the Cases a package ships against its installed copy. HOSTS ships only `dist/`, so a consumer cannot learn whether HOSTS works on their machine, and the package that abstracts the operating system cannot show it works on this one. Kai also decided that every KAAL package has its self test invoked the same way, `kaal-<name> verify self`. HOSTS therefore ships that one command, which REQ6 forbids today (no bin), so REQ6 is narrowed here. It must land before rc.0 is packed, because it changes what the tarball holds and adds a bin.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-the-package-ships-no-cases.md) | The tarball holds `dist/` and AGENTS.md only. | The tarball also holds the Cases and fixtures, compiled to JavaScript. |
| [GAP2](gaps/GAP2-no-verify-self.md) | No command or function runs the shipped Cases. | `kaal-hosts verify self` runs them and exits 0, 1, 2 or 3; `verifySelf()` is in the public library. |

## What the DO does

- Compiles the Cases and their fixtures into the shipped output and lists them in `files`, with no change to `exports`.
- Adds `verifySelf()`: it finds the Cases beside the installed library, runs them with plain `node --test`, and returns PASS, FAIL or UNKNOWN. Adds the bin `kaal-hosts` with `verify self` (exit 0 for PASS, 1 for FAIL, 2 for UNKNOWN, 3 for a wrong invocation) and `help`. The command imports no other KAAL package and defines these exit codes itself. A Case that is a release block of the repository (not shipped) is not part of it.
- Adds REQ13 and its requirement Case, which runs `verifySelf()` on the built package.

## Amendment 1 - REQ6 allows the one command

**Change:** REQ6 (and its Case TC45).
**From:** HOSTS is a library with no command layer and no `bin`, and a consumer builds its own command with SHARES.
**To:** HOSTS is a library and offers exactly one command, `kaal-hosts verify self` (and `help`), the same invocation every KAAL package has for its self test. It still names no `@kaihacksai/*` package in any dependency field or import, restates no SHARES vocabulary or help beyond the exit codes of the self test, and offers no other command.
**Because:** Kai (2026-12-08): the self test is invoked the same way in every KAAL package.
**Case:** TC45's first assertion (`bin` is undefined) changes in the DO to `bin` being exactly `kaal-hosts`. It is not changed until TC54 is RED, which it is today (no bin). The second TC45 assertion and every dependency assertion stay.
**Open for the CPO:** exit codes that match the SHARES contract numerically, defined in HOSTS' own words, are what makes the invocation the same everywhere. REQ6 forbade restating the contract, so this is the line to confirm.

## Amendment 2 - TC44 goes with the bin it forbade

**Change:** TC44, the change Case of the finished CHG12 GAP1 (`02-changes/CHG12/gaps/GAP1-hosts-depends-on-shares.case.test.ts`), with the GAP1 text it verifies.
**From:** TC44 asserts `bin` is undefined and that no dependency field names a KAAL package.
**To:** TC44 and the CHG12 GAP1 file are removed in the DO. A change Case dies with its Change, and this one's `bin` assertion is exactly what Amendment 1 narrows. Its other assertion, that no dependency field names a KAAL package, is TC45's, which stays and is not weakened.
**Because:** Without it the DO leaves a Case that can only fail, or changes a Case without a PLAN naming it. TC54 is RED today and the only Case this removal waits for.

## Amendment 3 - how the Cases ship through Pick and Pack

**Change:** the build declaration and the shape of what ships; no Case changes.
**From:** The DO "compiles the Cases and their fixtures into the shipped output", with `exports` unchanged and the build declared as one project, `tsconfig.json`, emitting `dist/`.
**To:** PACKAGES Pick compiles that one declared project and nothing else, so the shipped Cases are the ones that touch the operating system (`hosts: abstraction: os`: TC14, TC17, TC42 and their `fixtures-run`), which is what a consumer needs to learn whether HOSTS works on their machine. The project compiles from the package root, so `dist/` holds `13-source/` and `11-requirements/`: `exports` and the bin point to `dist/13-source/...`, the public surface of the package is the same, and `files` names `dist/11-requirements/`. The GitHub Cases (TC2, TC3, TC6, TC7, TC8) and the repository Cases (T1, TC45, TC56, TC57) are not shipped: they need fixtures a compiler does not emit, a fake GitHub, or the repository. The Cases are emitted without type checking (`noCheck`), because they were never type checked and Pick builds with `--noEmitOnError`; the library keeps its type check in `tsconfig.check.json`, which `npm run build` runs first.
**Because:** The coordinator and Kai: the rc.0 artifact is made by Pick and Pack, so the proof is a real Pick and Pack of HOSTS, the tarball installed, and `kaal-hosts verify self` run from it.

## Amendment 4 - the GitHub Cases ship too, with their fixtures as TypeScript

**Change:** TC2, TC3 and TC6 (one line each: how they find their declarations folder), the fixtures of TC2, TC3, TC6, TC7 and TC8, and what ships. This supersedes the selection in Amendment 3.
**From:** Amendment 3 ships only the operating-system Cases, because the declarations folders hold JSON and PNG files that a compiler does not emit.
**To:** Kai (2026-12-08): the fixtures become TypeScript modules inside the declared project, so they compile and ship, with no change to PACKAGES. The recorded declarations and logos are constants in `fixtures-github-apps/` and `fixtures-tag/`; a helper writes a requested folder to a temporary directory and returns its path, which the library reads as before. The GitHub Cases (`hosts: abstraction: github`, target fake) TC2, TC3, TC6, TC7 and TC8 then ship with the OS Cases and run in `kaal-hosts verify self` against the local fake, tested up to the local wire. Their assertions do not change: TC2, TC3 and TC6 take their folder from the helper instead of a relative URL, and TC7 and TC8 already take it from `fixtures-tag/run.ts`. The repository Cases (T1, TC45, TC56, TC57) stay out: they need the repository.
**Because:** Kai decided it (2026-12-08): TypeScript is the rule, the package stays only what the compiler emits, and no package needs a special copy rule. The boundary stays as the CPO asked: the installed self test says HOSTS works on this machine (operating system) and that its GitHub logic holds against a local fake; it says nothing about a real GitHub or the repository.
**Case:** TC57 gains an assertion that the shipped Cases are exactly the OS and GitHub Cases; it is RED until the DO. TC2, TC3 and TC6 change only after it is RED.

## Amendment 5 - verify self selects by abstraction

**Change:** REQ13 and the command: `kaal-hosts verify self` takes an optional `--abstraction os|github`.
**From:** `verify self` runs every shipped Case or nothing.
**To:** `kaal-hosts verify self --abstraction os` (or `github`) runs only the shipped Cases whose own front matter (`hosts: abstraction`, REQ12) carries that label, and `verifySelf({ abstraction })` does the same. The exit codes are unchanged. An abstraction HOSTS does not have is a wrong invocation (exit 3); a selection that finds no Case is UNKNOWN (exit 2), never a pass. Without the flag every shipped Case runs, including those that touch neither abstraction (TC2, TC3, TC6), which carry no label.
**Because:** Kai (2026-12-08): the CI rows show HOSTS by the abstractions it offers, so the `verify OS` rows run the OS Cases and the `verify GitHub (fake)` row runs the GitHub Cases, nothing repeating. Engineering proposed the flag; it is the same invocation for every package plus one option.
**Case:** TC57 gains an assertion for it and was RED first.

## Not here

Any other command (HOSTS has exactly this one), the CI job that runs it (`verify hosts`, Engineering's workflow and the Owner's wiring), CHG15's declarations and CHG17's removal of destination, any WIRE, ruleset, tag or publication, and the release blocks of CHG9.
