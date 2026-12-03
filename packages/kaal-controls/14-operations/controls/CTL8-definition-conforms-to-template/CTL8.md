---
id: controls/CTL8
title: definition conforms to template
description: It reveals a Job Definition that goes beyond the standard Template of its Actor.
type: detective
status: designed
has: [controls/I84]
---
# controls/CTL8 definition conforms to template

A detective control with one property: a Job Definition conforms to the Job Template it names, at the revision it names (controls/F312). PASS when it conforms, FAIL with each problem when it does not, UNKNOWN when the Template or the Definition is invalid or the Definition does not name this Template at this revision. It judges and prevents nothing: commissioning a Run only from a conforming Definition is the consumer's wiring. It is declared `designed` until the library of this Change exists.
