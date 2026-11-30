# C187 change

## Reason

Live state that people can change by hand (rulesets, installed workflows, App permissions, variables) can drift from what the repository declares. The Owner's decision (29 Nov): one library strategy next to the ratchet. Live state must match a SHA-pinned declaration; a mismatch with the pin is drift and blocks when the control is preventive; a pin older than the declaration on main is outdated, reported and never blocking; a detective-only mode audits (a daily look); correction, auto-correction among the possible plays, is part of the strategy. It is generic and covers many controls, the way the ratchet does; rulesets are the first instance, built by Release on this library. It follows the model of controls/C185: adoption is explicit (a pin is never defaulted), a census counts what is live against what is declared, and an unreadable live state is UNKNOWN. Vocabulary from the naming research: strategy `drift`, modes `pinned`, `audit` and `correcting`, the stale-pin state `outdated`.

## PLAN

1. Record the intent I45, the Requirement F245 and the Cases T1834 to T1838 (plain `.test.mjs`), all enduring and RED now (`drift.mjs` and `references/drift.md` do not exist, and the record check does not know `strategy: drift`).
   - T1834: `judgeDrift` over made-up declarations: pinned passes; drift is FAIL and blocked when `pinned`, REPORT and not blocked when `audit`, with its differences by path; outdated is REPORT and never blocks; drift wins over outdated; UNKNOWN names its cause (unreadable live, unreadable pin, no pin, unknown mode, unreadable main) and blocks only when `pinned`.
   - T1835: `judgeDriftSet`: the census (a live item no declaration names, a declared item not live) is a finding; every declared item is judged; the worst verdict is the set's; an unreadable or partial scan is UNKNOWN; only `pinned` blocks; deterministic.
   - T1836: the correction: the steps invert each difference, a correction is planned only while the pin is still the declaration, only `correcting` marks it to be acted on and it never blocks, UNKNOWN is never corrected, and `judgeCorrected` passes only when the state read again equals the pin.
   - T1837: the record: `strategy: drift` with `declaration:` and `pin-source:` on a preventive, detective or corrective control; a corrective one names its `identity:`, no other may; a directive drift control, a ratchet field on a drift control and a drift field without the strategy are refused with their recovery; the ratchet is as it was.
   - T1838: the Skill reference `references/drift.md`: the one-sentence definition, the functions and modes, that the library plans and judges and never acts, that the correction runs under an identity of its own, that UNKNOWN is never clean; setup-agnostic.
   - All five run GREEN against scratch copies of `drift.mjs` (about sixty lines), `census.mjs` (controls/C185), `drift.md` and a small patch of `find-controls.mjs` (not committed): 141 GREEN, 0 RED with them (the five Cases listed as GREEN findings of the register). Without them 136 GREEN and these five RED. Mutations of `drift.mjs`, each caught: blocking when `audit`, outdated as FAIL, drift as FAIL when `audit`, no pin accepted, main unreadable ignored, drift read against main, the census unknown ignored, a census finding ignored, the worst verdict inverted.
2. The register lists T1834 to T1838. No script, workflow, record, flag or ruleset change in the PLAN.

## DO

Not authorized by this PLAN, and not before controls/C185 is on `main` (the set judgment calls its `judgeCensus`). On its merge into the collector `kaal/controls/drift`, with C185 on main and the collector synced:

1. Add `skills/kaal-controls/scripts/drift.mjs` and `skills/kaal-controls/references/drift.md`; patch `scripts/lib/find-controls.mjs` for the record; add pointers from `references/modes.md` and `references/declaring-controls.md`. SKILL.md is at its word limit (T14) and is not touched.
2. T1834 to T1838 GREEN, the whole package suite GREEN under the lane, the mutations above caught.
3. Evidence in `change.md`: what the library had to add and what it could not do.
4. ACT, then the Promoting thread promotes with CPO review.

## Decisions for the CPO to confirm in this PLAN

- A correction is planned only towards a pin that is still the declaration. With main moved on, correcting back to the pin would restore an older state that nobody now wants; a person re-pins first. This is the library's rule, not Release's.
- A live item that no declaration names (the old rulesets, for instance) is reported by the census and never corrected: removing it is a different act from undoing a change of a declared state.
- Modes follow the control's type: preventive `pinned`, detective `audit`, corrective `correcting`; `audit` cannot be made to block.

## What this Change does not do

It does not act. Reading the live state, writing a correction, keeping the pin, scheduling an audit and every identity are the adopter's. The identities, and how a judge trusts a step an App wrote, are the Change for AID-run trusted steps. No WIRE, flag, ruleset, workflow change, activation or npm publish.

## Order and ownership

Controls owns the strategy and the Skill reference; Release owns the ruleset instance (facts: the pin kept in a file on main, the declarations, a list-then-read of the live set, the six declared and five undeclared rulesets) and builds it on this library; Engineering is told of the record fields. It queues behind the delivery promotions.

## DO

Done on the collector `kaal/controls/drift`, synced with main (C185 on main).

1. Added `skills/kaal-controls/scripts/drift.mjs` (`differences`, `judgeDrift`, `judgeCorrected`, `judgeDriftSet`) and `references/drift.md`; patched `scripts/lib/find-controls.mjs` for `strategy: drift`, `declaration:`, `pin-source:` and `identity:`; pointers from `modes.md` and `declaring-controls.md`. SKILL.md is untouched.
2. T1834 to T1838 are GREEN and the register no longer lists them. The package lane is 139 GREEN, 0 RED, 0 UNKNOWN. The nine mutations of the PLAN were caught against these files.
3. CPO conditions carried into `drift.md`: judge again just before acting, with main read at that moment, so the pin and the declaration must agree at execution and not only when the correction was planned; a live item no declaration names is reported and never corrected.
4. What the library could not do, left to the adopter: reading live state, writing a correction, keeping the pin, scheduling an audit, every identity. The re-judge at execution is guidance in the reference, not enforced by the library: the library cannot know when the adopter acts. The AID Change (C188) is where an identity that acts is bound to it.

No WIRE, flag, ruleset, workflow change, activation or npm publish.

## PLAN amendment 1: the anti-pattern DRIFT (Owner, 30 Nov)

The Owner gave the drift strategy a mnemonic for what it guards against, as KAOS does for SOAK: DRIFT, Deployed Reality Ignores Filed Truth. One change to an existing Case is named here, not silent: T1838 gains one assertion, that `references/drift.md` names it, and its title says so. F245 item 6 gains the same words. `drift.md` gains one short section, "The anti-pattern", which names no setup. No other Case, no code and no behaviour changes, and no entry is added to any register: T1838 stays GREEN.
