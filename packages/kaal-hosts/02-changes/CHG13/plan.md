---
id: CHG13
guid: fef9836c-6644-4f05-a429-7bff2b41f750
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 2679487a-6535-4b60-b829-e72a099e6551
    kind: planned
    reason: GAP1 - HOSTS still carries a Publisher declaration, logo and rule; RED until the CHG13 DO
  - guid: 7d0698d4-bf80-4456-b6c5-2b15b57d95e1
    kind: planned
    reason: GAP2 - the identity function is still named for the Publisher; RED until the CHG13 DO
  - guid: 4e13bd2a-f72c-4e01-9bf3-619317a845a7
    kind: planned
    reason: GAP3 - declarations are still optional and default to a folder HOSTS ships; RED until the CHG13 DO
---

# PLAN - HOSTS knows no Publisher

## Why

Kai (2026-12-08): a host must not know the Publisher. It provides generic GitHub App possibilities that any actor can consume, with no specifics. Today HOSTS ships the Publisher's declaration and logo, a rule that is true of the Publisher alone, a function named for it, and a default folder for declarations that the compiled library does not even carry. This also removes the open packaging finding of CHG10: nothing needs to be packaged because HOSTS holds no declaration.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-carries-a-publisher.md) | `13-source/github-apps/` holds the Publisher's declaration and logo, and `checkGitHubApp` has a rule for the app named `publisher` (exactly one ability, a logo). | HOSTS holds no declaration, no logo and no rule for any named App. The word Publisher appears nowhere in `13-source`. |
| [GAP2](gaps/GAP2-identity-is-named-for-the-publisher.md) | `publisherIdentity` returns the report `kaal-hosts/publisher-identity@1`. | `appIdentity({ app, declarations })` returns the identity of any declared App as `kaal-hosts/app-identity@1`: name, App id, abilities and the ruleset bypass actor derived from the id. `publisherIdentity` is gone. |
| [GAP3](gaps/GAP3-declarations-are-optional.md) | `declarations` is optional and defaults to a folder HOSTS ships. | `declarations` is required by `checkGitHubApp`, `appIdentity` and `createReleaseTag`. Without it the call throws `HostsError` with `code: 'DECLARATIONS_REQUIRED'`. HOSTS ships no default. |

## What the DO does

- Removes `13-source/github-apps/` and the Publisher rule, renames `publisherIdentity` to `appIdentity`, makes `declarations` required.
- Re-aims the Cases that name the Publisher (TC3, TC6 and the CHG2, CHG3, CHG7 and CHG8 Change Cases, with their fixtures) at a generic example App declared in their own fixtures. A Case that exists only for the Publisher's own declaration moves with it (see Needs).
- Rewords REQ3 and the Publisher sentences of REQ2, REQ4, REQ5 and the intent as generic, in the same DO because they only say what the library already does with the Publisher as the example.

## Needs

- N1 (consumer of the Publisher, probably Engineering): holds the Publisher's declaration, its logo, the rule that the Publisher has exactly the ability `create-release-tag`, and the Cases for them, and passes its folder as `declarations`. HOSTS writes nothing into another package's folder. Until the consumer holds them, the Publisher's App id (an Owner step that is a WIRE, separate go) has no home outside HOSTS' history. Nothing in HOSTS waits on it.

## Files that leave HOSTS

The DO removes these, after the consumer has taken them (Engineering confirmed need N1, 2026-12-08: CHG18 places them under `engineering/.kaal/actors/publisher/`; a copy is in `/mnt/project-files/engineering/publisher-intake/`):

- `13-source/github-apps/publisher.json` and `13-source/github-apps/publisher-logo.png`.
- The rule for the App named `publisher` in `13-source/declarations.ts` (exactly the ability `create-release-tag`, a logo of its own).
- Cases about the Publisher itself: TC5 (CHG2 GAP2), TC21 (CHG7 GAP1) and TC22 (CHG8 BLK1), with the CHG2 GAP2, CHG7 GAP1 and CHG8 BLK1 declarations that they test.
- The Publisher-named negative fixtures `11-requirements/fixtures-publisher/` and the `publisher.json` of `fixtures-tag/declared/`, replaced by generic example Apps for TC3, TC6 and the tag Cases.

## Not here

Creating the App, recording an App id, any WIRE, ruleset, tag or publication.
