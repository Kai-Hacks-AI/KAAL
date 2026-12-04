---
id: INT1
guid: 4822f134-232e-4548-a7fd-1da682a7f6de
---

An agent can write the planning content of a Change: the move from current to intended state, the gaps between them, the prerequisites that hold the work up, and the verification proposed for each. Anyone reading it sees what the plan closes and what it waits on. kaal-plans declares what that planning content says. It does not define the Change container, its lifecycle or its structure, and it never observes a run, judges whether a Change is blocked, ready or done, or imports another capability.

**Verified by:** an agent guided by the Skill writes the planning content for a stated gap that passes the conformance Cases P1 to P3. RH1 records the observed difference with and without the Skill, including no difference.
