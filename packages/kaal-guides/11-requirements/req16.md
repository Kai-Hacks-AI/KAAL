---
id: REQ16
guid: 9781ea62-f590-494d-80e2-e1ef236dcdb3
---

# REQ16 - The Skill stands on its own and ends by pointing at the scripts directory

The step from Skill to Script in the eval escalation ([REQ10](req10.md)) only helps if each layer does its own part. `SKILL.md` is written outside in and stands on its own: at the Skill arm the agent has no binaries, so everything it needs to do the work and to know it is done is in `SKILL.md` and the references it links (the rules, what done means, how to read a result). `SKILL.md` names no command and no script: its **last section** only points at the `scripts/` directory, in a few lines.

`scripts/` carries its own instructions, an `AGENTS.md`, which says which script serves which job and when to use it, and each script explains itself through its own help (what it is for, when to use it, what its answer means). A script added to the package is explained there and by its help; `SKILL.md` stays unchanged.

[TC68](../02-changes/CHG17/gaps/GAP4-skill-names-few-scripts.case.test.ts) shows it while the Change is open.
