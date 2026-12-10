# PLAN CHG13 - BOOTS in the new CI concept

## Intent

Kai asked (10 Dec) for PLANs in every package for a new CI concept, without breaking the current PLANs. The concept, as the coordinator relayed it: identify the impact, then show the information rows (open releases, open Changes), then prepare, with two branches under it. The **active Change** branch runs `verify self` of what an open Change touches. The **`verify <capability> standard [targets]`** branch runs a capability's standard over targets that Engineering lists. Engineering wires the targets through a per-package configuration in `.kaal/config/`, and every standard is target-agnostic. This PLAN says what BOOTS needs for the first branch and what it can offer for the second. It adds nothing to the CI itself, and it is not a design of that concept: that is Engineering's.

## What exists on main (checked before proposing anything)

HOSTS plans `kaal-hosts verify self` (HOSTS CHG16 GAP2) and SHARES owns the self-check interface (SHARES CHG4, REQ18 and REQ19, not yet on main). GUIDES has `verify skill`. BOOTS follows the same shape: `verify <thing>`, SHARES result, no invented key.

## Active Change rows: what BOOTS needs

1. **`kaal verify self`** (REQ16, GAP1, TC48 and TC51). It answers through SHARES' interface, so it waits for **BLK1** (SHARES offers it; UNKNOWN today, TC50 reads an Observer report and is never GREEN without one).
2. **Open Changes are read from the folders.** BOOTS keeps the Change convention (`02-changes/CHG<n>`, gaps and blocks beside their Cases). It needs nothing from Engineering to be listed, and states no list of its own.
3. **Block Cases read an Observer report named by an environment variable** (`BOOTS_CHG<n>_BLK<n>_REPORT`), and are UNKNOWN without it. For the CI to turn those UNKNOWNs into evidence, Engineering has to run the supplier's `observe` and pass the report in. Whether the per-package configuration names these variables is Engineering's decision; BOOTS only says that it needs the report passed in, and it will follow the convention Engineering sets.
4. **Open question for the DO, not solved here:** the BOOTS Cases build BOOTS through the sibling PACKAGES package and take minutes, so the shipped Cases cannot run from an installed BOOTS as `verify self` would need. Either the Cases become runnable against installed packages, or `verify self` runs a smaller shipped set. This needs SHARES' and TESTS' answer to how a deployed capability runs its self-check Cases (the point SHARES CHG4 had as a block and later removed). The DO does not start before it is answered.

## Standard BOOTS offers

**`kaal verify case <directory>`** (REQ17, GAP2, TC49 and TC52), decided by the Owner/CPO on this PLAN (10 Dec): BOOTS' target-agnostic standard verification of a package's CASE declaration against the BOOTS contract, read-only and independent of installation. It verifies the declaration, not an installed registry. Compliance is not a runtime dependency: the verified package need not import or invoke BOOTS. Engineering consumes BOOTS and supplies the explicit target directory. BOOTS already holds this knowledge, because `install` refuses a declaration it cannot deploy, but only while installing.

The shipped self-check execution question (item 4 above) blocks the DO, not this PLAN.

## Does not break the current PLANs

No file of CHG10, CHG11 or CHG12 is touched. The new requirements are numbered REQ16 and REQ17 (CHG11 adds REQ14 and REQ15 on its collector). CHG13 adds one command to `13-source/kaal.ts`, which CHG11's DO rewrites for HOSTS: whichever DO lands second takes a SYNC, and CHG13's DO waits for CHG11 and CHG12 to be promoted anyway because of its open question.

## Test Cases

Gap Cases (TC48, TC49) test the delta only and are RED. Requirement Cases (TC51 for REQ16, TC52 for REQ17) are RED; the DO may refine the fixtures by a narrow amendment. Block Case TC50 is UNKNOWN. Every Case dies or becomes current as the Change rules say, and none runs another Case.

## Scope

PLAN only. No WIRE, no publication, no code. Not here: the CI design, Engineering's configuration, other packages' standards.

## Blocks

[blocks/](blocks/): BLK1 SHARES offers the self-check interface. The DO also waits for the open question in item 4.

## Status: PLANNED (blocked)
