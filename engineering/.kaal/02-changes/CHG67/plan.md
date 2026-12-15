---
id: CHG67
guid: 1d2ab42b-a448-43ce-986c-960d504828d1
---

# PLAN - the workflow judgement is a table by capability, and an agent is told where to look

## Why

Kai (2026-12-15, after the first real run of `verify engineering workflows`): the summary should be a table by capability with a traffic light and one summary line, and it must give an agent enough to drive a fix: the agent is pointed at the JSON, with a clean hint where to look. The judge of CHG65 and the row of CHG66 report the truth; what they report is hard to read and hard to act on. Read on main: the summary lists findings, the JSON `result` is a job output only, a finding is prose (rule, verdict, reason), and the three `github*.yml` workflows of CHG39 WIRE-A are judged unowned.

## From

1. The summary is a list of findings with no view per capability and no single line.
2. A finding names a rule and a reason, not the item of the standard, where it is, what was expected and what was observed.
3. The JSON is a job output, not something an agent can fetch, and nothing tells an agent where it is.
4. The `github*.yml` workflows have no owner in `engineering.conf`.

## To

1. **One value, three layers.** The judge's JSON is extended (GAP3) and a script `render-judgement.sh` renders the summary from it (GAP1, GAP2), so the table, the detail and the JSON cannot disagree (STD1 item 4): a summary line, a table by capability and for Engineering with 🟢 PASS, 🟡 UNKNOWN, 🔴 FAIL and · where nothing can be judged yet, and each capability's findings collapsed under it. The columns are workflow, conf, shape, lanes and other, and the overall light is the worst of every applicable item of the standard (a violation outside the named columns turns it red, an UNKNOWN never turns it green).
2. **Findings an agent can follow.** Each finding carries the standard item and the link to its line, where it is (file, job, step; null when unknown, never invented), what was expected, what was observed, and the owning capability.
3. **A clean hint.** The row uploads the one judgement file, the same value as the job output `result` and the source of the summary, as the artifact `workflow-judgement` (a failure to write or upload it is ERROR, as in CHG66), and the summary ends with one fixed line `For agents:` naming the artifact, how to fetch it (`gh run download <run id> -n workflow-judgement`), the standard file with its revision, and the fields of a finding (GAP4).
4. **Ownership.** `engineering.conf` lists the three `github*.yml` workflows as Engineering-owned until CHG39's WIRE-B (GAP5).
5. **What stays.** The row stays detective and non-blocking, the judge stays read-only and reads main's standard, and nothing is required or ratcheted. The JSON result of CHG66 keeps its existing fields.

## Because

A verdict that cannot be read at a glance is not used, and a finding that cannot be acted on is not fixed. Remediation is one Change per capability (step 4 of Kai's sequence); each of them starts from this JSON.

## Test Cases

[TC738](gaps/GAP1-the-summary-is-a-table-by-capability.case.test.ts) verifies [GAP1](gaps/GAP1-the-summary-is-a-table-by-capability.md); [TC739](gaps/GAP2-each-capability-has-its-findings-collapsed.case.test.ts) verifies [GAP2](gaps/GAP2-each-capability-has-its-findings-collapsed.md); [TC740](gaps/GAP3-a-finding-tells-an-agent-what-to-fix.case.test.ts) verifies [GAP3](gaps/GAP3-a-finding-tells-an-agent-what-to-fix.md); [TC741](gaps/GAP4-an-agent-is-told-where-to-look.case.test.ts) verifies [GAP4](gaps/GAP4-an-agent-is-told-where-to-look.md); [TC742](gaps/GAP5-the-github-workflows-have-an-owner.case.test.ts) verifies [GAP5](gaps/GAP5-the-github-workflows-have-an-owner.md). All five are RED today (no renderer, no new fields, no artifact, no owner entry). TC738 holds that a capability with a violation outside the named columns is red and one with only an UNKNOWN is yellow; TC740 holds that the judge computes that overall over a real tree; TC741 runs the step and holds that the artifact file, the job output and the summary are one judgement with the revisions, and that a failed write is ERROR.

They are Change Cases and die with the Change. The DO adds one standing Case beside the standard, **TC743**, `engineering/13-source/github/workflows/judgement-render.case.test.ts`, verifying STD1 (`5e0a19e5-6504-465a-8994-3b9291d03d45`) with the same scenarios, so the renderer and the extended JSON stay protected.

## Order

Collector `kaal/engineering/judgement-summary` from main. PLAN, DO, ACT, promotion, then WIRE (the renderer script and `engineering.conf` first, the updated judge script with them, then `kaal-engineering.yml`; the number of WIREs is decided when the DO exists, one per Change by default), each with Kai's own go.

## Out of scope

Any WIRE, a ratchet, a required check, any remediation of a workflow, a register of capabilities (the judge identifies capabilities by the folders under `packages/`; its weaknesses stay as reported), a baseline file, and a dependency on `kaal-tests`.

## Amendment 1 (Cases only)

Reading the DO against the Cases found two defects of the Cases themselves, not of the target. No requirement changes.

1. **TC740** (GAP3) used `echo done || true` as the example of a `|| true` the judge cannot classify. The judge, by CHG65 and its standing Cases, accepts `echo` as harmless, so the example was wrong. It now uses `somefn "$x" 2>&1 || true`, the example of the standing Case of CHG65 for an unclassifiable `|| true`. The expectation is unchanged: UNKNOWN in `other`, never green in `overall`.
2. **TC734** (the standing Case of the row of CHG66) fakes the judge with a result of the old shape (outcome, items, findings). The row of this Change reads the extended judgement (capabilities, engineering, counts) and refuses a verdict without it as ERROR, as it refused a verdict without items and findings. The faked results of TC734 now have the extended fields, and its fixtures copy the renderer when the source has it. Its assertions are unchanged: every verdict, the counts, the revision, reporting integrity and the non-blocking row stay as they were.
