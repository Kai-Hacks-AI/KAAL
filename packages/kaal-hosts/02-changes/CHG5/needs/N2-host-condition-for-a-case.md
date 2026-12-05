---
id: N2
guid: df408cc5-7351-434e-9a57-069d4b8293ae
need: a Case can state that it applies only where a HOSTS host fact holds, and the Observer reports it as not applicable, never as GREEN, only on a host where the fact is established as not holding. Where the fact is unknown on that host, the Case is UNKNOWN and is never reported as not applicable
role: supplier (TESTS)
---

# N2 - A Case that applies to some hosts only

HOSTS states a need and places nothing in TESTS' folders. OS-specific Cases of HOSTS (for example Windows executable lookup, or POSIX signals) must not fail or turn UNKNOWN on a host where its fact is established as not holding, and must never pass there. Missing evidence must not reduce coverage silently: an unknown fact is UNKNOWN, visibly. TESTS owns the Case standard and the Observer report, so the shape is TESTS' choice. A need only: no solution, no status and no Case pointer.
