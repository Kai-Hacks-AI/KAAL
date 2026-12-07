---
name: kaal-detects
description: Record a Defect and carry hotfix work in the DETECTS form: record with id, guid, declared elements and side, a known-red list, and the rules for admitting and closing a hotfix.
---

# Reading results

`kaal-detects list <15-defects folder>` prints one `kaal-shares/result@1` line and exits with the common contract's codes (0 PASS, 2 UNKNOWN when any Defect cannot be read, 3 ERROR). It reads only and changes nothing. `kaal-detects help` prints usage text.

# Record a Defect

A Defect lives in `15-defects/BUG<n>/`. Its record `BUG<n>-<slug>.md` starts with frontmatter:

```
---
id: BUG2
guid: <uuid>
declares: [package-lock.json, packages/kaal-hosting/package.json#dependencies.cross-spawn]
side: content
---
```

- `declares` lists the declared elements: the only things a hotfix for this Defect may change. Name the smallest element (`path#element`), never a wildcard, never a whole file where an inner element can be named. A Case that pins the vulnerable fact, or a root file, may be declared.
- `side` is set at triage: `content` (what is moved, the solution) or `machinery` (what is moving). Look in the matching place; looking the wrong way is itself a problem.
- The record carries no status, owner, solution or `verifiedBy`. A Case verifies the Defect by listing its guid; the Defect never lists its Cases.
- `known-red.json` beside it is `{ "defect": <guid>, "cases": [<Case guid>] }`: the Cases that are RED on purpose while the Defect is open. Entries are only removed.

# Admit and close a hotfix

1. Hotfix work closes exactly one Defect and travels alone: nothing else changes with it.
2. Record the Defect and show its Case RED on the state before the fix. Where and when you store and deliver the record is your own policy.
3. The fix touches only declared elements, on the declared side. Anything else differing is unwanted. An element or side you cannot identify is UNKNOWN, never a pass.
4. The Defect is closed only when its verifying Cases are observed GREEN and its known-red entries are removed. Removing the entries alone is not closure.

Observing the Cases is TESTS, judging admission and closure is CONTROLS; DETECTS only reads the form. Do not invent a rule file, branch name or check name here.
