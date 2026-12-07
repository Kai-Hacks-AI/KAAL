# PLAN - kaal-controls CHG3: the debt engine

## Why

Cases are RED, UNKNOWN or GREEN, and some non-GREEN Cases are allowed for a while. Kai (7 Dec): debt is the one concept (planned, known, accepted and regression are all debt, they differ in origin, not mechanics), and one capability owns the strategy and its engine, so it is never done differently elsewhere. Everyone else only runs it. That owner is CONTROLS. TESTS verifies and observes; CONTROLS never "checks": its controls are **direct, prevent, detect and correct** (Kai, 7 Dec), and its commands use exactly those verbs.

## What

`kaal-controls detect debt <rule.json> <report.json>`: the detective control that tells allowed non-GREEN from a surprise. The report is the TESTS Observer report (`kaal-tests/observer@1`). The rule is `kaal-controls/debt@1`: the phase, and one list per kind, each supplied by the declaring capability and carried by the consumer. This Change amends the earlier CHG3 (planned kind only): same engine, same envelope, three more kinds. It is amended, not superseded: its Cases, `stale` and `unrecorded-red` findings and the precedence rules stay.

```json
{ "schema": "kaal-controls/debt@1", "phase": "plan" | "do",
  "planned": ["<Case guid>"],
  "known": [{ "case": "<guid>", "defect": "<id>" }],
  "accepted": [{ "case": "<guid>", "owner": "<who>", "exit": "<when it ends>" }], "ceiling": ["<guid>"],
  "release": "<version>", "regression": [{ "case": "<guid>", "release": "<version>" }] }
```

Every list is optional; an absent list is an empty one. **The lists present are the station policy**: Engineering decides which kinds may pass at a station (a collector PR, a promotion to main) by which lists it supplies. A kind it does not supply is not allowed there, and its RED is `unrecorded-red`. CONTROLS decides nothing about stations.

| Kind | Means | Declared by | Owner and exit | Ends |
|---|---|---|---|---|
| planned | A Case of an open Change whose RED is on purpose | CHANGES (gaps, blocks, targets), assembled by the consumer as `planned` | The open Change; exit is its DO | The Change closes at its ACT and leaves the list. At phase `plan` a GREEN planned Case is `stale`; at `do` GREEN is repayment |
| known | A Defect that is recorded and not yet fixed | DETECTS (the Defect and the Case that verifies it) | The Defect record; exit is its fix | The verifying Case is GREEN on main and the entry leaves with the fix. A GREEN known Case is `stale` in every phase. No status field |
| accepted | A RED the Owner accepts | The Owner; where it is recorded is open and not CONTROLS's | The named owner; the entry states its exit | The exit happens. It only shrinks: an entry the `ceiling` (accepted at the last promotion) does not name is `grown`. GREEN is `stale` |
| regression | A deliberate break at a release | RELEASES | The release; the entry names it | The release ends. An entry of another release than the rule's `release` does not apply (its RED is unrecorded). GREEN is `stale` |

**Findings.** FAIL: a RED Case no list allows (`unrecorded-red`); a repaid Case still declared (`stale`); a `grown` accepted entry. A failure established by itself (a Case reported RED and executed) is never masked by an unrelated UNKNOWN or an incomplete run. UNKNOWN, never PASS: an incomplete or foreign report, a declared Case missing from it or UNKNOWN, a list that is malformed, an entry without its Defect, owner, exit or release, a debt kind or phase the engine does not know. PASS: valid and complete report, no finding.

**Result.** SHARES `kaal-shares/result@1`, restated nowhere; the kinds and their Cases and the findings go in the opaque `detail` (`kinds`, `findings`). Exit codes and help are SHARES's.

**Consumer obligation.** The consumer derives each list from the declaring capability's own records and removes an entry when its debt ends. CONTROLS reads no CHANGES, DETECTS, RELEASES or TESTS layout and cannot judge this; the obligation is documented in the command's help and Skill.

**One move at a time (Kai, 7 Dec).** Debt has two moves, adding and removing, and a step is one OR the other, never both, so repaid debt cannot hide new debt. That is a judgement of a move between two declarations, so it is the preventive control: `kaal-controls prevent debt <base-rule.json> <head-rule.json>` lists the entries added and removed and FAILs a step that does both (`mixed-move`), a Case moved from one kind to another included. It PASSes a step that only adds, only removes or changes nothing; a malformed declaration is UNKNOWN. `detect debt` judges one state and does not report moves. This narrows `prevent debt` to exactly this; whether adding is allowed at a station stays the station policy above. Engineering supplies the base (the target branch) and the head, and wires it; each WIRE needs Kai's go.

**The other verbs.** `detect debt` and `prevent debt` (one move) are built here. Direction and correction (repaying and removing entries) are further increments of the same strategy, each its own Change. GUARDS registers the safeguard; Engineering composes and wires it, and each WIRE needs Kai's go.

## Where

`packages/kaal-controls`, in the sources CHG1 delivers (`13-source`). The engine reads the report and the rule and nothing else: no TESTS, CHANGES, DETECTS or RELEASES import or layout, no Git, no GitHub, no OS command.

## Prior art

Ported where it fits: from `judgeRedRatchet`, the reading of the Observer states and the rule that UNKNOWN is never PASS. Changed on purpose: the legacy judge answered UNKNOWN first and hid a RED; here an established unplanned RED is FAIL whatever else is UNKNOWN. Not ported: the hand-kept red list and the list-lifecycle diffing of `kaal-change/lib/planned-red.mjs`.

## Blocks

BLK1 SHARES result contract, the only block. The Change is blocked as a whole while the BLK1 Case is not GREEN.

## Requirements and Cases

[10-intent](10-intent/intent.md); REQ1 to REQ10 in [11-requirements](11-requirements/), each with an executable target Case through the public interface; GAP1 to GAP10 in [gaps/](gaps/), each with its own Case. REQ7 to REQ9 and GAP7 to GAP9 are the known, accepted and regression kinds; REQ10 and GAP10 are the one-move rule. All are RED today.

## Out of scope

Implementation, the CI wiring (WIRE), the direct and correct verbs for debt, where the Owner records acceptance, and any change in the TESTS, CHANGES, DETECTS, RELEASES or Engineering folders.
