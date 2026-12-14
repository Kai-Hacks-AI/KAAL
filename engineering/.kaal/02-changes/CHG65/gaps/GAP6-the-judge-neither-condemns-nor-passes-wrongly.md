---
id: GAP6
guid: a874a5c1-5efd-4b2b-97ae-5c3e32a68643
---

# GAP6 - the judge neither condemns a harmless construct nor passes a defective workflow

**Current (DO #5171 as first written):** item 5 flags every `|| true`, so an optional `grep` extraction is a false FAIL; items 2 and 3 accept their fields anywhere in the file, comments included; item 7 accepts an exit-code capture that decides nothing; item 11 accepts lane names and variables without the aggregate being fed by the binding lanes; item 13 can PASS while an unowned second workflow is FAIL.

**Target:** a false FAIL is a defect of the judge and a false PASS is a defect of the judge, not workflow debt. Item 5 fails a concealed failure (`continue-on-error`, or `|| true` on a verification or runner command), accepts a harmless shell construct (an optional extraction such as `grep ... || true`), and is UNKNOWN for an `|| true` it cannot classify. Items 2 and 3 read the real construction of the decision and the result, with comments removed. Item 7 requires that the captured exit code decides the verdict. Item 11 requires that the aggregate row derives its verdict from the binding lanes: the judge runs the aggregate's own shell step against fake lane results (the environment is faked, the behaviour is the workflow's), and requires PASS when the binding lane succeeds whatever an advisory lane does, FAIL when a binding lane fails, and UNKNOWN when a binding lane provides no evidence or the binding is empty; an aggregate that only echoes the lanes decides nothing and is FAIL. Item 13 is FAIL whenever an unowned second workflow is. Where evidence cannot establish compliance the verdict is UNKNOWN.

A declaration only: no status and no Test Case pointer.
