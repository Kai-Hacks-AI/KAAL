---
id: INT1
guid: 42a8168d-da67-473b-bcb5-2ec4f0b8c458
---

# INT1 - An agent writes a good Skill

DRAFT, for the Owner to word. An agent that has only the installed package, and no KAAL repository, can author a Skill that other agents can use: it knows what the Agent Skills standard asks, what a good description and a good body look like, and it can check its work deterministically before it hands it over.

---
id: INT2
guid: 464def6e-3631-4130-911c-c1d1db258e24
---

# INT2 - A failing check tells the agent how to fix it

DRAFT, for the Owner to word. When a Skill fails a check, in CI or on the agent's own machine, the failing row says what is wrong and what to do about it, and `verify self` says whether the package itself can be trusted. An agent that reads the answer can fix the Skill without a human in the loop.

---
id: INT3
guid: 76102947-605a-4d00-bbbe-e9c22efda4b0
---

# INT3 - A capability can be evaluated fairly

DRAFT, for the Owner to word. Any package can be evaluated in four arms (Bare, Agents, Skill, Script) on tasks that come from why the capability exists, hard enough that the arms can differ and never made up for being easy to score. GUIDES teaches how to write such an eval and checks that its definition and its run conform, so that a package is published only on evidence of what it actually adds.
