---
id: CHG71
guid: b92585a8-df5d-4007-9abf-4f0385718c5f
---

# PLAN - kaal-publishing.yml states a failed registry read; no failure of a verify or a publish can read as success

## Why

The workflow judge reports one UNKNOWN for `kaal-publishing.yml` (standard item 5, positive evidence): the preflight reads the registry through HOSTS and ends that read with `|| true`, which the judge cannot classify as harmless or concealing. The CPO (issue #5226) asked for a narrowly scoped Change that corrects the failure masking and whose Cases show that a real verify or publish failure cannot be reported as success.

Read on main (`engineering/13-source/github/workflows/kaal-publishing.yml`):
- The preflight read of the registry (`viewPackage` of HOSTS) ends with `2>&1 || true`. A reader that fails writes no observation file, so the later facts read UNKNOWN and the step is BLOCKED. The outcome is therefore safe today, but the failure is named only on the runner's stderr: the summary says "the registry observation is missing or unreadable", never that the reader failed or with what status.
- The other `|| true` and `|| echo` in the workflow end `jq` extractions (the judge accepts those), and the stage and confirm steps already capture the status (`|| status=$?`, `|| prc=$?`) and fail on anything but a PASS of exit 0 (stage: `[ "$status" -eq 0 ] && [ "$outcome" = PASS ]`; confirm: `case "$prc:$pk_outcome"` turns any other pair into ERROR).
- A pass must be positive and complete evidence, never the absence of a failure (item 5), so the read that gates staging must say when it failed.

## From

A failing registry read is swallowed by `|| true`: no failure is stated, the judge cannot classify the line (item 5 UNKNOWN), and the Engineering half of the workflow standard cannot be fully green while it stands.

## To

1. The preflight read takes the status of the reader instead of discarding it: `read_status=0`, the node reader ends with `|| read_status=$?` (not `|| true`), and a non-zero status removes any observation file, so that a half-written file is never read as evidence.
2. The registry facts say it when the reader failed: when `read_status` is not 0 the UNKNOWN reason of the registry facts includes "the registry reader exited <status>", and the same sentence goes to the job summary. The outcome stays as strict as today (UNKNOWN blocks staging, exit 1); only the cause becomes visible.
3. No `|| true` follows a runner or a verification anywhere in the workflow. The `|| true` of the `jq` extractions stay (harmless by the judge's own rule), so the judge reports no item 5 finding for `kaal-publishing.yml`.
4. A failing or UNKNOWN `Ship` or `Confirm` stays a failing step: Cases show it, so the next Change that touches the workflow cannot turn it into a pass unnoticed.

Nothing else changes: not the guard, the pack step, the authorization or the policy files, no trigger, permission, job name or required check.

## Because

The standard says a failure is stated and never turned into a pass (item 5). The path to green for the Engineering workflows (TC725) is the drift and this finding of `kaal-publishing.yml`; this Change clears the finding and leaves the drift to its own WIRE, which needs the Owner's go. The WIRE of the corrected file is a later step and is not authorised by this PLAN.

## Test Cases

[TC763](gaps/GAP1-a-failed-registry-read-is-stated-and-blocks.case.test.ts) verifies [GAP1](gaps/GAP1-a-failed-registry-read-is-stated-and-blocks.md); [TC764](gaps/GAP2-a-failed-verify-or-publish-is-never-a-pass.case.test.ts) verifies [GAP2](gaps/GAP2-a-failed-verify-or-publish-is-never-a-pass.md); [TC765](gaps/GAP3-the-judge-finds-nothing-to-classify.case.test.ts) verifies [GAP3](gaps/GAP3-the-judge-finds-nothing-to-classify.md). TC763 and TC765 are RED today; TC764 pins what already holds (GREEN today) so that it cannot be lost: it shows the mechanism for the failure and publish paths, and is a Change Case that dies with the Change while the enduring coverage is TC734 and the Cases of CHG30 and CHG36. All run the real steps against throwaway fixtures. Shown before the PLAN is merged: a trial patch of the one workflow file (not committed) turns TC763 to TC765 GREEN (10 of 10) and leaves the 85 Cases of CHG30, CHG32, CHG36 and CHG65 GREEN, so the Cases can pass and nothing already covered is weakened. TC763 is the one Case of this Change that may be retired with the Change; the enduring evidence for the judge is TC734 and TC725.

## Order

The collector `kaal/engineering/publishing-failures` is cut from main. PLAN, then DO (the one source file `kaal-publishing.yml` and nothing wired), then ACT. The WIRE of the corrected `kaal-publishing.yml` is a separate PR with the Owner's own go and is not opened before the Change has landed and been verified.

## Out of scope

Any WIRE, workflow trigger, ruleset, required check, npm publication or change of the authorization, policy or protection evidence; the drift of the installed copy; any other workflow; the finding-count ceiling.
