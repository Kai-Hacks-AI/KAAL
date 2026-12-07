# PLAN - GUIDES follows the shared command contract

## Intent

Address the external evaluation's result and help findings (evidence: [#4086](https://github.com/Kai-Hacks-AI/KAAL/pull/4086), RH2 run 261205-02) for `kaal-guides`. The contract belongs to SHARES (`kaal-shares/result@1`, exit codes 0 to 3, common help) and is referenced here, not restated.

## Current and target

Current: `verify` wraps `agentskills validate`, prints no result line, exits 2 for misuse and for a missing validator, and has no `help`. Target: [REQ3](../../11-requirements/req3.md). No CLI is added beyond `verify` and `help`; no new dependency beyond SHARES.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | no result line, exit 2 for errors | TC8 |
| GAP2 | no help | TC9 |
| GAP3 | documents do not point to SHARES | TC10 |
| BLK1 | SHARES delivered on main as a bundlable tarball | TC11 |

Target Case TC7 verifies REQ3 through the public command. All are RED today. TC11 reads a supplied Observer report and is UNKNOWN without one. Status: BLOCKED until an Observer report shows BLK1 GREEN. (Amendment: TC11 reads the Observer's real report shape, `cases` mapping each Case guid to GREEN, RED or UNKNOWN, with `execution` and `complete`, one report per supplier Case guid. It still never launches the Observer. TC11 evaluates every valid observation: an established RED is never masked by missing or UNKNOWN evidence from another supplier Case, FAIL takes precedence, then UNKNOWN, then GREEN.)

## Evidence

SHARES judges conformance: the Cases pass the command's last line and exit code to `kaal-shares check <result.json> --exit <code>` (found via `KAAL_SHARES_BIN` or PATH; unavailable means UNKNOWN, never GREEN) and do not duplicate exit-code or envelope mappings. GUIDES keeps its own expectations: a conforming Skill completes with PASS, a non-conforming one with FAIL, misuse or an unavailable validator is an ERROR execution (no outcome). The command driver lives with the permanent requirement Cases (`11-requirements/test-cases/fixtures/command.mjs`), so TC7 survives this Change's closure; the gap and block Cases die with it.

The upstream `agentskills` validator is an external prerequisite. Where it is not installed (for example the CI runner), the Cases that need a verdict on a real Skill read UNKNOWN, never RED or GREEN; the error paths (misuse, missing directory, missing validator) need no validator and stay decisive.

## DO

Bundle SHARES as decided, route `verify` and `help` through its library, add the pointers (README, AGENTS.md, SKILL.md, `references/evaluating-skills.md`). Confirm the exit-code and help behaviour on supported Node 24 (this PLAN's Cases ran on the local Node only). Independent of C2: the rehearsal layout and Skill digest stay there. No WIRE, no publication.

## Scope

Result and help conformance only.
