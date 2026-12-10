---
id: REQ12
guid: 90a73d3c-d45c-4170-8b5e-6f9c08a6fd17
---

# REQ12 - A Skill tells an agent how to reproduce and fix its own CI failures

A failing CI check is a pointer: it sends an agent to the Skill of the capability that owns the failing row, and the Skill is enough to act on it. The Skill standard therefore says that every capability's Skill, in a reference linked from its `SKILL.md`, tells an agent how to reproduce and fix that capability's own failures on a local checkout:

- the command its CI row runs, in the form an agent can run locally (the capability's own command, with the arguments the row passes);
- what has to be in place first (for example the locked install), so a local failure is not a setup failure;
- how to read the answer: PASS, FAIL, UNKNOWN and ERROR (the SHARES exit codes), and that UNKNOWN or ERROR is never "fixed" by editing the check;
- the fix loop: reproduce, change the source rather than the check or its evidence, verify again, and report what the CI row will see.

The guides Skill states this standard and points to a reference that carries it. GUIDES' own Skill follows it for its own rows. The standard asks no other capability to change before it does so itself, and `verify skill` does not judge it (a later Change decides whether it should).

The permanent Case that reads the Skill the agent reads is added by the Change that delivers it ([CHG14](../02-changes/CHG14/plan.md)).
