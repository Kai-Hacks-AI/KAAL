---
id: REQ19
guid: eb6331ac-50d9-438a-afc7-e00bb654d055
---

`kaal-tests verify` can bind its report to what was verified. With `--revision <commit>` and optionally `--artifact <digest>`, the `kaal-tests/observer@1` report carries an additive `subject` with `revision` and, when given, `artifact`, exactly as declared, for a Case guid, a package directory and a run record. TESTS records the declared subject and neither reads a repository nor checks an artifact. A revision is a full lowercase hexadecimal commit id (40 or 64 characters) and an artifact digest is `sha256:` followed by 64 lowercase hexadecimal characters; any other value, or `--artifact` without `--revision`, is a command error (ERROR, exit 3, no report) and is never repaired or dropped. Without the options the report has no `subject` and is exactly the report of today. The report schema stays `kaal-tests/observer@1`, the field is additive, the report holds no verdict, and the consumer decides whether the subject is the one it expects.
