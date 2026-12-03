---
id: controls/CTL7
title: equivalent Run completed
description: It reveals that an equivalent Job Run has already completed, so the Actor does not repeat it.
type: detective
status: designed
has: [controls/I81]
---
# controls/CTL7 equivalent Run completed

A detective control with one property: whether a complete Job Report of an equivalent Run exists in a ledger of Reports (controls/F305). PASS when none does, FAIL when one does, UNKNOWN when the Run is invalid or the ledger is not a reliable list of valid Reports. PASS means only that the supplied reliable Reports contain no complete Report of an equivalent Run: an incomplete Run can coexist with an effect already produced, so PASS never permits a retry, which belongs to the consumer's policy and safeguards. It judges, it prevents nothing: a preventive guarantee that the Work or its effect does not happen twice is a different thing, not supplied or claimed here, and recording a Report under an idempotency key through Hosting does not by itself give it. It reads no state itself; the consumer supplies the Reports. It is declared `designed` until the library of this Change exists.
