---
id: REQ24
guid: d7680c89-357a-4b5b-a077-8aac4b2fa311
---

A folder declares the types of change allowed in it in `<folder>/.kaal/config/changes.conf`. The file lists tokens separated by commas or newlines, `#` starting a comment; a token is `normal`, `emergency` or `standard:<template>`, for example `.github/` holding `standard:wire, emergency`. Emergency is only a name: it can be listed and has no verifier yet. The nearest `changes.conf` above a path decides what is allowed there, so a nested folder with its own file is not governed by the file of its parent. A governed space for `wire` is a folder whose nearest `changes.conf` lists `standard:wire`. CHANGES reads only its own `changes.conf` and never the `release.conf` of RELEASES: the release configuration says how a change gets here, and this one which types of change a folder allows. The files that govern a delivery are those of the base, the tree of main, and never those of the delivery itself, so a delivery cannot grant itself a space; a `changes.conf` that a delivery adds is judged by the base like any other path. A token that is none of the three forms is carried as written and allows nothing.
