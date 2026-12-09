---
id: CHG19
guid: 7e476744-acbd-497b-b274-baaeb252d840
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: e40b6918-78c7-43af-8264-192e51f6cda8
    kind: planned
    reason: GAP1 - The package ships no TypeScript declarations; RED until the CHG19 DO
  - guid: 818ba3c5-5aa9-472d-bf2f-7617257e0c4f
    kind: planned
    reason: GAP2 - The public API signatures and return types are not documented; RED until the CHG19 DO
  - guid: 45038586-9308-48b9-b238-bad3b6dcffab
    kind: planned
    reason: GAP3 - AGENTS.md points to a file the package does not ship; RED until the CHG19 DO
  - guid: e3a1d200-2375-46e8-8720-de5eb109738e
    kind: planned
    reason: GAP4 - Nothing shows a TypeScript consumer works with the installed package; RED until the CHG19 DO
---

# PLAN - HOSTS ships declarations and documents its API (rc.1)

## Why

RH1 (the independent evaluation of rc.0) found, as finding F4, that the installed package ships no TypeScript declarations, documents no parameter or return shapes, and that AGENTS.md points at a file the tarball does not hold. Kai (2026-12-08) set F4 for rc.1 and gave the PLAN go on 20:27: ship authoritative declarations, document the public signatures and return types, fix the broken pointer, and show that a TypeScript consumer can use the installed package without local shims. This Change is separate from the consumer-driven abstractions of rc.1 (npmjs, OS, archives, git) and waits for none of them. No release authorization is given here.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-shipped-declarations.md) | The tarball holds compiled JavaScript only. `exports` names no `types`, and the build emits no `.d.ts`, so a TypeScript consumer needs its own shim. | The build emits `.d.ts` for the public library, they ship in `dist`, and `exports` and `bin` resolve them (`types`). |
| [GAP2](gaps/GAP2-api-not-documented.md) | The README has a title and a few lines. A caller cannot learn a function's parameters or what it returns without reading the source. | The README states, for every public export, its signature, its parameters and its return type, in the shape the shipped declarations have. |
| [GAP3](gaps/GAP3-broken-doc-pointer.md) | AGENTS.md names `14-operations/release-readiness.md`, which is not in the tarball, so an installed copy points at nothing. | AGENTS.md names no file the package does not ship. |
| [GAP4](gaps/GAP4-no-typescript-consumer-proof.md) | No Case installs the packed package and type-checks a consumer against it. | A requirement Case installs the packed tarball into an empty folder and type-checks a TypeScript consumer of the public library with no local declaration shim, on each operating system. |

## What the DO does

- Turns on declaration emit in the build, so `dist` holds a `.d.ts` beside each public module, and adds `types` to `exports` and to the entry the `bin` shares. The declarations are emitted from the source and never written by hand, so they cannot drift (authoritative).
- Writes the README as the API reference: for each export, signature, parameters, return type, and the result vocabulary HOSTS uses. The Case compares the README with the public export list, so an export without documentation is RED.
- Removes the pointer to `14-operations/release-readiness.md` from AGENTS.md, which stays inside what the tarball ships. The readiness record stays in the repository.
- Adds REQ14 (guid `7858cfb1-3fe5-41fc-89d5-0d56f5a264e6`, the target the four gaps name) and a requirement Case that packs HOSTS, installs the tarball into an empty folder with only `typescript` and `@types/node`, and type-checks a small consumer that imports the public library and uses its results, with no `declare module` shim. It runs on Linux, Windows and macOS with the rest of the Cases.

## Standard check

Checked on main before choosing a mechanism (Kai, 2026-12-08: follow what other packages already do). No package on main ships declarations or sets `types`: SHARES, PACKAGES, BOOTS and GUIDES publish compiled JavaScript only, and GUIDES keeps a hand-written `shares.d.ts` shim for SHARES, which is the deficiency this Change removes for HOSTS. Nothing fits, so this PLAN uses the ordinary npm and TypeScript mechanism and nothing of its own: `declaration` in the build and `types` in `exports`. Other packages can adopt it the same way; HOSTS invents no manifest key and no convention.

## Amendment 1 - GAP2 is proven against the shipped declarations (CPO review 2026-12-08)

**Change:** TC63, the Case of GAP2.
**From:** TC63 compared the README with the names in the export list, so a README that only named each export would pass the original F4 deficiency.
**To:** TC63 compiles the public entry in memory with declaration emit, takes the declaration the build would emit for every public export, types included (read through the type checker, so every exported function, constant, class, type and interface counts), and requires the README to contain that declaration for each one, whitespace-insensitive. A signature, parameter or return type that differs from the shipped declaration, a missing public type, or an export without a documented declaration fails the Case. The README can therefore not drift from the declarations, and the declarations come from the source.
**Because:** CPO review of #4488: names alone do not establish signatures, parameters and return types.
**Case:** TC63 is rewritten before any DO and is RED today (21 public exports, none documented as declarations). No other Case changes.

## Not here

Any new function or behaviour, any change to `exports` beyond `types`, the npmjs, OS, archives and git abstractions, any WIRE, ruleset, tag or publication, and a new version. This Change must not alter what the library does; the existing Cases stay GREEN.
