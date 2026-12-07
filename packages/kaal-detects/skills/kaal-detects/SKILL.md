---
name: kaal-detects
description: Record a Defect in the DETECTS form (id, guid, declared elements, side, known-red list) and state its scope and the evidence of its existence and resolution.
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

- `declares` lists the declared elements: the only things a correction of this Defect may change. Name the smallest element (`path#element`), never a wildcard, never a whole file where an inner element can be named. A Case that pins the vulnerable fact, or a root file, may be declared.
- `side` is set at triage: `content` (what is moved, the solution) or `machinery` (what is moving). Look in the matching place; looking the wrong way is itself a problem.
- The record carries no status, owner, solution or `verifiedBy`. A Case verifies the Defect by listing its guid; the Defect never lists its Cases.
- `known-red.json` beside it is `{ "defect": <guid>, "cases": [<Case guid>] }`: the Cases that are RED on purpose while the Defect is open. Entries are only removed.

# Scope and evidence

1. Scope: a correction may change only the declared elements, on the declared side, compared as content. Anything else differing is outside the Defect. An element or side you cannot identify is UNKNOWN, never a pass; a declared side that does not match where the differing elements are is not a pass.
2. Existence: record the Defect and show its verifying Case(s) RED before the correction, with the known-red entries. Where and when you store and deliver the record is your own policy.
3. Resolution: the same Cases are observed GREEN after the correction and its known-red entries are removed. Removing the entries alone is not resolution.
4. RED before and GREEN after apply regardless of the Change strategy that carries the correction. Whether a correction may be an emergency Change, what it may touch and how it is isolated is CHANGES' to say, not DETECTS'.

Observing the Cases is TESTS and judging is CONTROLS; DETECTS only reads the form. Do not invent a rule file, branch name or check name here.
