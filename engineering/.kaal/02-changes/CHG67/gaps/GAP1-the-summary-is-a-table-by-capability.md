---
id: GAP1
guid: 54994e6c-a35a-4adf-a1cc-3ceb2ed2fcf4
---

# GAP1 - the summary is a long list, not a table by capability with a verdict at a glance

**Current (main):** the job summary of `verify engineering workflows` is a list of findings. There is no per-capability view and no single line saying how many capabilities are green.

**Target:** the summary opens with one line (the outcome, how many of the capabilities are green, the findings by verdict, and the revisions judged), then a table with one row per capability and one block for Engineering. A capability's row has the columns workflow, conf, shape (items 2 to 9), lanes (item 11), other (every other item of the standard that applies: 1, 5, 6, 7, 10, 12 and 13) and overall, each 🟢 PASS, 🟡 UNKNOWN, 🔴 FAIL, or · where it cannot be judged yet (no workflow). Overall is the worst of every judged item of the standard, whichever column shows it: a violation outside the named columns turns the capability red, an UNKNOWN turns it yellow, and green means every applicable item passed. The table is rendered from the same value as the JSON result (item 4), by one script, `render-judgement.sh`, so the two cannot disagree.

A declaration only: no status and no Test Case pointer.
