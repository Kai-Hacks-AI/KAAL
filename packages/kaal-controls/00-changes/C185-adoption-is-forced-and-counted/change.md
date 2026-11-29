# C185 change

## Reason

Two gaps, one rule. The ratchet library already judges adoption (`judgeAdoption`, `judgeRatchetStep`), but KAAL's two ratchets read their reference in a workflow shell step that falls back to the default branch's baseline when the base holds none; and nothing counts what exists against what a baseline or a control record declares, so an allowance or a control can be missed and the ratchet turns brittle. The Owner's decision (29 Nov): the baseline must be forced; the library's explicit adoption rule wins; the library does the deterministic step and a census, and points at what needs NLP review; the Skill guides adoption; the same concept holds for controls. The sequence is: improve the Skill and library, migrate one ratchet, migrate one control, learn.

## PLAN

1. Record the intent I43, the Requirement F243 and the Cases T1815 and T1816 (plain `.test.mjs`), enduring and RED now (`census.mjs` and `references/adoption.md` do not exist).
   - T1815 holds for `judgeCensus({declared, scans})` over made-up names: an equal count is PASS; an item found and not declared is `missing` with every place that holds it (an item only an open collector holds is counted); a declared name found nowhere is `stale`; an unreadable scan, a skipped path or a malformed input is UNKNOWN with its cause and wins over FAIL (never clean); the same place twice is counted once; look-alikes are only listed under `review` and never change PASS or FAIL; the output is deterministic under reordering.
   - T1816 holds for `chooseReference({base})`: a list (an empty one is present) is the reference; `null` is an adoption and borrows nothing; anything else, or no input, is UNKNOWN; no head, fallback or default-branch input can become the reference. It also holds that the Skill reference `references/adoption.md` names the two functions and the three outputs, says UNKNOWN is never clean, and is setup-agnostic (N8).
   - Both run GREEN against scratch copies of `census.mjs` (about forty lines) and `adoption.md`, not committed. Without them the suite is the 130 existing Cases GREEN and these two RED.
2. The register lists T1815 and T1816. No script, workflow, record, baseline, flag or ruleset change in the PLAN.

## PLAN amendment (narrow)

The CPO's review of the DO found, as the DO's mutation run had, that T1815 does not protect the union of differing scans of the same place: a library that let a later scan replace an earlier one passes every Case. This amendment adds one assertion to T1815 (two scans of the same place that differ are united, in either order) and one sentence to F243 item 4. It changes no other Case, scope or sequencing. The assertion is GREEN on the merged DO, because the implementation already unites; it cannot be RED first. Its evidence is the mutation: with the union replaced by the later scan, T1815 is RED (137 GREEN, 1 RED), and restored it is 138 GREEN, 0 RED. No library or Skill change.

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

## DO (done)

- `skills/kaal-controls/scripts/census.mjs` (pure, `chooseReference` and `judgeCensus`) and `skills/kaal-controls/references/adoption.md`; one-line pointers in `references/modes.md` and `references/declaring-controls.md`. SKILL.md is not touched: the Skill is at its 600-word limit (T14), so adoption is reached from the two references. The register entries are removed; no Case changes in this DO.
- Evidence: on the PLAN alone 130 GREEN and T1815 and T1816 RED. With the DO the package lane is 138 GREEN, 0 RED, held 0, findings 0.
- Mutations run on `census.mjs`, each caught except one: an absent base taken as an adoption; any array accepted as a reference (duplicates); a FAIL ranked above UNKNOWN; skipped paths ignored; a review pointer that fails a PASS; the missing list unsorted. Not caught: merging two scans of the same place by union versus last-wins. The Cases use the same items for the repeated place, so the difference is unobserved. That is a gap in T1815, not in the library; a narrow PLAN amendment can close it if the CPO wants it.

### CPO condition for operational adoption

The CPO approved the PLAN with a condition: before operational adoption, establish that the census population is complete, not only that the supplied scans are consistent with each other. The library cannot know which places exist, so `judgeCensus` proves the declared list against the scans it is given and nothing more. `adoption.md` now says so: that the scans cover every place is the adopter's to establish and write down, and without it the census is partial. This Change does not close the condition. It must be met by the Change that adopts the census for release/CTL36 and for the swap 4 control: each names its scan population (the base, the open collectors, the paths and kinds it skips) and how that list is known to be complete, before the census result is relied on. Whether the library should take the expected places as an input (and say UNKNOWN when a place is absent) is the first question for the CTL36 migration; it changes a Case, so it goes in a PLAN.

### What the library had to add, and what it could not do

- It needed one pure function for the reference and one for the count; `judgeAdoption` and `judgeRatchetStep` are unchanged.
- It cannot enumerate places, name findings or decide a look-alike pair. Those stay with the adopter and with judgment review.
