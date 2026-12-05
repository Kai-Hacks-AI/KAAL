---
id: REQ5
guid: 95b1ccc7-b539-4215-9ac8-0203e3c2d298
serves: [hosts/I2]
---

# REQ5 - The Publisher creates a release tag and does nothing else to a tag

`kaal-hosts publisher create-tag <tag> --sha <commit> --repo <owner/name> --pattern <refs/tags/...>` creates the tag at that commit and prints one JSON report (`kaal-hosts/release-tag@1`). The pattern is the consumer's own policy pattern, passed in: HOSTS holds no list of names. It refuses a name outside the pattern, no pattern, and a tag that already exists, and writes nothing in those cases. It never updates, moves or deletes a tag, and it makes exactly one write, the creation. The App id must be recorded for the command to run, so a declaration with no App id is refused (UNKNOWN for any Case that needs the live identity).
