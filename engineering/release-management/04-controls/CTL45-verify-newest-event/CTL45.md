---
id: release/CTL45
title: verify Newest event
description: It prevents a run that a later run of the same workflow supersedes from finishing as the verdict of a pull request.
type: preventive
status: designed
has: [release/I50]
stations: [Collecting:preventive, Hotfixing:preventive, Promoting:preventive, Wiring:preventive]
evidence: [fixture:1, real:2, provoked:1:fail]
---
# release/CTL45 verify Newest event

A preventive control, owned by release management. Its purpose: when a later run of the same workflow for the same pull request enters the concurrency group, the earlier run is cancelled, so it does not finish as the verdict (release/D12). The guarantee is entry order into the group, which GitHub documents and which can differ from the order in which events were dispatched; the control does not claim that the newest event always wins. It is not a verdict about the content of a pull request; it protects every verdict of the workflow it is wired into. Two properties of the plain workflow stand beside it and are not claims of this control: each entry binds its judgment to the head of its own event and refuses to judge when the pull request has moved, and the auto-merge method is read when the run judges (release/CTL39).

Its implementation is Wiring: the `concurrency` group of the workflow source, `branching-plain.yml`, one group per pull request named for the workflow (`branching-plain-<number>`, because a group is shared across workflows and the legacy workflow's group must not cancel it) with `cancel-in-progress: true`. This record states the purpose, the owner and the verification; it does not repeat the workflow. The first workflow it covers is the plain Branching check of the replacement of the `pull_request_target` workflow (release/C153, check 2), so it has the one Intent that asks for that replacement, release/I50, like release/CTL37, release/CTL38 and release/CTL39, which stay independent of it.

Verification: release/T1900 reads the source and says the group and the cancellation are present and that the entries, the aggregator and the permissions are unchanged; release/T1320 holds the same three properties on the legacy source until its retirement. The `evidence` line is the minimum the control asks for (controls/F30), not what exists today: one fixture run (T1900 green on the corrected source), two real runs (a run of the installed corrected workflow cancelled by a later run of the same group for the same pull request, read from the run list, twice; a cancelled run shows cancellation, not the order of entry) and one provoked failure (T1900 red on a source with no group, as it was on `main` before the DO). The control stays `designed` until the real runs exist, which needs the WIRE that installs the source.

It has no judging entry of its own, so it adds no flag. It gates only through the workflow it is part of, which a WIRE installs under the Owner's go.
