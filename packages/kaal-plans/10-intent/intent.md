---
id: INT1
guid: 4822f134-232e-4548-a7fd-1da682a7f6de
---

An agent can write a Change that moves a package from its current truth (`main`) to its intended truth (the solution folders), so that anyone reading it sees what the Change closes and what it waits on. kaal-plans declares how a Change reads. It never observes a run, never judges whether a Change is blocked, ready or done, and never imports another capability.

**Verified by:** an agent guided by the Skill writes a Change for a stated gap that passes the conformance Cases P1 to P6 (RH1).
