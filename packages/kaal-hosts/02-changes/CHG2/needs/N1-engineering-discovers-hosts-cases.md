---
id: N1
guid: e2cb4511-9439-4ae2-b585-2b5379b0b981
need: CI runs the Cases of kaal-hosts (REQ2, REQ3 and the change Cases of CHG2) through "KAAL guards" (kaal-guards run, GUARDS PLAN #3983) on the pipeline Engineering declares, and retains the run
role: consumer (Engineering)
---

# N1 - CI runs the HOSTS Cases through KAAL guards

HOSTS states a need and places nothing in Engineering's folders. Today CI's `run Cases` job reports an empty run for HOSTS CHG2, so an empty report is not verification. The legacy carried-Case lister is not extended (Owner). CI evidence for the new packages comes from `kaal-guards run` (GUARDS PLAN #3983), wired as "KAAL guards", which runs the pipeline Engineering declares. Until that runs these Cases, the evidence is local (Node v24.23.0 through the HOSTS runtime) and the DO is not verified in CI. A need only: no solution, no status and no Case pointer.
