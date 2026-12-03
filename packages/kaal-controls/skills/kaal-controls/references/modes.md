# Ratchet

A ratchet is a temporary, special way of running a preventive control. It is not a fifth type: the type of a control is its design, and a ratchet is a strategy it follows for a while. Use it when a rule is right but the thing it governs does not meet it yet, so blocking everything now would stop all work.

## What a ratchet is

A check gives findings: what is missing and what is too much, each a name that stays the same from run to run. A ratchet records the findings that exist today as an allowance, the baseline, and then:

1. **No new regressions.** A finding that is not in the baseline blocks. A finding in the baseline passes.
2. **The allowance only shrinks.** The baseline holds nothing the last accepted baseline did not hold.
3. **Resolved means removed.** The baseline is the last accepted baseline minus the findings no longer found. An allowance kept for a finding that is gone would excuse it if it came back, so it fails. A finding that was resolved and returns is new and blocks; putting it back into the baseline is growth.
4. **Unknown blocks.** With no accepted baseline to compare to, one that cannot be compared, or a check that could not judge, the answer is unknown and blocks. Missing evidence is never success.

A claim follows the mode: a ratchet stops what is new and nothing else. It does not say the rule holds. "New" means a finding name not in the baseline: a known finding that gets worse under the same name passes, so make finding names fine enough to matter.

The rule is strict on purpose: a change that resolves a finding must also remove its allowance in the same change, otherwise the stale allowance fails.

## Keep it removable

Build the ratchet as a filter in front of the verdict, not inside the check. The check stays pure and only emits findings. The ratchet step subtracts the allowance from those findings and keeps the allowance honest; what remains is judged like any preventive check. With an empty baseline the filter removes nothing, so it is an identity. Ending the ratchet is then deleting the filter step and the baseline, and the check and its Cases are not touched. `applyBaseline` in `scripts/lib/judge-mode.mjs` is that filter. Use it only with the verdict that also blocks on a grown baseline, a stale allowance and an unknown answer, not on what remains alone: a grown baseline leaves nothing remaining and would pass. `judgeMode` does this.

## Across runs

The baseline last accepted is the reference of the next run, read from the accepted state and never from the change under review. Store the `next` that a passing run gives, and only that: a run that failed or could not judge carries no `next`, and the accepted baseline stays as it was. Each accepted baseline is a subset of the one before. After an improvement the allowance for a resolved finding is gone, so a resolved finding that returns blocks and its allowance put back is growth.

## The history

Beside the baseline keep a history: a list that only grows, one line each time the baseline gets smaller. A line holds when, which change made it, the baseline's size before and after, and the names that left. A change that shrinks the baseline adds exactly that line, the line names the change it came with, its time is not before the last line and lies inside the time the change ran, and no earlier line is touched. A baseline that did not shrink adds no line, and a baseline that grew fails whatever the history says. The history is data for a report, not a rule that stops the ratchet. `judgeAdoption` judges the first line, `from: null`, and tells a baseline that is absent from one that exists, even at zero: only an absent one permits an initial allowance, and one that exists can only be adopted as a subset of itself. `judgeProgress` in `scripts/ratchet.mjs` judges one change against it, and `judgeRetirement` judges the end: the baseline is empty, and the history is kept, ending in a line that reaches 0 and forming a sound chain (each line starts where the one before ended and shrinks by the names it lists), after the baseline and the strategy are gone. You supply how the base's history is read as Git data and the time a change ran. `judgeRatchetStep` in `scripts/judge-ratchet.mjs` takes the text of the baseline and history files at the base and the head and the Changes the step carries, tells the step (adoption, progress, retirement or unchanged) and judges it, so the wiring never chooses a step; a file it cannot read is unknown.

## How it ends

A ratchet is temporary and says how it ends. Zero entries is the cue, and the library is loud about it in three steps.

1. **The cue.** A ratchet whose baseline is an empty list is spent: the judge answers `spent` with `then: 'preventive'`. The ratchet itself still passes, so a spent ratchet blocks no work.
2. **The detective control.** `judgeSpent({ ratchets })` in `scripts/spent-ratchet.mjs` is one detective control for all ratchets. Each ratchet is `{ name, baseline }`, and its output is a plain list of the spent ones: it is red with `spent-not-retired` while that list is not empty and green when it is empty. A baseline that cannot be read is listed as unreadable and gives UNKNOWN, never zero. It reveals and blocks nothing.
3. **The act.** The owner makes one retirement change. It removes the baseline and everything made only for the ratchet (the filter, `baseline-source:`, `owner:`, `exit:` and `strategy: ratchet`), keeps the history, which ends at 0, as a record that the control does not read, and leaves an ordinary preventive control. `judgeRetirement` judges that change: it passes only when the base baseline is empty and the history is kept, unchanged, sound and ending at 0, and it fails with `retired-early`, `history-removed`, `history-incomplete` or `history-invalid`.

A ratchet is declared on a preventive control, never as a station mode: `strategy: ratchet`, with `baseline-source:` (the path of the baseline file, a JSON list of unique finding names; the accepted baseline is read from the base as Git data and never from the change under review, and a file that is missing or not such a list is listed as a problem), `owner:` and `exit:` (one sentence on what the control becomes when its baseline is empty). One missing is listed as a problem. Only their presence is checked, and the detective control above is what notices an empty baseline. A deadline is the planner's, not a field of the control. The ratchet needs a detective control's findings to judge; correcting them is separate work.

## The script

`judgeMode({ mode, findings, baseline, previous })` in `scripts/lib/judge-mode.mjs` does the comparison: `mode` is detective, preventive or ratchet, `findings`, `baseline` and `previous` are lists of names (`previous` is the last accepted baseline), and a verdict comes out (`PASS`, `REPORT`, `FAIL`, `UNKNOWN`). A caller blocks on `FAIL` and `UNKNOWN`. Treat a missing or malformed input as a stop. For a ratchet it also gives the baseline the next run must hold, and says when the baseline is empty and the control becomes preventive.

You supply the rest: where the last accepted baseline is read from, stable finding names, writing the next baseline, making the verdict stop the action, who may change the mode, and the evidence for each.

A control is proven advisory before it blocks: see `soak.md`.

Adopting a ratchet is explicit: the reference is the base's own list or the adoption rule, and what exists is counted first. See `adoption.md`.

A control can also guard live state against its SHA-pinned declaration: `strategy: drift`, with the modes pinned, audit and correcting. See `drift.md`.

A ratchet can judge Cases that are red on purpose as well as findings. See `red-cases.md`.

A red that is accepted, reduced and ended is one strategy of its own, ART. See `art.md`.
