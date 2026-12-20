---
id: REQ21
guid: c6e2ef2f-00c3-499d-8b9d-28379044cc1a
---

The record of a Change (`change.md`) carries `kind: change` and a Gap carries `kind: gap` in its frontmatter; `type` appears only where a kind has variants: the kind `change` has the types normal, standard and emergency (REQ22), and the kind `gap` has none. The listing reads and carries the kind and does not interpret the type. The listing reads the kind from the frontmatter wherever the element sits, and where it is absent, as for a Change or Gap that exists before this requirement, from the place of the element (`change.md`, or the legacy `plan.md`, for a Change; `gaps/` for a Gap). Older elements are not rewritten. The public check reports a fact with rule REQ21, whose `element` is the path, `found` the kind the element declares and `expected` the kind its place gives, for every element whose `kind:` differs from the kind its place gives, where its place gives one; an element with no `kind:` yields no fact.
