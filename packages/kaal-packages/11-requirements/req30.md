---
id: REQ30
guid: 836c6a30-2ab3-4b73-bdcc-4e71b0fe919d
---

# REQ30 - A package delivers its consumer AGENTS.md, apart from the AGENTS.md its development uses

A package has two different AGENTS.md. The development one sits at the root of the source package and guides the agents that work on the package. The consumer one guides the agents that use the delivered package, and the delivered package carries it at its root as a sibling of `skills/`. A package declares the source of its consumer AGENTS.md in its build declaration, and PACKAGES places that file at the root of the delivered package, so the delivered `AGENTS.md` is always the declared file and never the development file. The file is covered by the receipt and its content integrity like every other delivered file. A declaration whose source is missing, is not a file, or lies outside the package yields no successful receipt. A package that declares no consumer AGENTS.md is delivered as before.
