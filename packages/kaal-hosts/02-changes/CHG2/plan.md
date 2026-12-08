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
| [GAP1](gaps/GAP1-no-github-app-abstraction.md) | HOSTS declares no GitHub App. | One declaration per App and `kaal-hosts github-app check <app>` (REQ2). |
| [GAP2](gaps/GAP2-no-authorized-publisher.md) | No authorized Publisher identity exists. | The Publisher is declared with the one ability `create-release-tag` and its own logo, and `kaal-hosts publisher identity` reports it (REQ3). |

## Increments

The common abstraction is delivered in increments, and **this Change delivers the declaration only**. It does not deliver the abstraction and does not claim to.

1. **Declaration (this Change):** the App declaration, its check, the Publisher identity report and the logo.
2. **Reusable authentication (later Change):** minting, grants and refusing a token used outside what it was minted for.
3. **Release tag creation (later Change):** the Publisher's first GitHub call, through that authentication.
4. Further Publisher GitHub abilities, and the AID and PUSH migration, each their own Change.

## What Engineering reads

Two things, kept apart. The **identity report** (`kaal-hosts publisher identity`) is the fact Engineering's consumer step compares with the creation ruleset's one bypass actor. The **verification evidence** is the Observer report of TC3 (guid `25d17dd1-4185-4634-94f6-06be29a4a415`), which says whether HOSTS's own Publisher declaration is sound. Neither package imports the other, and HOSTS reads and changes no ruleset. A missing App id is UNKNOWN, never GREEN.

## Verification

REQ Cases TC2 and TC3 sit beside their requirements and use the public commands only. The change Cases TC4 and TC5 sit beside the gaps and test the delta. All are RED today (the command does not exist) and no file stores a status. After DO, TC3 stays UNKNOWN until the Owner records the App id.

## Logo

The Publisher declares a logo of its own, a PNG that is square and at least 200 by 200 pixels, so it is recognizable in GitHub. DO delivers the asset. HOSTS uploads nothing: the Owner sets it in the App's GitHub settings.

## Not a blocker for DO

DO needs no App. The App id exists only after Kai creates the Publisher App, and he records it in a reviewed change. Creating and installing the App and any permission are a later WIRE with Kai's separate go, not a condition of this declaration DO. Proof that the App can create a tag and nothing else is a later controlled trial on a disposable tag: evidence, not a Case.

## Scope

PLAN only: no DO, no App, no installation, no ruleset, no tag. Not in this Change, each its own later Change: the increments 2 to 4 above. Ids follow Core's assignment at DO.

## Withdrawn by CHG13

HOSTS knows no Publisher (Kai, 2026-12-08). The Publisher change Case TC5 (GAP2) and its GAP2 declaration moved to the consumer of the Publisher (Engineering CHG18) with the Publisher's declaration and logo, and is no longer a HOSTS Case.
