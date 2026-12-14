---
id: REQ33
guid: b1c2b8d9-57f8-420f-8cdd-5fc4d2549538
---

# REQ33 - PACKAGES delivers its own consumer AGENTS.md

PACKAGES follows its own standard ([REQ30](req30.md)): it declares its consumer AGENTS.md in its build declaration, so that the `AGENTS.md` it delivers is the declared file written for the agents that use the delivered package, and never the development `AGENTS.md` of its repository package. Pick reports no advisory for PACKAGES itself.
