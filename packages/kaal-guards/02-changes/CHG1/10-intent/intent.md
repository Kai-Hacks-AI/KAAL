---
id: INT1
guid: da4cf47f-743c-4e7b-88f0-202a5081d7c4
---

# GUARDS = protection you can discover

GUARDS protects: a protection point is a place where something is protected, the checks it uses and whether it is active. GUARDS keeps those protection points in one register and answers, from files and without opening every workflow:

- where does a protection apply,
- what does it protect,
- which checks does it use (tests, controls or custom checks, named by the consumer),
- is it active, and
- the other way round: for a given check, which protection points use it.

GUARDS stands alone. It needs no TESTS, no CONTROLS and no Engineering. It reports plain facts and never judges: a check's result is read by a consumer and judged by CONTROLS. Preventive, detective, corrective and directive are classifications of a control, not GUARDS semantics. Consumer policy and wiring stay with the consumer (Engineering); GUARDS is one way to make them discoverable, never a mandatory intermediary. Commands follow the SHARES contract by reference.

The first demonstration is Engineering's narrow hotfix journey (BUG2): the protection points of admission into `hotfixing` and of exit into main are listed, each with its checks and whether it is active, and a check can be traced back to them. GUARDS does not create `hotfixing`, the workflow or the ruleset.

**Verified by:** a clean consumer's agent, guided by the Skill, lists the protection points of a fixture workspace, asks which of them use a given check and which are active, and reports what could not be established without calling an unestablished point active.
