---
id: INT1
guid: 4822f134-232e-4548-a7fd-1da682a7f6de
---

# PLANS: Prioritized Launch Agent Navigation System

The map, not the driver.

- **P, Prioritized:** an accepted intention, ranked by the Owner, not by PLANS.
- **L, Launch:** declares what must be true before launch (the blocks).
- **A, Agent:** written so any agent can read and verify it.
- **N, Navigation:** maps current truth to intended truth (the gaps).
- **S, System:** readiness is discovered by evidence, never tracked by hand.

A plan can be accepted without being authorized. Many accepted plans can wait, each declaring what needs to be true: the gaps between the current and the intended state, the prerequisites that hold the work up, and executable Cases that verify them. As other capabilities evolve, those prerequisites can be verified again, so readiness is discovered through evidence rather than tracked by hand. kaal-plans declares what planning content says, so an agent can write it and anyone reading it sees what the plan closes and what it waits on.

kaal-plans declares planning content and judges one thing: whether a plan is ready to go, from the Case outcomes an Observer reports. Observing whether it is true belongs to TESTS, enforcing the verdict (for example refusing a DO in CI) to CONTROLS and GUARDS, managing the progression of a Change to CHANGES, and authorizing implementation to the Owner. kaal-plans never observes a run, writes a status into a plan, judges anything else, or imports another capability.

**Verified by:** an agent guided by the Skill writes the planning content for a stated gap that passes the conformance Cases P1 to P4. RH1 records the observed difference with and without the Skill, including no difference.
