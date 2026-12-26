---
name: eval-level-intent-measurement
description: follow-up of CHG29: the evaluation-level kaal.intent route still covers INT3 without a measurement
---
# Backlog: evaluation-level intent statements and INT3

CHG29 (REQ24) makes a task's citation of INT3 count only with a declared contrast and a recorded measurement. The other route, an evaluation-level `kaal.intent` entry `{ guid, covers }` (CHG19), is left as it is: its `covers` text is a statement, not a measurement, so it can still cover INT3 without evidence.

Why it was left: RH2 and RH3 cover INT3 only this way. They are accepted evidence, and RH3's targeted baseline is RH2 passing the definition gate. Requiring a measurement there would turn their verdicts UNKNOWN and invalidate the RH3 targeted evaluation by a standard that did not exist when they were accepted. CHG29 states that it re-evaluates nothing and changes no RH1 to RH3 evidence.

Boundary of the exception: it applies to the evaluation-level `kaal.intent` route and to INT3 only; every task citation of INT3 needs the contrast.

Open decision for the Owner (a separate Change, with its own PLAN): either close the route (an evaluation-level INT3 entry needs the same fair contrast and a recorded per-arm measurement) and decide how RH2 and RH3 are treated (history, re-evaluation or an explicit legacy mark), or keep it as a documented compatibility route.

Backlog item only: no PLAN, no Change.
