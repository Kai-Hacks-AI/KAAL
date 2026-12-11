---
id: REQ21
guid: 07185a14-0fed-4c04-b175-673d5aeb5cca
---

No file that SHARES ships names a retired verb. The shipped files are everything the built package holds: `SKILL.md`, `references/`, `evals/`, `scripts/`, `libs/` and the documents at the package root. A retired verb is one that a requirement replaced and that is wrong usage now; today that is `check` (replaced by `verify result`, REQ19). A shipped file that tells a reader or an agent to run `kaal-shares check` sends them to wrong usage (`ERROR`, 3), so the Case reads every shipped text file of the built package and fails on any retired verb after the command name. The inspection must be complete: directories are skipped deliberately, a file that cannot be read fails the Case and is never skipped, and the Case also fails unless it can show that the Skill's own files were inspected. Missing inspection evidence is never a pass. The list of retired verbs belongs to the requirement that retires one, so the next verb change adds its old name there and the Case finds any leftover, not an evaluator.

**Verified by:** the built package, read as files (`REQ21-no_retired_verbs.test.ts`).
