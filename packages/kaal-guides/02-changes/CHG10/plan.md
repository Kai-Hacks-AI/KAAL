# PLAN - The Cases' conformance helper works with either SHARES

## Intent

Do not break main. SHARES CHG4 renames the question GUIDES' Cases ask SHARES: `kaal-shares check <file>` becomes `kaal-shares verify result --exit <code>` with the result on standard input, and SHARES keeps no alias. Main's GUIDES never calls `check` at runtime (the `kaal-guides` command uses only the library of its own vendored SHARES); only the Cases' conformance helper does. So the expand-and-contract is done on GUIDES' side first: the helper learns to ask either way, goes to main on its own, and only then can SHARES CHG4 promote alone without turning any GUIDES-touching PR red (the CI job installs main's SHARES over the bundled one). [CHG6](../CHG6/plan.md) later swaps the vendored tarball and drops the fallback.

## Current and target

Current: `conformance()` in `11-requirements/test-cases/fixtures/command.mjs` writes the command's output to a file and runs `kaal-shares check <file> --exit <code>`. Against a SHARES that has only `verify result` it gets a usage error, so every Case that uses it (TC7, TC8, TC12 and others) reads RED instead of judging the command.

Target ([REQ3](../../11-requirements/req3.md), unchanged: conformance is judged by SHARES, never re-implemented here): the helper asks `verify result --exit <code>` with the command's last stdout line on standard input first. If that answers with a verdict (an outcome), it is the verdict. If it answers without one (an unknown command is an ERROR execution), the helper asks `check <file> --exit <code>` as before. A verdict from either is used as given; if neither answers with one, the Case stays UNKNOWN as today. The helper restates no exit-code or envelope mapping.

## Gap

| Id | What | Case |
|---|---|---|
| GAP1 | the helper only asks the old question | TC42 |

TC42 gives the helper a SHARES stand-in that knows only `verify result`, and one that knows only `check`, and expects the verdict of each. It also gives it a SHARES where `verify result` returns a genuine FAIL and the legacy `check` would return PASS, and expects FAIL to be kept and `check` never asked (the stand-in logs each question). RED today for the first. The existing Cases (TC7, TC8, TC12 to TC18) stay GREEN against the bundled SHARES, which knows only `check`.

## No block

Nothing here depends on another delivery. The order across packages is: this Change on main, then SHARES CHG4 alone, then CHG6 (block: SHARES CHG4 on main), then SHARES removes `check` when nothing on main calls it. Status: not blocked.

## DO

Change `conformance()` as described and nothing else. No change to the command, the rules, the Skill or the vendored tarball. When CHG6 lands, its DO removes the fallback.

## Scope

The Cases' helper only. The replaced joint promotion (SHARES CHG4 with GUIDES CHG6 as one step) is superseded by this order; closing or retargeting it is for Promoting and SHARES.
