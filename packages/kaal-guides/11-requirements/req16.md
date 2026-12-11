---
id: REQ16
guid: 9781ea62-f590-494d-80e2-e1ef236dcdb3
---

# REQ16 - The Skill stands on its own and ends with a small pointer to the binaries

The step from Skill to Script in the eval escalation ([REQ10](req10.md)) only helps if the two layers each do their part. `SKILL.md` is written outside in and stands on its own: at the Skill arm the agent has no binaries, so everything the agent needs to do the work and to know it is done is in `SKILL.md` and the references it links (the rules, what done means, how to read a result). Only the **last section** of `SKILL.md` points at the binaries, in a few lines, and names `kaal-guides help` as the place to start. The body before it never requires a command to be run.

The binaries explain themselves. `kaal-guides help` says, for every command it lists under Usage, what it is for and when to use it, and what its answer means (the exit codes are already there). `SKILL.md` therefore does not list every script or restate `help`: a command added to the package is explained by `help`, and `SKILL.md` stays unchanged.

[TC68](../02-changes/CHG17/gaps/GAP4-skill-names-few-scripts.case.test.ts) shows it while the Change is open.
