---
id: CHG6
guid: 4c8e2a77-5b19-4d03-9e6a-1f3b7d0c2e84
---

# PLAN - HOSTS observes and retrieves what a distribution destination holds

## Why

Kai (D4 on #4152): HOSTS realizes the technical interactions with distribution destinations (npmjs now, other registries or private locations later), while PACKAGES owns the generic Pick, Pack, Ship, Confirm contract with no npmjs-specific semantics. The first governed publication, BOOTS 0.0.1-rc.0 on npmjs `next`, is published by hand by Kai, so Ship's staging is not needed. Confirm needs an observation of the destination and the bytes it holds, compared by PACKAGES with the Pack receipt. The consumer composes: HOSTS read, then PACKAGES confirm. PACKAGES agreed this scope (CHG10 amendment, TC28 feeds observations).

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-reaches-no-destination.md) | HOSTS reaches GitHub only. | REQ9: `destination read` and `destination retrieve`, npmjs the first adapter. |

## What HOSTS delivers

- A generic destination command with an adapter chosen by the destination's mechanism, and an npmjs adapter. Read only: nothing is staged, released, tagged or changed.
- The observation shape belongs to PACKAGES. HOSTS fills it and leaves a field null where the destination does not expose it. Retrieval reports the integrity computed on the retrieved bytes.
- UNKNOWN on missing or unclassifiable evidence, ERROR when the destination cannot be reached, never `absent` by default. A destination answer is verified like the tag answers of REQ5: only an answer that names the requested name and version counts.
- Cases run against a local fake registry only. No Case, and no DO, contacts npmjs. The npmjs adapter never reports `staged` (the public registry does not show it) and sends no credential.

## Out of scope

Staging and release (a later Change when Ship needs them), other adapters, credentials policy for npmjs, any publication, WIRE, permission or ruleset change. Ids follow Core's assignment at DO.

## Verification

The requirement Cases are part of this PLAN, RED today, so the DO has a target. TC20 verifies REQ9 through the public command only, against a fake registry (`11-requirements/fixtures-destination`), and covers: a published version reported with integrity, channels and availability from a single GET; absent name and absent version (not unknown); a field the registry does not list reported null; a server failure and an answer for another package are UNKNOWN, never absent; an untrusted endpoint is FAIL with no request and an unreachable one is an execution ERROR; retrieve writes the held bytes and reports the integrity computed on them, not the claimed one; retrieve of a version not held is FAIL and writes nothing; help. The change Case TC19 sits beside the gap and tests the delta: HOSTS reads what a destination holds and retrieves its bytes. All fail today because the command does not exist. No Case contacts npmjs.
