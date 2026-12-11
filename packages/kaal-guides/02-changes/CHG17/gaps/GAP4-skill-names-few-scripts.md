---
id: GAP4
guid: 6e1d3b9a-2f47-4c58-8a0b-5d7c9e413f26
targets: [9781ea62-f590-494d-80e2-e1ef236dcdb3]
---

# GAP4 - The Skill needs the binaries in its body, and `help` does not explain each command

`SKILL.md`'s "Done" section tells the agent to run `npm exec --offline -- kaal-guides verify skill`, so at the Skill arm (no binaries) the body cannot be followed on its own, and nothing at its end points to `kaal-guides help`. `help` lists three commands under Usage in a single description line and examples, but does not say, per command, what it is for and when to use it.
