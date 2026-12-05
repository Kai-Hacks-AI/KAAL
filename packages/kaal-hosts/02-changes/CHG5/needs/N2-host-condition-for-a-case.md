---
id: N2
guid: df408cc5-7351-434e-9a57-069d4b8293ae
need: a Case can state that it applies only where a HOSTS host fact holds, and the Observer reports it as not applicable, never as GREEN or as UNKNOWN, on a host where the fact does not hold
role: supplier (TESTS)
---

# N2 - A Case that applies to some hosts only

HOSTS states a need and places nothing in TESTS' folders. OS-specific Cases of HOSTS (for example Windows executable lookup, or POSIX signals) must not fail or turn UNKNOWN on the other operating systems, and must never pass there. TESTS owns the Case standard and the Observer report, so the shape is TESTS' choice. A need only: no solution, no status and no Case pointer.
