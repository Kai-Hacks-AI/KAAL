# C260 change

## Reason

A ratchet is temporary. `references/modes.md` says it ends when its baseline is empty, in one sentence, and leaves three things open. It does not name the cue, which the library already gives (`spent`, `then: 'preventive'`). It does not say who judges the ending (`judgeRetirement`, which fails when the history is removed). And it says "someone must notice an empty baseline", so a spent ratchet can sit for ever as a filter that no longer filters. Release's C230 hit the second gap. The Owner decided (30 Nov): a ratchet at zero is the cue to turn it into a pure preventive control; the library is loud about it so that the Skill has an easy task; the ratchet itself stays PASS, and a separate detective control goes red while a ratchet is spent and not retired; every ratchet uses the library and has one shape, so that control is straightforward to test and its output is a plain list (empty is green).

## PLAN

1. Record the intent I66, the Requirement F262 and the Cases T2023, T2024 and T2025 (plain `.test.mjs`), enduring and RED now.
   - T2023 holds the section `## How it ends` of `modes.md`: the cue, that the ratchet itself still passes, `judgeSpent` as the detective control for all ratchets with a plain list as its output, the retirement change that removes the baseline, the filter and the declaration fields but keeps the history ending at 0, `judgeRetirement` with its four reasons, an unreadable input never zero; no kind, record, control or path; and the section names no drift (see Amendment 1).
   - T2024 holds the behaviour of `judgeSpent({ ratchets })`: retired, running and no ratchets are PASS with empty lists; spent ones give FAIL with `spent-not-retired`, `then: 'preventive'` and the sorted names; unreadable ones with none spent give UNKNOWN and are listed; a spent one beside an unreadable one is FAIL and lists both; a malformed list, a repeated or empty name give UNKNOWN; the order of the ratchets changes nothing and a frozen input is accepted.
   - T2025 holds the source and the neighbours: `spent-ratchet.mjs` imports nothing, reads no file, clock, environment or network and names no kind, record, control or path; `judgeRun` and `judgeRedRatchet` still PASS a spent ratchet with `spent` and `then: 'preventive'`.
   - All three run GREEN against a scratch copy that holds the DO text. Each of these mutations is caught: a retired or running ratchet listed as spent, a spent one missed, the list not sorted, the order mattering, the unreadable listed as spent, UNKNOWN turned into PASS, an import or a clock in the script, a second export, the ratchet turned loud (`judgeRun` failing a spent ratchet), and in the section the cue, the detective control, the plain list, the history sentence, a retirement reason or the old "someone must notice" sentence changed.
2. `00-changes/C260-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C260`) lists T2023 to T2025. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/ratchet-red`: `scripts/spent-ratchet.mjs` is new (one pure function) and the section `## How it ends` of `references/modes.md` states the loop once, as F262 item 3 says, keeping the statements about the declaration and the deadline. The entries of the Cases leave `planned-red.json` and the mirror as each turns GREEN. Evidence in `change.md`: the package lane GREEN, no existing script changed, and the diff holding Markdown, Change files and the one new script.

## Not here

- The control that wires `judgeSpent` for the ratchets of a package (each owner's: CTL20 and CTL36 are Release's), and any gate that blocks on it.
- The exit of CTL20 (Release C230, which keeps the history as a record), and the readiness of any ratchet to end.
- Any change to the verdict of a ratchet judge, and any WIRE, flag, ruleset, promotion or publish.
- That an owner who reads the section does the right act: a Case shows the text and the judge, not the owner. It stays unknown until the first ratchet ends by it.

## Order

Independent of the 2 Dec delivery gates. Release's C230 amendment cites this section.

## Evidence (DO)

- `scripts/spent-ratchet.mjs` is new (one pure function, no import). `references/modes.md` section `## How it ends` states the loop once.
- T2023, T2024 and T2025 are GREEN and leave `planned-red.json` and the mirror. The package lane is GREEN with no held entry of C260.
- The diff holds Markdown, Change files, the two lists and the one new script; no existing script changed.

## Amendment 1 (narrow, 1 Dec)

T2023 asserted that all of `modes.md` never names drift. That was wider than this Change's concern and it was true only because `modes.md` did not yet carry drift. Main's `modes.md` now holds one sentence from C187 that names the drift strategy and leads to `drift.md`, so the promotion of this collector failed T2023 on a line that is not this Change's. The Case is narrowed to what C260 owns: the section `## How it ends` names no drift. No other assertion of T2023, T2024 or T2025 changes, and no script or reference text changes. Main's drift sentence stays.
