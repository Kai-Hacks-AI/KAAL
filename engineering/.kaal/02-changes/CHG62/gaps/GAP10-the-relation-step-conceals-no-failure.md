---
id: GAP10
guid: 5534a936-fd17-45fc-a769-d9b34ad04589
---

# GAP10 - the relation step conceals no failure: it reports its verdict, and the step that always runs decides

**Current (collector, after the DO of amendment 3, #5280):**
- Confirm's relation step (`id: relation`) has `continue-on-error: true`, from amendment 2 (GAP7). It exits non-zero on FAIL and UNKNOWN, and the job carries on so that the verdict stays visible.
- The workflow standard forbids this. Engineering CHG65's judge (`judge-workflows.sh`, item 5, positive evidence: "no concealed failure") reports any `continue-on-error: true` as FAIL.
- The live workflow is not affected until a WIRE. Judged as if wired, `kaal-publishing.yml` is item 5 FAIL. The collector gives the same finding before and after #5280.

**Target:**
- **No `continue-on-error`.** The relation step has none.
- **The step reports instead of failing.** Its block writes `verdict` (PASS, FAIL or UNKNOWN) and `reason` as step outputs and in the summary, and then exits 0. That includes FAIL and UNKNOWN: the step's job is to report the relation, not to decide Confirm.
- **A step that cannot report fails.** If the block itself fails before it writes a verdict (an error of the runner or of a tool under `bash -e`), the step fails as any step does.
- **One step decides.** The step that always runs (GAP7) alone fails Confirm on the relation. It passes only when the relation step succeeded and its verdict is PASS. A FAIL or UNKNOWN verdict fails Confirm under its own name. A relation step that failed, or that wrote no verdict, fails Confirm as UNKNOWN.
- **Nothing is hidden.** A failure is never discarded: every non-PASS path ends in the always-run step exiting non-zero, and that step has no `continue-on-error`.
- **Judged as if wired,** `kaal-publishing.yml` has no item-5 finding.

This does not change what Confirm decides; it changes only where the failure is raised. GAP9's ordered rule and GAP7's reading of the verdict stay as they are.

A declaration only: no status and no Test Case pointer.
