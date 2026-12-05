---
id: INT1
guid: faf5ae73-0f05-41f4-9fd7-da21996e9eb3
---

# CONTROLS checks evidence against criteria

A consumer declares what must hold. CONTROLS checks the evidence it is given against that rule and says `PASS`, `FAIL` or `UNKNOWN`. Evidence that is missing, invalid or incomplete is `UNKNOWN`, never `PASS` and never `FAIL`. A verdict derives from KAAL content and the declared rule only. CONTROLS does not decide enforcement: Engineering wires and enforces, and the common command semantics belong to SHARES.

**Verified by:** a consumer's agent, guided by the Skill, checks one observation against one rule and reports the verdict without turning `UNKNOWN` into a pass.
