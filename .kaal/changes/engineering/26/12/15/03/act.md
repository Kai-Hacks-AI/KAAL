# ACT - Engineering CHG67: the workflow judgement is a table by capability, and an agent is told where to look

This retrospective covers [CHG67](../../../../../../../engineering/.kaal/02-changes/CHG67/plan.md): PLAN [#5190](https://github.com/Kai-Hacks-AI/KAAL/pull/5190), amendment 1 [#5194](https://github.com/Kai-Hacks-AI/KAAL/pull/5194) (Cases only: TC740 example, TC734 faked judge shape) and DO [#5195](https://github.com/Kai-Hacks-AI/KAAL/pull/5195), all merged on the collector `kaal/engineering/judgement-summary`.

## Test results

- TC738 to TC742 (Change Cases) are GREEN on the DO (RED before). The standing Case TC743 (`judgement-render.case.test.ts`) carries the same scenarios and, after the CPO review of the DO, three more: a conforming capability is green when every item is established; an applicable item that nothing establishes (a later item without a check) makes the column and the overall light UNKNOWN though the capability has no negative finding (RED on the judge before the fix); an item UNKNOWN only through another workflow does not turn a conforming capability yellow. TC734 (the row of CHG66) stays 25 of 25 GREEN with its faked judge result in the extended shape (amendment 1).
- The workflows folder together with the CHG67 Cases: 128 of 129 GREEN on the final head (the 17 tests of TC743 and 25 of TC734 included). The single RED is TC725, declared debt (the live workflows follow every item). The figure 111 of 112 in the DO description was measured before the three TC743 tests were added; 128 of 129 is the final count. The CPO did not reproduce these numbers independently.
- An upload failure is ERROR as specified: the upload step has no `continue-on-error` and `if-no-files-found: error`; an unwritable `workflow-judgement.json` or a failed render fails the step (TC741 runs the step for real, with an obstructed file).
- Not shown: the artifact on a real run. It appears only after the WIREs (the renderer and judge scripts first, then `kaal-engineering.yml`).

## Liked

- One value for three readers (judgement file, job output, summary) made the Cases real: the step is run for real with a stub judge.
- The CPO review found a real weakness (green by absence of negative findings) that the Cases of the PLAN did not see; the fix is now a standing Case that is RED on the old judge.

## Learned

- A Case written as a PLAN example can be wrong about the system it tests (`echo` is harmless to the judge); reading the Cases against the code at the start of the DO found it before any code was changed, and a narrow amendment fixed it.
- Green needs positive evidence: absence of a negative finding is not evidence when an item has no check or was not judged.
- The standing Case of a previous Change (TC734) fakes the judge in its old shape; extending a result's shape touches the fakes of every Case that reads it.

## Lacked

- A WIRE of the three artifacts (renderer script, judge script, workflow) and a real run: until then the table and the artifact are demonstrated only on fixtures and on this repository's judge output.
- The judge still identifies capabilities only by the folders under `packages/`; a register would be a later Change.

## Longed For

Promotion by Promoting, then the WIREs one by one with the Owner's go (renderer and judge scripts and `engineering.conf` first, then `kaal-engineering.yml`); then capability remediation, one Change per capability, each starting from the artifact `workflow-judgement`.

## Closed

The Change step is closed on its collector `kaal/engineering/judgement-summary`. Nothing is claimed about `main` before the promotion. No WIRE and no ruleset write is made by it.
