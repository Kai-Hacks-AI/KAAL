---
id: controls/CTL7
title: equivalent Run completed
description: It reveals that an equivalent Job Run has already completed, so the Actor does not repeat it.
type: detective
status: designed
has: [controls/I81]
---
# controls/CTL7 equivalent Run completed

A detective control with one property: whether a complete Job Report of an equivalent Run exists in a ledger of Reports (controls/F305). PASS when none does, FAIL when one does, UNKNOWN when the Run is invalid or the ledger is not a reliable list of valid Reports. It judges, it prevents nothing: recording once under the idempotency key is the consumer's preventive enforcement through Hosting. It reads no state itself; the consumer supplies the Reports. It is declared `designed` until the library of this Change exists.
