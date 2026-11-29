# C52 change

Asked by Kai through the coordinator (29 Nov): take over the checks 1 and 2 flag flip, as one small Change with delivery priority, editing the file where it sits (`engineering/14-operations/controls/flags.json`). The proposal and its evidence are Release's: `/mnt/project-files/release/checks-1-2-flag-flip-proposal.md`. The pattern is Controls' C183 (check 4).

## PLAN

1. Record the Case T1819, plain `.test.mjs`, the acceptance evidence of this Change. It runs Release's `adoption-ready` over the repository and passes only if it reports ready, and it also states what must not change: CTL23 (detective, declared by its record) and the entries of CTL40 and CTL41 stay as they are. It is RED now: sixteen gaps. It is not an enduring rule, so the DO removes it and records its result here, and a later flip does not break the suite (the lesson of C181). The enduring guards are already on main and unchanged: T1744 (every adopting control has its flags) and T1745 (a preventing entry needs its record to declare `preventive` at that place).
2. No script, workflow, record or ruleset change in the PLAN.

## DO

Held until the CPO's approval of this PLAN and its merge into the collector `kaal/engineering/flip-checks-1-2`. Then:

1. In `engineering/14-operations/controls/flags.json`, change the `value` of the sixteen entries of CTL37, CTL38, CTL39 and CTL42 at the four places from `advisory` to `on`, and nothing else. No flag name is added and the file's shape does not change.
2. Remove T1819 and record its result here, with the other acceptance evidence: sixteen entries `on`, every other line byte-equal, `adoption-ready` ready, no workflow or hook supplies `KAAL_FLAGS` yet so nothing reads the flag until the swap WIREs, and the mutations run on the file each caught by T1745 (an `on` entry for a control whose record declares `detective`, an `on` entry with no record, a station removed from a record while its entry stays `on`).
3. ACT, then the Promoting thread promotes the collector with the CPO's review. Release is told when it is on `main`, runs `adoption-ready` there and raises the swap WIREs.

## Not here

No WIRE, swap, ruleset, required check, retirement, other flip or record change; no change under `packages/kaal-controls`. The move of KAAL's flag Cases (T1744, T1745) and policy out of the package is a separate Change after this one. Controls reviews every change to the file.

## Ids

C52, G142 and T1819 were checked against `main` and every remote branch on 29 Nov 2026. Core had assigned C186 and T1819 to Controls for this flip; the Case number T1819 stays, under Engineering's name, and Controls has released C186.

## DO (done)

On the CPO's approval of the PLAN (#3204), under the Owner's go of 29 Nov 2026.

- `engineering/14-operations/controls/flags.json`: the `value` of the sixteen entries of `release/CTL37`, `release/CTL38`, `release/CTL39` and `release/CTL42` at Collecting, Hotfixing, Promoting and Wiring changed from `advisory` to `on`. The diff is sixteen lines removed and sixteen added, each only a `"value"` line. Compared entry by entry, the other twelve entries are equal (CTL23 four `advisory`, CTL40 and CTL41 four `on` each), the file still holds 28 entries and no name, control or place changed.
- T1819 was RED on the PLAN (sixteen gaps) and is GREEN with the flip; it is acceptance evidence, not an enduring rule, so this DO removes it. T1744 and T1745 stay and are GREEN with the flip, as are T1742 and T1743.
- `adoption-ready --root .` on this tree: `ready: 7 adopting entries, 4 stations each, every flag on and every record preventive`, exit 0 (before the flip: sixteen gaps).
- Nothing reads the flag yet: no workflow or hook supplies `KAAL_FLAGS` for these entries before their swap WIREs, so the flip changes no behaviour today.
- Mutations run on the flipped file, each caught by T1745: an `on` entry for `release/CTL23` at Promoting (its record declares detective); an `on` entry for a control with no record (`release/CTL99`); `Promoting:preventive` removed from the CTL37 record while its entry stays `on`. Each was reverted.
- Nothing under `packages/kaal-controls` changed. No WIRE, swap, ruleset, retirement or other flip.
