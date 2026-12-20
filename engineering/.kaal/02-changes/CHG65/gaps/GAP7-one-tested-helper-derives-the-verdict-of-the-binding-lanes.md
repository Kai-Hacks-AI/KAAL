---
id: GAP7
guid: 15f42244-f004-49a0-af42-4c997ab869b6
---

# GAP7 - one tested helper derives the verdict of the binding lanes

**Current (main):** no workflow derives an aggregate verdict from lanes (the lanes of standard item 11 do not exist yet), and nothing says how an aggregate must derive it, so the only way for the judge to see the behaviour was to run the judged workflow's own step.

**Target:** one Engineering helper, `derive-verdict.sh --binding <lanes> <lane>=<result> ...`, derives the verdict: PASS when every binding lane succeeded, whatever an advisory lane did; FAIL (exit 1) when a binding lane failed or was cancelled; UNKNOWN (exit 2) when a binding lane has no evidence (skipped, missing, unknown result) or the binding is empty; ERROR (exit 3) on a malformed call. It prints `outcome=<verdict>`. The helper has its own Test Cases that fake the lane results. An aggregate row calls this helper; the judge checks that it does and never runs the judged workflow.

A declaration only: no status and no Test Case pointer.
