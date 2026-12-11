---
id: REQ30
guid: 836c6a30-2ab3-4b73-bdcc-4e71b0fe919d
---

# REQ30 - A package delivers its consumer AGENTS.md, apart from the AGENTS.md its development uses

A package has two different AGENTS.md. The development one sits at the root of the source package and guides the agents that work on the package. The consumer one guides the agents that use the delivered package, and the delivered package carries it at its root as a sibling of `skills/`. A package declares the source of its consumer AGENTS.md in its build declaration, and PACKAGES places that file at the root of the delivered package, so the delivered `AGENTS.md` is always the declared file and never the development file. The file is covered by the receipt and its content integrity like every other delivered file. A declaration whose source is missing, is not a file, or lies outside the package yields no successful receipt. A package that declares no consumer AGENTS.md is delivered as before.

**Target invariant and transition.** The invariant is that a development AGENTS.md is never delivered as consumer guidance. Delivering the declared file is how a package meets it. Until the capabilities have declared theirs, a package that delivers an `AGENTS.md` without the declaration is a legacy delivery: it is not refused, and it is not silent either. Pick keeps its verdict and reports an advisory that names the undeclared `AGENTS.md`, so a caller can see the debt without anything breaking. Turning the advisory into a refusal is a separate decision of the Owner and is not part of this requirement.
