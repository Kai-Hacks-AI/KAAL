---
id: controls/CTL8
title: definition conforms to template
description: It reveals a Job Definition that goes beyond the standard Template of its Actor.
type: detective
status: designed
has: [controls/I84]
---
# controls/CTL8 definition conforms to template

A detective control with one property: a Job Definition conforms to the Job Template it names, at the revision it names, semantically and not only structurally: for each role it supplies a suitable Control, one whose declared type is the role's type and which claims to achieve what the role requires (controls/F312). PASS when it conforms, FAIL with each problem when it does not, UNKNOWN when the Template, the Definition or the declarations are invalid, the Definition does not name this Template at this revision or a Control has no suitability evidence. It judges and prevents nothing: commissioning a Run only from a conforming Definition is the consumer's wiring. It is declared `designed` until the library of this Change exists.
