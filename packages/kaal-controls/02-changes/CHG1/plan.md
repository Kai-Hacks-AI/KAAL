---
id: CHG1
guid: 96bf3eb6-98be-415f-8bef-2cab00ad2cf6
---

# PLAN CHG1 - kaal-controls, a fresh start: the way of working first, then one detective control

## Why

CONTROLS was built once before, in the old way: machinery first, a control per idea, and CI wiring that outran the evidence. That attempt holds many good ideas (see the [backlog](../../01-backlog/backlog.md)), and the Owner has since set the way to drive a capability: the Skill leads, the command is a help for a consumer that wants a result, and a Change is small (TESTS CHG12 is the pattern). On main there is no new kaal-controls and nothing uses one: the legacy package sits in `legacy/packages/kaal-controls`, and no workflow, script or package calls a new one. This PLAN proposes the exact minimum to start again. It follows HOSTS, SHARES, GUIDES, TESTS and RELEASES on main and invents nothing beyond what is stated here.

## The move: current to intended

Current truth: no `packages/kaal-controls` on main. Intended truth: [10-intent](../../10-intent/intent.md) and [11-requirements](../../11-requirements/REQ1.md) to REQ4, each with its permanent Test Case beside it. This folder holds the delta, four gaps, each with a change Test Case that dies with the Change:

- [GAP1](gaps/GAP1-the-way-of-working-is-not-a-skill.md), the Skill. Target REQ1.
- [GAP2](gaps/GAP2-no-standard-command.md), `help` and `verify self`. Target REQ2.
- [GAP3](gaps/GAP3-nothing-detects-required-cases.md), `detect required`. Target REQ3.
- [GAP4](gaps/GAP4-independence-undeclared.md), independence. Target REQ4.

The four target Test Cases are RED today (the Skill and the command do not exist). The change Test Cases read the Observer report and validate its schema first (`kaal-tests/observer@1`, `complete`, `cases`, `execution`): a foreign or unreadable report establishes neither GREEN nor RED and the Test Case is UNKNOWN (skipped). in a valid report an established RED target Test Case (RED and executed) keeps the gap open even when other evidence in the report is incomplete; GREEN closes it only with a successful execution and a complete report; anything else is UNKNOWN (skipped).

## The minimum

1. **Skill first.** `skills/kaal-controls/SKILL.md` teaches that CONTROLS directs, prevents, detects and corrects (the four terms define the capability; it is not a judge), with one section per type saying when it applies: **direct** (tell what must be so), **prevent** (stop what must not happen), **detect** (find what is not as it must be), **correct** (put right what was found). It teaches the way of working: validation is deterministic against explicit rules, never discretionary; GREEN evidence needs a successful execution; UNKNOWN is never a pass; an established failure is not hidden by unrelated missing evidence; and a failing row names the verdict and points to this Skill without authorizing remediation. This is the way of working; it needs no command. The Skill carries one worked example (`references/worked-example/`: pass, fail and unknown inputs for `detect required`) that the requirement Test Case runs for real; its wording is not tested, and whether an agent follows it is claimed only after a rehearsal that needs the Owner's go.
2. **The standard minimum package.** `kaal-controls help` and `kaal-controls verify self`, the standard of every KAAL command (SHARES: `kaal-shares/result@1`, exit 0 to 3, help; `verify self` as SHARES REQ18).
3. **ONE outward verb: `kaal-controls detect required`.** It reads one JSON object from standard input, `{"required": [guids], "report": <kaal-tests/observer@1>}`, and returns a SHARES result: PASS when every required Test Case is GREEN with a successful execution in a complete report; FAIL when a required Test Case is established RED (RED and executed), whatever else is missing; UNKNOWN for anything not observed or not valid; ERROR for wrong use. Stdin and no file handling follow `kaal-shares verify command` (SHARES REQ14).
   **First subject only.** `detect required` is the first subject; every other subject is a later Change.
   **Why this subject.** It is the smallest real one: every later control (a gate on a Change, a ratchet, a debt rule) first has to say whether Test Cases that must be GREEN are GREEN, and the Observer report already exists as the contract between TESTS and any consumer of it. It needs nothing but SHARES. It was also the primitive of the old CHG1, so the idea is kept and the machinery around it is not.
4. **Independence.** CONTROLS imports no other capability (the report is data, not a TESTS import), no file or process module, and no Git or GitHub. SHARES is the one dependency, consumed as the published `@kaihacksai/kaal-shares` (a declared dependency resolved from the npmjs registry with an integrity digest; no vendored tarball, path or URL; the requirement Test Case verifies the origin).

## Needs (stated, not solved here)

- **Engineering: a `KAAL controls` workflow row.** One row `detect required` in the workflow `KAAL controls` (Engineering's naming: family verb plus subject), validated by Engineering against the Workflow Standard: a one-line verdict first (`PASS`, `FAIL` or `UNKNOWN: <cause>`) and, on a non-pass, the pointer `→ skill kaal-controls`. Engineering supplies the rule (which Test Cases are required) and the Observer report; CONTROLS supplies the detective control. The row, its wiring and any required-check change are Engineering's and each WIRE needs the Owner's own go. Note: the Workflow Standard (Engineering CHG35) is cited by CHG36 and GUIDES CHG14 but is not itself on main yet; the row wording must be checked against it when it lands.
- **PACKAGES** carries the declared build and the Skill into the tarball; **SHARES** (published) supplies the contract; **TESTS** supplies the Observer report. None is a runtime dependency of CONTROLS except SHARES.

## Later Changes (named, not planned)

`prevent <subject>`, `correct <subject>`, `direct <subject>`, and further `detect` subjects. The debt concept (planned, known, accepted, regression, and the one-move rule) and the Defect and release cases arrive as subjects of these verbs only on a demonstrated consumer need. Nothing is built for them now.

## Proposed handling of the old collectors

Nothing is closed by this PLAN. The [backlog](../../01-backlog/backlog.md) lists every old collector and PR as an S-item with its recorded commit and the idea it carries, so no idea is lost. Closing them needs the Owner's yes.

## Blocks

[BLK1](blocks/BLK1-shares-published.md), from SHARES: the published `@kaihacksai/kaal-shares` is available on npmjs (rc.0, dist-tag `next`) and its availability is shown by publication evidence (the Confirm result of PACKAGES, `kaal-shares/result@1`, handed in by the consumer); presence on main is not publication evidence. The block names the need only. Its block Test Case validates the supplied Confirm result and stays UNKNOWN until one is supplied, and the Change is blocked as a whole, so the DO is not ready, while the block Test Case is not GREEN.

## Status

PLAN only. The DO needs this PLAN merged on main and a go; the Skill eval after the DO follows the pattern of TESTS CHG12 (GUIDES owns eval creation, REVIEWS running). Not here: the DO, any workflow or WIRE, any ruleset, release or publication.
