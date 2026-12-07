---
id: GAP3
guid: e29f18fc-55b2-4229-b1f9-fea5a1af7b0f
targets: [5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d]
---

# GAP3 - Pack reports the standard on the packed tarball, the total

**Current:** The standard is judged, once GAP1 exists, on the content of `dist` that Pick selects. Pack verifies that the tarball equals that selection and says nothing more, so what is shipped as a whole is not judged against the standard.

**Target:** The Pack report carries `total`, a list of `{rule, status, detail}`: `tarball-matches-dist` (the tarball holds exactly the paths of the Pick receipt) and `tarball-standard` (the rules `skill-holds-scripts`, `no-dist-shipped` and `kaal-declared` evaluated again on the manifest and the paths of the extracted tarball). Each status is PASS or FAIL, and Pack still produces the tarball. Running the installed package (`help` answers plain text with exit 0, the Skill copied alone runs) belongs to the target Case for REQ18, not to Pack.

A declaration only: no status and no Case pointer.
