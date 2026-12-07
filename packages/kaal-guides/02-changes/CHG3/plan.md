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

Target Case TC7 verifies REQ3 through the public command. All are RED today. TC11 reads a supplied Observer report and is UNKNOWN without one. Status: BLOCKED until an Observer report shows BLK1 GREEN.

## DO

Bundle SHARES as decided, route `verify` and `help` through its library, add the pointers (README, AGENTS.md, SKILL.md, `references/evaluating-skills.md`). Confirm the exit-code and help behaviour on supported Node 24 (this PLAN's Cases ran on the local Node only). Independent of C2: the rehearsal layout and Skill digest stay there. No WIRE, no publication.

## Scope

Result and help conformance only.
