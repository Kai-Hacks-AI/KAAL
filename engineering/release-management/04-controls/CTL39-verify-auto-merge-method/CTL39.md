---
id: release/CTL39
title: verify Auto-merge method
description: It reveals whether auto-merge is enabled with the method the flow of the pull request names.
type: preventive
status: designed
has: [release/I50]
stations: [Collecting:preventive, Hotfixing:preventive, Promoting:preventive, Wiring:preventive]
evidence: [fixture:2, real:2, provoked:1:fail]
---
# release/CTL39 verify Auto-merge method

A preventive control that gates nothing yet. `judge-auto-merge.mjs` reads its facts from Git and runs `autoMerge` of the Branching checker (engineering/github/lineage.ts) through the controls adapter, in detective mode while the check is not required. PASS: the rule holds. REPORT (FAIL in preventive mode): the rule does not hold, one finding with the checker's own message. UNKNOWN: a fact cannot be read; that never counts as a pass.

It is one of three controls of the replacement of the Branching check that runs on `pull_request_target` (release/C153, check 2), so it has the one Intent that asks for that replacement, release/I50. Its one fact that is not in Git, the auto-merge method, is read from the pull request when the run judges, never taken from the event, whose copy is as old as the event (release/D12; release/C223). It runs only when the workflow source `branching-plain.yml` is installed by a WIRE, and it gates only when a ruleset names its job; both need the Owner's go. Its delivery map row is written with that WIRE.
