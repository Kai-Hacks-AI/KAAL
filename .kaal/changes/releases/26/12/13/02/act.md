# ACT - kaal-releases CHG12: one delivery, one complete route

This retrospective covers [CHG12](../../../../../../../packages/kaal-releases/02-changes/CHG12/plan.md): the PLAN [#5042](https://github.com/Kai-Hacks-AI/KAAL/pull/5042) and the DO [#5069](https://github.com/Kai-Hacks-AI/KAAL/pull/5069), both on main. Evidence stays in the Cases and the DO record, not in this file.

## Liked

The CPO's ask was a clarification of existing Intent, Requirement and Architecture, and inspecting what RELEASES already said showed the Requirement did not hold: a delivery of paths with different complete routes passed whenever each route had the hop. Naming that as one gap with one RED Case kept the change small and no new object was created.

## Learned

- A route set is a set of distinct lines, each with its steps in order: line order and repeated lines do not make a different route. The CPO's two follow-ups (line order, then duplicates) were both about what "the same complete route" means; I confirmed the duplicate case by reading the code and then fixed it, rather than assuming validation rejected it.
- The architecture statement lives as a sentence in REQ3, not in a new `12-architecture` object; that is the Owner's call when it is wanted.

## Lacked

Engineering's presentation of the split guidance on GitHub (CHG55) is theirs; nothing else is missing here.

## Longed For

One shared canonical form for a config's routes, used by the nested-config tightening check and this rule alike.

## Closed

CHG12 is closed. The debt marker in the approved `plan.md` names TC31, now GREEN; it dies with the Change. No WIRE, ruleset, tag or publication.
