---
id: REQ5
guid: 95b1ccc7-b539-4215-9ac8-0203e3c2d298
serves: [hosts/I2]
---

# REQ5 - HOSTS creates a release tag for a declared App that may, and does nothing else to a tag

`kaal-hosts github-app create-tag <tag> --app <app> --sha <commit> --repo <owner/name> --pattern <refs/tags/...>` creates the tag at that commit, through REQ4's authentication, for an App whose declaration holds the ability `create-release-tag`. An App without it is refused. The Publisher is the declared App that holds it, not a hardcoded caller. The pattern is the consumer's own policy pattern, passed in: HOSTS holds no list of names. It refuses a name outside the pattern, no pattern, and a tag that already exists, and writes nothing in those cases. It never updates, moves or deletes a tag, and it makes exactly one write, the creation: tags stay immutable.

The creation is reported as done only when GitHub's answer returns the very ref and commit that were asked for. An answer that names a different ref or commit is an observed mismatch, a finding, and is never reported as created. A success answer that does not name the ref and the commit at all is malformed, cannot be checked, and is UNKNOWN. A refusal of the write that GitHub establishes (for example the reference already exists) is a finding. A write whose outcome cannot be confirmed, because GitHub answered with a server error or the connection was lost during the write, is UNKNOWN, is not retried, and the command says so: the tag may exist and is checked by a person or by another run, never assumed absent.
