---
id: REQ3
guid: cb3fb1eb-a2c9-4ac4-85f4-d21241c7cc63
---

`kaal-controls detect required` is the one outward command of the minimum. It validates, deterministically against the explicit rule below, one JSON object read from standard input (no file handling, as `kaal-shares verify command`): `{"required": ["<Test Case guid>"], "report": <Observer report>}`, where the report is a `kaal-tests/observer@1` document (`cases` mapping a guid to GREEN, RED or UNKNOWN, `execution` mapping it to succeeded, failed or not-run, and `complete`). Subject: the Test Cases that must be GREEN. It is the first subject only; others are later Changes. It is the smallest real subject, because every later control (a gate, a ratchet, debt) names Test Cases and needs this answer first.

- `PASS` (exit 0): the report is valid and complete and every required Test Case is GREEN **with a successful execution** (`succeeded`). GREEN evidence without a successful execution is not GREEN evidence.
- `FAIL` (exit 1): a required Test Case is established RED, that is reported RED and executed (`succeeded`). An established failure is never hidden by an unrelated UNKNOWN Test Case or an incomplete run. Each such Test Case is named in `detail`.
- `UNKNOWN` (exit 2), never a pass: an incomplete or foreign report, a required Test Case missing from it, UNKNOWN, or GREEN without `succeeded`, a RED whose execution failed or did not run, and a `required` that is empty or not a list of guids, with no established failure.
- `ERROR` (exit 3): input that is not that JSON object, and an unknown subject.

The result is `kaal-shares/result@1` with `tool` `kaal-controls detect required`, the evidence in the opaque `detail` (`required`, and the Test Cases found `red` and `unknown`). A consumer who holds the rule and report in files pipes them in; where formats do not fit, the consumer adds a transform step.
