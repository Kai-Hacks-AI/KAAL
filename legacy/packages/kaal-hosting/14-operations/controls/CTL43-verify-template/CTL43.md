---
id: hosting/CTL43
title: verify Template
description: It reveals a committed pull request template that is not the render of its declaration, and a ratchet allows the unpaired templates and types known at adoption until they are paired.
type: preventive
status: designed
has: [hosting/I26]
evidence: [fixture:10]
strategy: ratchet
baseline-source: packages/kaal-hosting/14-operations/controls/CTL43-verify-template/baseline.json
owner: hosting
exit: The accepted baseline is empty, so the filter and the baseline file are removed and the control is a plain preventive control, or verify Declarations takes over the pairing.
---
# hosting/CTL43 verify Template

A preventive control on a ratchet, and it blocks nothing yet. `verifyTemplate` (Hosting's generator judging its own output) takes the declared types and the committed texts of the templates and writes findings: `differs:<file>` where a committed template is not exactly the render of its declaration, and `unpaired:missing:<file>` or `unpaired:undeclared:<file>` where a declared type has no template or a template has no declaration. Its verdict is PASS, FAIL, or UNKNOWN with its cause, which never passes. When no template has a declaration it says UNKNOWN and still lists every unpaired item.

The ratchet is the controls library's, over the findings of the head, with the unpaired ones known at adoption allowed. A difference is never allowed. The census that records today's unpaired templates and types, the baseline file and its first history line are written by Hosting's adopting Change, not by the Change that declares this control; no baseline is written here.

It judges only what its generator promises: the templates people read are what the declaration says. The body of a pull request, the rules of a type and the policy of a consumer are judged by the consumers' own controls, which stack beside this one on the same pull request: `verify Body` judges the body against the same declaration, and `verify Declarations` judges the pairing, which this control reports until that one exists.

The ratchet is declared here and nowhere else: no `:ratchet` station, no third mode and no deadline. It operates only once Engineering adapts it (the facts from a revision, the declarations read from base) and Release names its station, and a flag enters it in a mode; each is its own Change and the Owner's go. It has one Intent, hosting/I26.
