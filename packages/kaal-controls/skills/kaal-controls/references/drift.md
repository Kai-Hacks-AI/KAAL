# Drift

Drift is when live state differs from the SHA-pinned declaration. A drift control can block it, report it or correct it. The library plans and judges; it never acts. Putting the live state right is an act, and it is done by the adopter under an identity of its own.

A control with this strategy is given three pieces of canonical data and a pin. The live state is read from where it lives. The declared state is read twice from the repository: as it stood at the pin, and as it stands now. The pin is the commit the live state was applied from. All three must be the same plain data, with the same shape, so that two equal states are equal text; sorting what has no order is the adopter's job.

## The three outcomes of one item

`judgeDrift({ live, pinned, main, pin, mode })` answers one item.

- **Pinned.** The live state equals the declaration at its pin, and main's declaration is the same. It passes.
- **Drift.** The live state differs from the declaration at its pin. The answer lists each difference by path. In the `pinned` mode this blocks. In the `audit` mode it is reported and blocks nothing.
- **Outdated.** The live state equals the declaration at its pin, but main's declaration has moved on. It is reported in both modes and never blocks: the live state is what was agreed, and what is waiting is a decision to update it. The answer lists what main changed.

Drift wins over outdated: a live state that differs from its pin is drift whatever main says.

## Three modes, one strategy

The strategy is declared in a control's record with `strategy: drift`, `declaration:` (where the declared state lives) and `pin-source:` (where the pin is kept), and it covers many controls, the way a ratchet does. The type of the control says what it does with drift.

- **`pinned`**, a preventive control: drift and UNKNOWN block.
- **`audit`**, a detective control, for a scheduled look: nothing blocks, everything is reported.
- **`correcting`**, a corrective control: it never blocks, it acts. The record also names the `identity:` it acts as.

## Correction

Every drift answer carries the steps that put the live state back to the declaration at its pin (`set` a value, `remove` a key the pin lacks). Only the `correcting` mode marks the answer to be acted on, and only when the pin is still the declaration: with main moved on, or unreadable, the correction is refused and the drift is still reported, because nobody has said the pin is what is wanted. Nothing is corrected from UNKNOWN. After acting, read the live state again and give it to `judgeCorrected`: it passes only when it now equals the declaration at the pin.

Judge again just before acting, with main read at that moment: the pin and the declaration must still agree when the correction runs, not only when it was planned. A correction never removes a live item the declaration does not name; such an item is reported for a person to decide.

The identity that corrects holds only the permission the correction needs, and the read that finds drift uses an identity of its own that can only read. Both are the adopter's to provide.

## A set

`judgeDriftSet({ declared, scans, items, mode })` answers a whole set. It counts what is live against what is declared with the census of `adoption.md`, so a live item that no declaration names is a finding, and so is a declared item that is not live. Then it judges every declared item. The worst answer is the set's: UNKNOWN, then drift or a census finding, then outdated, then pinned. A live item that no declaration names is reported and never corrected: removing it is not undoing a change of a declared state.

## UNKNOWN

UNKNOWN is never clean. Live state that could not be read, a declaration that could not be read, a main that could not be read when the answer depends on it, a missing pin and an unknown mode are each UNKNOWN, with their cause named. A scan that could not be read, or that skipped part of what it should list, makes the census UNKNOWN. Under `pinned` it blocks; under `audit` it is reported.

## Adoption

Adoption is explicit. A pin is never defaulted: with no pin the answer is UNKNOWN. Before relying on a drift control, count the live items against the declared ones, as in `adoption.md`, and establish that the live scan is complete.

## The anti-pattern

DRIFT also names what this strategy guards against: Deployed Reality Ignores Filed Truth. Live state moves away from what is declared, and nobody compares them, or the difference is seen and left, or the declaration is quietly changed to match what is live. A drift control makes the difference a finding with its cause, in every mode, so that the declaration and the live state are never allowed to disagree unseen.

## What is yours

Reading the live state and the declarations, making them canonical, keeping the pin, choosing the mode and any scheduling stay with the adopter.
