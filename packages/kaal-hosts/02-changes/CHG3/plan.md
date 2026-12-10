---
id: CHG3
guid: 51d2c9a4-805e-49da-87fe-44c6b883416c
---

# PLAN - HOSTS authenticates as a declared App and creates a release tag

## Why

Gate T of the first governed BOOTS 0.0.1-rc.0 publication needs operational tag creation, and the Publisher declaration and the ruleset alone are not enough (Owner, 2026-12-05). This is the smallest increment that makes the Publisher create a release tag. HOSTS exposes the reusable operations (authenticate as a declared App, create a release tag for an App that may), and the Publisher is a declared identity that uses them, not a hardcoded consumer-specific implementation. The increment is: the authentication it needs (increment 2 of [CHG2](../CHG2/plan.md)) and the creation (increment 3), as one Change because neither is useful without the other. HOSTS owns the GitHub integration only. What is published, when, and with whose go stay with PACKAGES Ship and the Owner. Clean refactor: nothing is copied from the legacy GitHub App adapter, Core or Controls.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-publisher-cannot-authenticate.md) | The Publisher is declared and its identity reported, but HOSTS authenticates as no declared App. | REQ4: one reusable operation proves a declared App's identity and obtains a narrowed token, and sends it only to GitHub or loopback. |
| [GAP2](gaps/GAP2-publisher-cannot-create-tag.md) | No HOSTS operation creates a release tag. | REQ5: `kaal-hosts github-app create-tag --app <app>`, a reusable operation for any declared App that holds the ability. |
| [GAP3](gaps/GAP3-commands-follow-no-contract.md) | The kaal-hosts commands follow no shared command contract. | REQ6: SHARES command semantics (one result, exit codes 0 to 3) and mandatory help, adopted without importing SHARES. |

## Scope kept small

- Two reusable operations and one write (the creation of a tag reference). No update, no delete, no force, no annotated tag, no release object, no other ability. Least privilege: contents write and metadata read, narrowed to one repository, for one operation.
- Tags are immutable: HOSTS never moves or deletes one, and an existing tag is refused.
- The key comes from the environment only and the token lives in memory only. The production key (`KAAL_APP_KEY`) goes only to `https://api.github.com`; a loopback test origin takes only a separate test key (`KAAL_APP_KEY_TEST`), so a production credential can never reach a test endpoint. HOSTS stores no secret and reads no key file.
- The API origin cannot be chosen freely: only `https://api.github.com` or a loopback origin for tests, and redirects are never followed. No credential can reach an untrusted destination through a configurable endpoint.
- The tag-name pattern is the consumer's policy, passed as `--pattern` (Ship passes Engineering's `releaseTagPattern`). HOSTS does not read Engineering's files.
- Command semantics come from SHARES, and this plan restates none of its vocabulary or exit mapping. HOSTS consumes the SHARES library and duplicates none of it, not even temporarily. SHARES depends on nothing, so there is no cycle. The CHG2 commands move to it in this DO.
- The common abstraction grows only by what these requirements need. Grants for other abilities and the AID and PUSH migration stay later Changes.

## Amendment: the CHG2 commands keep their content, in the shared shape

Moving the CHG2 commands to the SHARES contract (GAP3) changes where their output sits, not what it says. `publisher identity` prints its result and the identity report (`kaal-hosts/publisher-identity@1`) is the result's `detail`, so a consumer reads `detail` instead of the whole line. An unrecorded App id is UNKNOWN evidence, and a Publisher that is not valid is a failed result with no `detail`. `github-app check` keeps its `verified` and `failed` wording in the diagnostics, so TC2 and CHG2's change Cases stay as they are. Only TC3 and TC6 change, to read the result, and TC3 still skips as UNKNOWN until the App id is recorded. The consumers of the report (Engineering's TC1 step) read `detail`. TC7 also gains the missing import of the fixture key it already uses.

## Verification

REQ Cases TC7, TC8 and TC11 use the public command only, against a local fake GitHub that records every request (fixtures beside the Cases). The change Cases TC9, TC10 and TC12 sit beside the gaps and test the delta. All are RED today. What GitHub says is classified by what it establishes (CPO review of the DO): an established negative is a finding, an unexpected or server-error answer is UNKNOWN with nothing written, an unreachable GitHub is an execution error, and a creation is reported only when GitHub returns the very ref and commit asked for. Each negative scenario (wrong App id, wider installation, no key, production key on a test origin, a redirect, untrusted origin, outside the pattern, no pattern, an App that may not, existing tag) asserts a named diagnostic, the exit code and that nothing is written, so a missing command cannot satisfy it. No file stores a status.

The fake proves the command's behavior, not GitHub's. That the real App can create a tag, and that a writer without bypass cannot, is the later controlled trial on a disposable tag: evidence, not a Case, and part of the WIRE.

## Block on SHARES

[BLK1](blocks/BLK1-shares-command-contract.md) is the need for the SHARES command contract. HOSTS reads the supplier's evidence only through the Observer report of the SHARES Cases for exit codes (TC301, `d1bc0005-e98c-4c74-9c0c-e89f28c4cc50`), the result envelope (TC302, `2380de1b-e90c-4dbf-bbf2-f761082c26be`) and help (TC308, `1ee08847-558a-4328-ad90-83e79bc1dc1e`). HOSTS imports no SHARES Case and verifies none of them. The block Case reads the report passed to it and requires a complete report and a successful execution of every supplier Case. A missing or incomplete report, a Case that did not execute successfully, and an absent or UNKNOWN Case give UNKNOWN before any RED or GREEN is read. The Change is BLOCKED as a whole while it is RED or UNKNOWN, so the DO starts only after the SHARES contract is on main. No partial DO.

## The App is not a blocker for DO, and the WIRE

DO needs no App. After DO, Kai creates the Publisher App with Contents write and Metadata read only, installs it on this repository, records the App id in a reviewed change, and puts the private key in the Ship environment's secret (`KAAL_APP_KEY`, production only). Engineering's creation ruleset names the App as its one bypass actor. Each of these is a WIRE and needs Kai's separate go. Until the App id is recorded, TC3 stays UNKNOWN and the command refuses.

## CI evidence

The need is CI evidence for these Cases (need N1 of CHG2). Engineering chooses the execution mechanism. GUARDS is preferred but not mandatory.

## Out of scope

Ship and Confirm, publishing to npmjs, any ruleset, creating or installing the App, and any real tag. Ids follow Core's assignment at DO.

## Withdrawn by CHG12

HOSTS is a library and has no command layer (GAP3 and BLK1 (the SHARES command contract) and CHG4's BLK1 are withdrawn with it, with their Cases). The requirement they served, REQ6, now says HOSTS depends on no KAAL package.
