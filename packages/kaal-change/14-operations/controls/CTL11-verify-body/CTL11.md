---
id: change/CTL11
title: verify Body
description: It reveals when the body of a pull request does not hold the chapters its type declares, however the pull request was raised.
type: detective
status: designed
has: [change/I37]
evidence: [fixture:10]
---
# change/CTL11 verify Body

A detective control, advisory. For the body of a pull request of a given type it says PASS (the declared chapters, in order, each with text; the declared visible text; nothing else), FAIL naming the type and each finding (`missing-chapter`, `extra-chapter`, `repeated-chapter`, `out-of-order`, `empty-chapter`, `stray-text`, `missing-visible`), or UNKNOWN with its cause (a type not given or not declared, an invalid declaration, a body that is not text), never a pass. `type: none` given explicitly is not applicable. It judges the pull request itself and never assumes that a template was used. It gates nothing.

Judge: `lib/verify-body.mjs`. The entry and the facts (the type from Release's envelope, the body from GitHub) belong to Engineering's adaptation, as its own Change; this record declares no entry and no flag.
