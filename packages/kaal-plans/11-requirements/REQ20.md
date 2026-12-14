---
id: REQ20
guid: d3cb2324-0c04-408f-bede-e6f2edb3bcb1
---

`kaal-plans verify <plan.md>` judges one plan file on its own and reads nothing else: no `change.md`, no sibling file, no Case, no Git. A plan file is well formed when its frontmatter has `kind: plan` and an `id` and a `guid` of its own, the `id` is not the id of a Change (`CHG<n>`), and it holds no `status` and no `release` (those belong to a Change or are derived). It judges structure and never readiness. The command speaks the SHARES contract (REQ18): one `kaal-shares/result@1` as the last line of standard output. PASS (exit 0) when the file is well formed, `detail` naming the plan's `id`, `guid` and `kind`; FAIL (exit 1) when it is not, each finding a diagnostic with code `STRUCTURE` naming the field, and a file with no frontmatter a finding too; ERROR (exit 3) with execution ERROR and no outcome when the argument is missing or extra (diagnostic code `USAGE`) or the file cannot be read (`PLAN_UNREADABLE`). The outcome UNKNOWN is not used: everything the command judges is in the file. `help` lists the command.

**Verified by:** Cases on fixtures: a well-formed plan, a plan with no `kind`, one that holds `status`, one that carries a Change id, one with no frontmatter and one with no `id` or `guid`, and the misuse forms (TC47, TC48).
