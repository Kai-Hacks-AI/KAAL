---
id: release/CTL46
title: verify Integration checkpoint
description: It reveals whether a promotion candidate integrates with the main that is now, from evidence of this candidate tip and this main tip.
type: preventive
status: designed
has: [release/I71]
stations: [Promoting:preventive]
evidence: [fixture:8, real:2, provoked:1:fail]
---
# release/CTL46 verify Integration checkpoint

A control owned by release management. It judges the checkpoint of the CPO handover (30 Nov) from facts that already exist and adds no check of its own: whether the candidate contains main or its SYNC has merged (Hosting's compare read), whether integration ran on the combined state (`verify Sync` of the SYNC; for a collector that already contains main, release/CTL37, release/CTL41 and the merge queue's full suite, release/C172), whether the evidence names the candidate tip and the main tip it was judged against, and whether conflicts are visible in the SYNC. Missing, failed, incomplete or stale evidence is a `hold`, never a pass. A pass means the evidence holds. It authorizes nothing and merges nothing.

**It is advisory, not an enforced gate, and nothing in this record says otherwise.** The record declares the station it belongs to (Promoting). Whether it runs, and in which mode, is the flag of release/CTL46 at Promoting in `engineering/flags.json`, which Engineering owns and which has no row for it yet; without a row it does not run. It is not wired into any workflow or ruleset. Wiring it is a second stage under its own Owner go (release/C227).

Its judgment is `decideNext` of `05-src/promotion-raise/next.mjs` (verdict: `advance` is PASS, `hold` is REPORT, facts that cannot be read are UNKNOWN). Verification: release/T1908 to T1915 are the eight scenarios of the handover, and release/T1916 checks this record. The `evidence` line is the minimum the control asks for (controls/F30) and not what exists today: eight fixture runs (T1908 to T1915 green), two real runs (the Dispatcher's decision, on a candidate, read from its report, twice) and one provoked failure (T1913 red when failed evidence is read as success). The control stays `designed` until the real runs exist.
