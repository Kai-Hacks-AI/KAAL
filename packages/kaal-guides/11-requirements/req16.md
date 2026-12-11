---
id: REQ16
guid: 9781ea62-f590-494d-80e2-e1ef236dcdb3
---

# REQ16 - The Skill tells the agent which script to use, and when

The step from Skill to Script in the eval escalation ([REQ10](req10.md)) only helps if `SKILL.md` guides the agent well on the scripts. The built Skill's `SKILL.md` therefore names every command the package's `help` lists under Usage, as `kaal-guides verify <name>`, and says in the same place what each is for and when to use it (a Skill to check, an installation to read, an eval folder to check), including what its answer means. A command that `help` lists and `SKILL.md` does not name is a gap in the Skill, not in the agent.

[TC68](../02-changes/CHG17/gaps/GAP4-skill-names-few-scripts.case.test.ts) shows it while the Change is open.
