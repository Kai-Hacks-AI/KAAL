---
id: REQ6
guid: 03372ae8-5f29-4207-b7a1-01218e0a3e4d
---

A review is validated by judgement. The reviewer is an agent or a human, supplied from outside: the commissioning party brings the reviewer's findings, and kaal-reviews needs no agent orchestration. `kaal-reviews validate <definition> --findings <file>` takes the declared review (REQ1) and a findings file of kind `kaal-reviews/findings@1`: the reviewer's kind (`agent` or `human`) and name, and for each criterion a conclusion (`met`, `partly-met`, `not-met` or `undetermined`), its reasoning and any recommendations. The result is JSON versioned `kaal-reviews/validation@1` and keeps three things apart: `execution` (whether the validation itself ran and completed), `evidence` (what was observed, as in REQ4) and `conclusions` (the reviewer's reasoned judgement per criterion, with its recommendations). A criterion without a reasoned conclusion is `undetermined`, never `met` by default. The conclusions derive from the declared criteria and the findings only. The result has no decision field (no `decision`, `verdict`, `pass` or `approve`): the commissioning party keeps decision authority.

**Verified by:** A fixture definition with three criteria and a findings file that concludes one `met` with reasoning, one `not-met` with a recommendation and leaves one out gives `kaal-reviews/validation@1` with execution completed, conclusions `met`, `not-met` and `undetermined` and the recommendation kept; a conclusion without reasoning is `undetermined`; the result has no decision, verdict, pass or approve field.
