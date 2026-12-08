---
id: CHG7
guid: 78be7f1d-ba45-412c-9e35-7b0547b836fe
---

# PLAN - REQ3 states what HOSTS supplies, not what the Owner must still do

## Why

Kai (2026-12-07): a Case that sits in a target context and depends on a fact the Owner has not supplied should never have been on main. REQ3 and TC3 made "the Owner has recorded the Publisher App id" part of the target, so TC3 is UNKNOWN on main and turns every `kaal-tests verify` of HOSTS red (UNKNOWN exits 2). The App id is a need of the Change that enables the Publisher, not a property HOSTS can supply. The Publisher stays parked (an automation step, after the learning from the manual rc.0).

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-identity-waits-on-the-owner.md) | `publisher identity` is UNKNOWN while the Owner has not recorded the App id, and TC3 skips. | REQ3: the report is a complete statement of the declaration, `appId: null` and `bypassActor: null` until recorded, and the command passes. TC3 judges that and is GREEN. |

## What changes

- **Requirement:** REQ3 is narrowed in this PLAN (the sentence on the unrecorded id). TC3 is amended in this PLAN and is RED against today's command.
- **Moved out of the target:** "the Publisher App id is recorded" becomes block BLK1 of [CHG8](../CHG8/plan.md), the parked Change that enables the Publisher. Nothing else of REQ4 and REQ5 changes: an operation that needs the id (`create-tag`) still answers UNKNOWN `app-id-not-recorded` when it is not recorded, because that is an operation's honest answer, not a target.
- **DO (small, after this PLAN):** `publisher identity` passes with the diagnostic `app-id-not-recorded` and complete evidence when the id is null.

## Other target Cases that depend on a fact not yet supplied (read from main's collector)

TC3 is the only one that waits on a fact of the Owner. The others that can answer UNKNOWN depend on the host or the supplier, not on the Owner: TC17 (a host without `mkfifo` or an unusable temporary folder is UNKNOWN by REQ8, an honest host fact), the block Cases of CHG3 and CHG4 (UNKNOWN without the SHARES Observer report; they sit in a change context, which is where such a dependency belongs) and the legacy compatibility Case `test-cases/T1.test.mjs` (retires with the legacy lane). None needs a change here.

## TC17 on a host that cannot tell

TC17 skipped (UNKNOWN) when its own trial could not be carried out, for example where `mkfifo` cannot run, likely on a Windows host (the workflow's Windows report has not been read: the artifact could not be downloaded from here, so the actual outcome there is not verified). Under the same rule that is a target Case that is UNKNOWN. REQ8 now says a host that cannot carry out a trial reports `unknown` and that this is its complete answer; TC17 verifies agreement with trying it on the same host, so it is GREEN on every OS and RED only on a disagreement. The change removes a way to be UNKNOWN and adds no behaviour, so it has no new RED: the Case stays GREEN on Linux and its negative Cases (no `mkfifo`, no temporary folder) already assert `unknown`. The `host` command still exits 2 while a fact is unknown, which is HOSTS' own honest result and not a Case.

## Verification

TC3 (amended) verifies REQ3 through the public command and is RED today (the command is UNKNOWN). Change Case TC21 beside GAP1 tests the delta, RED today.

## Withdrawn by CHG13

HOSTS knows no Publisher (Kai, 2026-12-08). The Publisher change Case TC21 (GAP1) and its GAP1 declaration moved to the consumer of the Publisher (Engineering CHG18) with the Publisher's declaration and logo, and is no longer a HOSTS Case.
