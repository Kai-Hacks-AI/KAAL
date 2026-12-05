---
id: REQ5
guid: 95b1ccc7-b539-4215-9ac8-0203e3c2d298
serves: [hosts/I2]
---

# REQ5 - HOSTS creates a release tag for a declared App that may, and does nothing else to a tag

`kaal-hosts github-app create-tag <tag> --app <app> --sha <commit> --repo <owner/name> --pattern <refs/tags/...>` creates the tag at that commit, through REQ4's authentication, for an App whose declaration holds the ability `create-release-tag`. An App without it is refused. The Publisher is the declared App that holds it, not a hardcoded caller. The pattern is the consumer's own policy pattern, passed in: HOSTS holds no list of names. It refuses a name outside the pattern, no pattern, and a tag that already exists, and writes nothing in those cases. It never updates, moves or deletes a tag, and it makes exactly one write, the creation: tags stay immutable.
