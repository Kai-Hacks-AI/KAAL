---
id: change/CTL12
title: verify Planned Red
description: It reveals when a phase changes the planned-red list of a Change in a way the phase may not.
type: detective
status: designed
has: [change/I38]
evidence: [fixture:9]
---
# change/CTL12 verify Planned Red

A detective control, advisory. For the planned-red list of a Change (`<change folder>/planned-red.json`, schema `kaal-change/planned-red@1`, entries `{ id, reference }`) at the base and at the head of a phase, it says PASS (a PLAN or PLAN amendment only adds, a DO only removes, an ACT leaves an empty list as it is, a Hotfix, WIRE, Promotion and SYNC leave it as it is, no register change being always legitimate), FAIL naming each finding (`removed-entry`, `changed-entry`, `added-entry`, `open-entry`, `register-changed`, `not-emptied`, `many-in-one-commit`), or UNKNOWN with its cause (a list that is not the schema, an entry without id and reference, an id twice, a phase not given or not known), never a pass. An abandoned Change, stated as a fact, may empty the list in one step. It judges the lifecycle of the list only; whether a listed Case is RED in a plain run is the lane's judgment (Engineering, Controls). It gates nothing.

Judge: `lib/planned-red.mjs` (`judgePlannedRed`, `judgeSteps`). The entry and the facts belong to Engineering's placement (C57), as its own Change; this record declares no entry and no flag.
