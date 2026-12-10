# PLAN - `verify skill` is GUIDES' standard row: it judges the locations it is given and knows no target

## Intent

Kai (2026-12-10): a capability does not know the details of where it is used, so its controls and tests are target agnostic, and Engineering, the consumer, wires them. The new CI concept has, for each package, a row `verify <cap> standard [targets]`: Engineering reads the targets from a per-package configuration in `.kaal/config/` (for GUIDES, `guides.conf`) and passes them to the capability's standard. GUIDES' standard is `kaal-guides verify skill <location>`. This Change aligns it with that row and nothing more.

## What GUIDES decides and what it does not

GUIDES decides what it judges and how it answers: the Skill at each location it is given, against the agentskills.io format and the LASER rules (REQ4), in the place the location itself shows (REQ7). It never decides **which** locations exist. It reads no configuration, names no target path, and has no default location. Engineering decides the list: where `guides.conf` lives, its format, how the nearest or main-only configuration is resolved, how it becomes arguments, the row's name and the "active change" branch that sits beside it. Those are stated as needs below, not placed here. The pattern is already on main in RELEASES [CHG3](../../../kaal-releases/02-changes/CHG3/plan.md) (`release.conf`, read from main, nearest wins); whether `guides.conf` follows it is Engineering's call.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-one-location-only.md) | `verify skill <location>` judges exactly one folder. A consumer with several Skills has to start the command once per Skill and combine the answers itself. | `verify skill <location>...` judges each given location and returns one SHARES result. PASS when every location passes; FAIL when any rule fails anywhere, with one diagnostic per violated rule that names its location; ERROR when any location cannot be judged (it does not exist, or the suite did not run), so a PASS is never reported for a Skill that was not looked at. Called with no location it stays a usage ERROR: an empty list is never a silent PASS. |

Everything else is unchanged and already holds: the place comes from the location's path (REQ7), the command reads no file but the Skills it is given, and one location behaves exactly as today. TC12 and the other REQ4 and REQ7 Cases are not touched. No Case is added for "knows no target": it is true today, so the DO adds it to the requirement Case, as a permanent property, not as a RED gap.

## What the DO does

- Extends the command to accept several locations as above. Diagnostics carry the location in their message when more than one is given (the diagnostic shape stays SHARES', no new field); one location prints what it prints today.
- Updates REQ4's text: "the Skill in that one folder" becomes "the Skill at each location it is given", and states that GUIDES knows no target. REQ4's guid is unchanged.
- Adds the requirement Case for the two permanent properties (several locations; no configuration read, a `guides.conf` beside the working folder changes nothing).
- Updates the Skill's help and its usage line. No change to the rules, REQ7, the place table or the workflow.

## Needs on Engineering (stated, not placed; every WIRE or ruleset step needs the Owner's own go)

- The per-package configuration `guides.conf` in `packages/kaal-guides/.kaal/config/` (or wherever Engineering puts it), its format, and how the targets reach `verify skill`.
- The `verify guides standard` row of the new CI shape, and the active-change branch beside it. An empty target list skips the row visibly; it is never a PASS from GUIDES.
- Nothing here asks Engineering to change before this lands: one location keeps working.

## Case

TC49 (GAP1) runs the built command with throwaway Skills: two valid locations PASS; one valid and one invalid FAIL with a diagnostic naming the invalid location; one valid and one that does not exist ERROR and not PASS; no location is a usage ERROR; and the SHARES result of each run conforms. RED today: a second location is a usage error.

## No block

Nothing here waits on another delivery. It touches the command and REQ4 only, not CHG11's or CHG12's files. Status: not blocked.

## Scope

GUIDES only. No workflow, WIRE, ruleset, publication or eval run.
