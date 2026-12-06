---
id: INT1
guid: 45bfd06b-cd44-45ad-8b2e-10090abb2a72
---

# A hotfix is admitted on a shown Defect and leaves on a closed one

A hotfix is the shortest path to close one Defect on main. CONTROLS judges two moments from the Defect's verifying Cases (named by the consumer) and the Observer report, with nothing kept by hand: at admission the Defect is shown (its verifying Cases are RED), at exit it is closed (its Cases are GREEN and no longer listed).

**Verified by:** admission passes only on RED listed Cases; exit passes only on GREEN Cases that the head list dropped; a failure established by itself is not masked by unrelated UNKNOWN; anything unobserved or unreadable is UNKNOWN, never PASS.
