---
id: REQ5
guid: 588234de-bcd2-472b-adfd-949a708cd88d
---

A change-container reference exists at `skills/kaal-changes/references/change.md`, and its frontmatter declares `change-container` and `case-placement`, so another capability can find where a Change lives and how it is identified. It states one more thing, which other capabilities rely on: change Cases (the Cases that verify gaps and blocks) live in the Change folder; target Cases live in the solution. It states nothing else: the rest of the standard (element identity) and planning content are other requirements.

**Verified by:** K4 on a package without the reference, on one whose reference lacks either declaration, and on two run-time packages: one with the Cases placed as declared (conforms) and one with a target Case in the Change and a change Case in the solution (both flagged).
