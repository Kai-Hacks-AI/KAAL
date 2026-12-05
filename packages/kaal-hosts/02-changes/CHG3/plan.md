---
id: CHG3
guid: 51d2c9a4-805e-49da-87fe-44c6b883416c
---

# PLAN - The Publisher authenticates and creates a release tag

## Why

Gate T of the first governed BOOTS 0.0.1-rc.0 publication needs operational tag creation, and the Publisher declaration and the ruleset alone are not enough (Owner, 2026-12-05). This is the smallest increment that makes the Publisher create a release tag: the authentication it needs (increment 2 of [CHG2](../CHG2/plan.md)) and the creation (increment 3), as one Change because neither is useful without the other. HOSTS owns the GitHub integration only. What is published, when, and with whose go stay with PACKAGES Ship and the Owner. Clean refactor: nothing is copied from the legacy GitHub App adapter, Core or Controls.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-publisher-cannot-authenticate.md) | The Publisher is declared and its identity reported, but nothing authenticates as that App. | REQ4: the Publisher proves its identity and obtains a narrowed installation token. |
| [GAP2](gaps/GAP2-publisher-cannot-create-tag.md) | No HOSTS operation creates a release tag. | REQ5: `kaal-hosts publisher create-tag`. |

## Scope kept small

- One command and one write (the creation of a tag reference). No update, no delete, no force, no annotated tag, no release object, no other ability.
- The key comes from the environment only and the token lives in memory only. HOSTS stores no secret and reads no key file.
- The tag-name pattern is the consumer's policy, passed as `--pattern` (Ship passes Engineering's `releaseTagPattern`). HOSTS does not read Engineering's files.
- The common abstraction grows only by what these two requirements need. Reusable grants for other abilities, and the AID and PUSH migration, stay later Changes.

## Verification

REQ Cases TC7 and TC8 use the public command only, against a local fake GitHub that records every request (fixtures beside the Cases). The change Cases TC9 and TC10 sit beside the gaps and test the delta. All are RED today. Each negative scenario (wrong App id, wider installation, no key, outside the pattern, no pattern, existing tag) asserts a named refusal on standard error and that nothing is written, so a missing command cannot satisfy it. No file stores a status.

The fake proves the command's behavior, not GitHub's. That the real App can create a tag, and that a writer without bypass cannot, is the later controlled trial on a disposable tag: evidence, not a Case, and part of the WIRE.

## Not a blocker for DO, and the WIRE

DO needs no App. After DO, Kai creates the Publisher App with Contents write and Metadata read only, installs it on this repository, records the App id in a reviewed change, and puts the private key in the Ship environment's secret. Engineering's creation ruleset names the App as its one bypass actor. Each of these is a WIRE and needs Kai's separate go. Until the App id is recorded, TC3 stays UNKNOWN and the command refuses.

## CI evidence

Through KAAL guards when it runs (need N1 of CHG2), not through the legacy lister.

## Out of scope

Ship and Confirm, publishing to npmjs, any ruleset, creating or installing the App, and any real tag. Ids follow Core's assignment at DO.
