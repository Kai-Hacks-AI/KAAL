# C183 change

## PLAN

1. Record the intent I41, the Requirement F241 and the Cases T1745 and T1746 (plain `.test.mjs`).
   - T1745 is enduring and GREEN now: every flag entry whose effective state is PREVENTING (the library's `flagState`, so `on` and `preventing`) names a control whose record, found by its exact `id:`, declares `preventive` at that place in its `stations:` line. ADVISORY and STOPPED entries need no declaration. Negative Cases over made-up facts: another mode at the place, no declaration at the place, and the same number of another capability are each refused. It protects this flip and every later one: a flip never gets ahead of its declaration.
   - T1746 is this Change's acceptance evidence, parked RED in the register until the DO: the eight entries stand `on`. It is not an enduring rule. The DO removes the Case and records its result here, so a later flip back or forward does not break the suite (the lesson of C181).
   - The register lists T1746. Without the flip the suite is the existing Cases and T1745 GREEN and T1746 RED.
2. No script, workflow, record or ruleset change in the PLAN.

## DO

Held: it is not authorized by this PLAN, and it waits for the Owner's go in words. On that go and the merge of this PLAN into the collector `kaal/controls/flip-check-4`:

1. In `engineering/14-operations/controls/flags.json`, change the `value` of the eight entries of `release/CTL40` and `release/CTL41` from `advisory` to `on`, and nothing else.
2. Remove T1746 and its register entry; T1745 stays and is GREEN with the flip. Record in this file the acceptance evidence: eight entries `on`, every other entry unchanged (byte-compared outside those eight lines), both records declare `preventive` at the four places, and no workflow or hook supplies `KAAL_FLAGS`, so nothing reads the flag until the swap WIRE.
3. Mutations run on the file, each caught by T1745: one of the eight at `on` with its record's station removed; a flip of a control whose record declares `detective` at that place; a flip of a control with no record.
4. ACT, then the Promoting thread promotes the collector with CPO review. Release is told when it is on `main` so its readiness check can re-run.

## Order

The collector `kaal/controls/release-flags` (C182) edits the same file; whichever promotes second takes a SYNC first. The values here do not depend on those entries.

## Not here

No WIRE, no swap, no ruleset, no required check, no flip of any other control or place, no record change. After this flip a violation of check 4 is judged preventing by every entry that reads the flag, but nothing reads it until the swap WIRE, which is its own Owner go.
