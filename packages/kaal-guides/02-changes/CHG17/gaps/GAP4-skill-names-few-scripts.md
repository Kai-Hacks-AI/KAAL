---
id: GAP4
guid: 6e1d3b9a-2f47-4c58-8a0b-5d7c9e413f26
targets: [9781ea62-f590-494d-80e2-e1ef236dcdb3]
---

# GAP4 - The Skill needs a binary in its body, and `scripts/` carries no instructions of its own

`SKILL.md`'s "Done" section tells the agent to run `npm exec --offline -- kaal-guides verify skill`, so at the Skill arm (no binaries) the body cannot be followed on its own, and nothing at its end points to `scripts/`. `scripts/` has no `AGENTS.md` saying which script serves which job, and `help` gives one description line for all three commands, not what each is for and when to use it.
