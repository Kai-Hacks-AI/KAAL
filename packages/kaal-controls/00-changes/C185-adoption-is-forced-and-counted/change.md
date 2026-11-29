# C185 change

## Reason

Two gaps, one rule. The ratchet library already judges adoption (`judgeAdoption`, `judgeRatchetStep`), but KAAL's two ratchets read their reference in a workflow shell step that falls back to the default branch's baseline when the base holds none; and nothing counts what exists against what a baseline or a control record declares, so an allowance or a control can be missed and the ratchet turns brittle. The Owner's decision (29 Nov): the baseline must be forced; the library's explicit adoption rule wins; the library does the deterministic step and a census, and points at what needs NLP review; the Skill guides adoption; the same concept holds for controls. The sequence is: improve the Skill and library, migrate one ratchet, migrate one control, learn.

## PLAN

1. Record the intent I43, the Requirement F243 and the Cases T1815 and T1816 (plain `.test.mjs`), enduring and RED now (`census.mjs` and `references/adoption.md` do not exist).
   - T1815 holds for `judgeCensus({declared, scans})` over made-up names: an equal count is PASS; an item found and not declared is `missing` with every place that holds it (an item only an open collector holds is counted); a declared name found nowhere is `stale`; an unreadable scan, a skipped path or a malformed input is UNKNOWN with its cause and wins over FAIL (never clean); the same place twice is counted once; look-alikes are only listed under `review` and never change PASS or FAIL; the output is deterministic under reordering.
   - T1816 holds for `chooseReference({base})`: a list (an empty one is present) is the reference; `null` is an adoption and borrows nothing; anything else, or no input, is UNKNOWN; no head, fallback or default-branch input can become the reference. It also holds that the Skill reference `references/adoption.md` names the two functions and the three outputs, says UNKNOWN is never clean, and is setup-agnostic (N8).
   - Both run GREEN against scratch copies of `census.mjs` (about forty lines) and `adoption.md`, not committed. Without them the suite is the 130 existing Cases GREEN and these two RED.
2. The register lists T1815 and T1816. No script, workflow, record, baseline, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN. On its merge into the collector `kaal/controls/forced-baseline`:

1. Add `skills/kaal-controls/scripts/census.mjs` (pure, exports `chooseReference` and `judgeCensus`) and `skills/kaal-controls/references/adoption.md`; add one line to SKILL.md that points at it, and a pointer from `references/modes.md` and `references/declaring-controls.md`. The library reads no file and runs no command; the caller collects the scans.
2. T1815 and T1816 GREEN; the whole package suite GREEN under the lane. Mutations the Cases must catch: a default or head reference chosen; an empty list treated as absent; a skipped path or an unreadable scan reported clean; an item only a collector holds dropped; a pointer that changes the verdict; non-deterministic order.
3. Evidence in `change.md`: what the library had to add, what it could not do.
4. ACT, then the Promoting thread promotes the collector with CPO review.

## The migrations that follow (separate Changes)

- One ratchet, release/CTL36: a consumer adapter (Engineering) that gathers the scans and calls the library, and the removal of the default-branch fallback from its workflow. The workflow change is a WIRE and the Owner's go; the adapter and Cases are not.
- One control, the swap 4 control, on the same rule: its adoption is counted by `judgeCensus` over the declared controls of its record against what exists. Its wiring and any flip are the Owner's separate go. Release's `adoption-ready` check already reads the same records and flags; whether it calls the library is one thing this teaches.
- CTL20 moves after the 2 December retirement WIREs, which carry its baseline.

## Order and ownership

Controls owns both libraries and the Skill. It queues behind the delivery promotions, adds two new files and one Skill reference with three pointers, and touches no delivery root, no `.github` path, no ruleset, no WIRE and nothing on the swap path.

## Not here

No WIRE, workflow change, flag entry or flip, escalation, ruleset, baseline change, record change or npm publish. Nothing is called and nothing is switched on.
