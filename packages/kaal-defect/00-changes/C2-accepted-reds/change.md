# C2 change

## PLAN

1. Add the gap G115, the Intent I2, the Requirement F5 and the Architecture A2 under `packages/kaal-defect/`. Their Test Cases T1247 (I2), T1219 and T1246 (F5) sit beside the element they test as `T<n>.red.mjs`.
2. Observe the expected RED against `main` (`evidence.md`) and show that each Test Case can pass on a throwaway copy that holds `draft/`.
3. The PLAN changes no package file. `draft/` holds the intended script and Skill changes for review only.

## Ids

Proposed, to be confirmed by the allocator: Change defect/C2, Intent defect/I2, Requirement defect/F5, Architecture defect/A2, Test Cases T1219, T1246 and T1247, gap G115.

## Why an accept list, and where it lives

Kai: "It's not about knowing, it's about accepting it for now on main through CI." A Case that points at a recorded Defect only knows it. The accept list is the deliberate record that a red is tolerated for now. Per the product decisions already taken, an accepted failing control stays FAIL flagged ACCEPTED, delivery needs all passing or an accepted FAIL, fixing a Defect voids acceptance, and the adopter owns the acceptance lifecycle. This Change keeps those words and does not restate them as a second rule.

Design questions, answered here:

- **Where does the list live?** Next to the Defect record it belongs to, in the adopter's own element folder (Kai: "Grows through plan, sits next to defect in question"), never in a package and not in a Change folder. It grows only through a PLAN. Controls fixes no path and reads no record. Defect knows no path: the caller hands the file over.
- **What is an entry?** `{ id, reference }` in the shared red-list file `{ schema, entries }` (Engineering C65), `id` the Case and `reference` the Defect. The Defect record and the Case file are the only other facts. No state, evidence or reason is stored, so the list cannot go stale as a copy of something else.
- **Who reduces it for the ratchet?** The adopter's small control for the known kind reads the list and reduces the valid entries to the Case ids a run reports, which Controls' `judgeRedRatchet` takes as its baseline. Controls says that no extra field is needed. That control and its wiring are not in this Change.
- **Why must the Case be `.test.mjs`?** A parked `.red.mjs` is never run, so a run never observes it and a ratchet over it would see nothing. The pointer in a `.red.mjs` still counts for the Defect's state; it cannot be accepted.
- **Who grows and shrinks it?** Growing is a deliberate change made in a PLAN, which Change's own control judges. Shrinking is Controls' ratchet. Defect does neither and never writes the list.

## Record forms

The accept list: `{ "schema": "kaal-controls/red-list@1", "entries": [{ "id": "x/T1", "reference": "x/D1" }] }`. The script prints `accepted <defect> <case> <outcome>` or `refused <reason> <defect> <case>` (reasons `malformed`, `duplicate`, `no-defect-record`, `case-does-not-point-at-defect`, `case-not-runnable`) or `unverified <reason> <defect> <case>` while discovery is incomplete, and exits 2 on any refusal, unverified entry or unreadable list.

## DO

Not authorized by this PLAN. On the merge of this PLAN into the collector, which is the go for the DO: apply `draft/` to `packages/kaal-defect/skills/kaal-defect/`, move the three Cases to `.test.mjs` when green. Nothing is published, wired to CI or registered as a control.

Naming: `defect/C2` is Change 2 of the defect capability, not a global C2. The gap is `defect/G115`, the next Defect number, written with the capability so it cannot be read as another capability's G148. T1219, T1246 and T1247 are the Case numbers Defect already holds for these elements; they are unused on every ref and sit below the current range only because Defect's Cases began there.

## PLAN amendment: Known RED under ART (Controls C323, #3729)

Owner direction of 2 December (CPO handover 5): ART is the fifth Control Strategy; Known RED is a list of Cases on `main` that reference Defects; the observed Case result is authoritative; a Defect record owns no resolution state; reverse Case lists are computed, never kept. This Change conflated that with acceptance. The amendment is narrow:

1. Rename `accepted` to `known`: the flag, the printed word, the judge and the Skill reference. The checks, the refusal reasons and the fail-closed schema stay.
2. Add Cases T2256 (the flag and the word), T2257 (RED stays RED beside its entry; a `status` or `tests` claim changes nothing) and T2258 (the old flag fails closed and names `--known`), RED now, listed in `planned-red.json`, and show them GREEN on a throwaway copy that holds `draft/`.
3. The DO renames the words of T1219, T1246 to T1249 and applies `draft/` to the script and the Skill. It adds no other behaviour.

Not in this amendment: any change to Controls, the red-list format, the ratchet or a Hosting or Testing record, and the stray report for a Defect `status` (that follows defect/C3's stray report once both are on `main`). Defect/C3 (collector `kaal/defect/no-tests-list`) edits the same script and Skill reference; whichever promotes second merges the other.

### Reconciled with the approved ART PLAN (Controls C323, head bdc57743)

- **Kind and owner.** Known RED is Defect's kind: a list of Cases on `main` that reference Defects, listed in its own list with its own authorization context. Defect defines its purpose and scope; Controls owns the generic strategy and judges, and the instance owner sees that the checks run.
- **Plain ids.** Defect validates each entry (the Defect record, the pointer, a runnable Case) and hands plain ids: the Case id is the third field of each sorted `known <defect> <case> <outcome>` line, so the adopter's control passes them to Accept, Reduce and Terminate without a second format. Defect judges none of the three.
- **Carried authorization.** An entry carried from a previous list stays valid only while its reference (the Defect) and scope are unchanged. Defect adds nothing to that rule: an entry whose Defect record is gone or renamed is refused (`no-defect-record`), so a carried id whose reference moved is seen, not trusted.
- **Every Case runs, RED stays RED.** A listed Case must be `T<n>.test.mjs`; there is no skip, no inversion and no special suffix. The observed outcome is printed unchanged beside each entry (T2257).
- **Sequence.** This amendment, then its DO, then the adopter's small control. No enforcement changes before Controls' strategy and the consumers are in place.

### Amendment 2 (CPO review of 093bb085)

1. **Reuse the reader.** Defect keeps no list-format check: the consumer reads the list with Controls' `readRedList` (C249) in its own composition and hands Defect the plain entries. No dependency from Defect on Controls. Cases T1248 and T1249, which tested the document's schema and shape, retire in the DO; their counterpart is C249's reader and its Cases. T2264.
2. **Existence is not authorization.** A Case redirected to another valid Defect is refused as `redirected`; an unknown context is `unverified`; carrying and scope stay the consumer's. This is the consumer contract (A2, Amendment 2) and the planned evidence. T2263.
3. T2256 to T2258 take the plain entries array. New Cases T2263 and T2264, from Core, are RED now and GREEN on a throwaway copy holding the updated `draft/`.
4. **Hard DO prerequisite (CPO re-review):** Controls' `readRedList` returning validated `entries` (`[{ id, reference }]`) is on `main` before this DO starts. Controls decided it will add them after C249 is promoted. There is no temporary separate reading of references after PASS.
