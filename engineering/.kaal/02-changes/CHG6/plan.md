---
id: CHG6
guid: 6aa76f0b-c110-4e10-a0f3-19d0cb1fbb49
---

# PLAN - ruleset sources carry the station names of the live rulesets

## Why

Kai renamed the live rulesets to station numbers (12-06): `10 - integrating`, `30 - wiring`, `40 - promoting`, `50 - publishing`; the numbers only sort them in the GitHub UI and the names follow the lane design. The one ruleset whose source lives in the repository, `engineering/.kaal/config/rulesets/publishing-immutability.json` ([CHG1](../CHG1/plan.md)), still says `publishing: immutability`, so source and live disagree on the name. A source that the next upload would rename back is a trap.

## From

`publishing-immutability.json` has the name `publishing: immutability`. No Case judges the name of a ruleset source.

## To

The source file's `name` is `50 - publishing`, the name of the live ruleset 28836930. Rule: the name of every ruleset source under `engineering/.kaal/config/rulesets/` is `NN - station` (two digits, a space, a hyphen, a space, one lowercase word), the pattern of the live names. Only the `name` field changes; rules, conditions, bypass and enforcement stay byte for byte. The file name stays. The upload is not part of this Change: the live ruleset already carries the name, so nothing is uploaded and no WIRE is needed.

## Because

A source of truth must agree with what is live, and the next ruleset sources (creation, `00 - hotfixing`, `20 - testing`, `40 - promoting`) should start from one naming rule.

## Case

[TC11](gaps/GAP1-ruleset-source-names.case.test.ts) verifies [GAP1](gaps/GAP1-ruleset-source-names.md). It reads every ruleset source and expects its `name` to match the station pattern. It is RED today (`publishing: immutability`). TC8 of CHG1 reads rules, not names, and stays GREEN.

## Out of scope

Renaming or retiring any live ruleset, the legacy Cases of release/C106 (stage ruleset names: they judge the old stage names and retire with the stage rulesets), and the stations' source files not yet written. Ids follow Core's assignment at DO.
