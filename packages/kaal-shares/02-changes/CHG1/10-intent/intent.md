---
id: INT1
guid: 97933924-195b-4770-a5c3-c8a59b3aeb12
---

# SHARES holds what KAAL capabilities genuinely share

One result contract, so that no capability invents its own. A command prints one structured result and exits with a code. Execution status (did the tool run), evidence outcome (`PASS`, `FAIL`, `UNKNOWN`) and judgement conclusion (a reviewer's words) are three different things and stay apart. `UNKNOWN` never becomes `PASS` or `FAIL`, and evidence that is invalid or incomplete is never conclusive. SHARES serves any consumer, depends on no capability and does nothing machine-specific.

**Verified by:** review of the package against the capabilities that use it (CONTROLS, GUARDS, TESTS, REVIEWS): each can state its commands in the SHARES contract without adding a rule of its own.
