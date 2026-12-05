---
id: CHG2
guid: 0d8b4a52-6c0e-4c1f-9b53-3f5a1d7e2a64
---

# PLAN - HOSTS owns the GitHub App abstraction and the Publisher identity

## Why

Owner decision (Kai, 2026-12-05): the Publisher App is the authorized actor for release tag creation. The Publisher is an Actor, not a new capability. Every KAAL operation on GitHub goes through HOSTS, which takes over the common GitHub App abstraction from the former CORE. HOSTS owns that abstraction and the Publisher's GitHub integration, not the Publisher's publishing responsibilities (what is published, when, with whose go). Engineering's PLAN [#3973](https://github.com/Kai-Hacks-AI/KAAL/pull/3973) gives release tag creation exactly one bypass actor, and its TC1 (`6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e`) must verify the authorized Publisher identity, not only the number of bypass entries. Engineering states that as a block on HOSTS. This PLAN is the supplier's answer, and it unblocks the first governed publication of BOOTS 0.0.1-rc.0.

## Clean refactor

The earlier attempts (the GitHub App adapter in `kaal-hosting`, App and actor code in Core and Controls, the legacy Release C254 to C258 path and the publisher probe) are read for needs only. Nothing is copied: HOSTS writes its own small abstraction and the legacy code retires in later, separate Changes. The legacy threads stay stopped.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-github-app-abstraction.md) | HOSTS declares no GitHub App. | One declaration per App and `kaal-hosts github-app check <app>` ([REQ2](../../11-requirements/req2.md)). |
| [GAP2](gaps/GAP2-no-authorized-publisher.md) | No authorized Publisher identity exists. | The Publisher is declared with the one ability `create-release-tag` and its own logo, and `kaal-hosts publisher identity` reports it ([REQ3](../../11-requirements/req3.md)). |

## The need Engineering reads

The enduring Case [T3](../../11-requirements/test-cases/T3.test.ts), guid `25d17dd1-4185-4634-94f6-06be29a4a415`, identifies the authorized Publisher. Engineering's consumer step runs `kaal-tests observe` on it and compares the report's `bypassActor` with the creation ruleset's one bypass actor. Neither package imports the other, and HOSTS reads and changes no ruleset. A missing App id is UNKNOWN, never GREEN.

## Verification

REQ Cases T2 and T3 stay through the public commands only. The change Cases T4 and T5 sit beside the gaps and test the delta. All are RED today (the command does not exist) and no file stores a status. Only the Owner can record the App id, so T3 stays UNKNOWN after DO until then.

## Logo

The Publisher declares a logo of its own, a PNG that is square and at least 200 by 200 pixels, so it is recognizable in GitHub. DO delivers the asset. HOSTS uploads nothing: the Owner sets it in the App's GitHub settings.

## Status: BLOCKED on the Owner for one fact

- The **App id** exists only after Kai creates the Publisher App. He records it in a reviewed change. That creation, its installation and any permission are a WIRE and need Kai's separate go after DO.
- Proof that the App can create a tag and nothing else is a later controlled trial on a disposable tag. It is evidence, not a Case.

## Scope

PLAN only: no DO, no App, no installation, no ruleset, no tag. Not in this Change, each its own later Change: the tag-creation operation itself (Publisher's first responsibility, as a HOSTS GitHub call), token minting and grants, further Publisher responsibilities, and the AID and PUSH migration. Ids follow Core's assignment at DO.
