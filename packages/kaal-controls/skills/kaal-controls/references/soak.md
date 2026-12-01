# Soak

To soak a control is to seek operational knowledge of it before it blocks anything. A control that has never run without blocking has not shown that it runs, that it gives a verdict, or that its verdict can be read. The first time anyone learns that it works is then the first time it stops someone's work.

## The minimum

`soakProven(runs)` in `scripts/stamp.mjs` is true when at least one earlier run did not apply (`applied` is false, an advisory run) and gave a verdict that is not UNKNOWN. `judgeStamp` uses it: a control declared preventing, with no such run, carries the reason `unproven-preventing`.

What is proof: one advisory run that gave PASS, REPORT or FAIL. What is not: no run at all, a run that applied, a run whose application is unknown, a run with no verdict, and a run whose verdict is UNKNOWN. No run is no proof, and UNKNOWN is never read as a pass.

`unproven-preventing` is not a failure of the control. It is the absence of evidence that the control works. The way out is to run the control advisory, read what it said, and only then declare it preventing.

## What the minimum does not do

A proof is evidence that the control produced a verdict. It is not evidence that the verdict was correct, and it is not readiness to graduate: a control can give a wrong verdict every time and still be proven in this sense.

It does not count runs, so one advisory run is enough and a second adds nothing. It does not ask for distinct revisions, and it does not tolerate or forbid false positives. It does not decide when a swap may retire the control it replaces. Those belong to your acceptance criterion, for example a number of successful runs on distinct revisions, which you set and judge. A fuller judge may follow in this library.

## The opposite

Assuming that a control works is not knowing that it works. A control that is declared preventing on belief, never observed, is the case this minimum makes visible.
