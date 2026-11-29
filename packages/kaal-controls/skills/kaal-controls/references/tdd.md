# TDD

A Case that fails is not always a fault. A change that has been planned, a finding that a ratchet accepts, a defect that is known and a regression that a feature accepts are all Cases that fail, on purpose, for a stated reason and a limited time. The `tdd` strategy keeps them as real Test Cases and lets an explicit record allow each one. A plain run of the Cases shows them RED. A run judged against the records is GREEN, and the verdict says which of the two it is.

## The four records

Each allowing record sits beside its own subject and lists the Case ids it allows, each with a `reference` that names the record itself. The file is `<kind>-red.json`.

- **planned**: a Change allows the Cases its PLAN made red, until its DO makes them green. It must be empty at its ACT.
- **accepted**: a ratchet baseline allows the findings it accepts, one Case per finding. It only shrinks, each step is carried by a Change, and it has an owner and an exit.
- **known**: a defect record allows the Case that shows the defect, until the fix turns it green and closes the record.
- **regression**: an Intent, a Requirement or an Architecture element allows a Case to go RED, or to be weakened, because the new element says so. It names the Cases, the reason, an owner and an exit.

## The judgment

This is the one judge. A runner or a lane only observes and hands over: it runs the Cases, reads the records and passes `judgeAllowedRed` the neutral facts, and it never judges allowance itself. `judgeAllowedRed({ complete, observed, allowed })` takes whether the run is complete (`complete: true` is stated, never assumed), what it observed (`{ id, state }`, RED only when a Case failed by its assertion) and the records read (`{ kind, holder, open, entries }`). It answers `PASS`, `FAIL` or `UNKNOWN`, with the Cases held and one finding for each deviation:

- `unallowed`: a RED Case no open record allows.
- `stale`: an allowed Case that now passes. The entry must go.
- `closed`: an entry still held by a record that is closed.
- `absent`: an allowed Case that was not run.
- `overlap`: a Case allowed by two records. Every red has exactly one owner.
- `reference`: an entry whose `reference` is not the record that holds it.

A run that is not stated complete never passes: it is UNKNOWN with the reason `run-incomplete`, even when every Case it ran is GREEN. A Case that ended before its assertion, a malformed observation and an unreadable record are UNKNOWN, never clean. The answer also gives `plain`, what the run looks like without the records.

## Weakening

A Case can be weakened without turning RED: an assertion removed, or the Case deleted. `judgeWeakened({ complete, base, head, allowed })` compares fingerprints of base and head (`{ file, assertions, count }` for each Case id), and is UNKNOWN unless both are stated complete. A regression is accepted while its evidence remains: the Case stays and an open regression record allows it to go RED or to hold fewer assertions. A removed Case is never allowed by a record, because that would delete the evidence; it is a FAIL. Fewer assertions are a FAIL unless an open regression record names a Case that stays. A changed assertion list with the same count is reported for judgment, and a changed file alone is a refactor. A Case that asserts through a helper can be weakened without moving either fingerprint, unless the fingerprint includes what the Case imports. State that limit where you adopt this.

## Adopting it

The record of a control declares `strategy: tdd` and `allows:` with the kinds it reads. An `accepted` source takes the fields of a ratchet. Adoption is explicit, counted and forced like every other: see `adoption.md`. The library judges. Running the Cases, reading the records and acting on the verdict are the adopter's.
