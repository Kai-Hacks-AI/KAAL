---
id: change/CTL14
title: verify Red Added
description: It reveals when an allowed RED is added to the planned-red list of a Change outside a PLAN.
type: detective
status: designed
has: [change/I40]
evidence: [fixture:5]
---
# change/CTL14 verify Red Added

A detective control, advisory. For the planned-red list of a Change (`<change folder>/planned-red.json`, schema `kaal-change/planned-red@1`, entries `{ id, reference }`) at the base and at the head of a phase, it says PASS (a PLAN or PLAN amendment may add; every other phase adds nothing, removal and no change being not judged here), FAIL naming each `added-outside-plan` entry (a new entry, or an entry whose `reference` changed, in a DO, ACT, Hotfix, WIRE, Promotion or SYNC), or UNKNOWN with its cause (a kind that is not `planned`, including `regression`, `accepted` and `known`; a phase not given or not known; a list that is not the schema; an entry without id and reference; an id twice), never a pass. It gates nothing.

The rule is Change's. Controls' generic ratchet judges the records and knows no kinds and no PLAN; this judge imports nothing from it. `regression-red` has no agreed owner and is not judged here.

Judge: `lib/red-added.mjs` (`judgeRedAdded`). The entry and the facts belong to Engineering's placement, as its own Change; this record declares no entry and no flag.
