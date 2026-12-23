---
id: REQ34
guid: 4e0a3564-38d8-40d7-8080-effd638dd127
---

# REQ34 - A delivery needs a valid release tag

Ship delivers a package only when the release tag stands for the authorized artifact. Ship establishes, from the repository it is given and before it asks the destination for anything, that: the release tag `<name>@<version>` exists; it resolves to the commit the authorization names as the artifact's source (`sourceRevision`); the package identity at that commit equals the identity of the Pack receipt and the name, version and artifact integrity equal the authorization; and the tag is protected against mutation and deletion. The release tag points to the source commit M of the authorized artifact. A later authorization or dispatch commit A, which carries the authorization record or runs the publishing workflow, never replaces M as the tag target, and the artifact identity (content digest and tarball integrity) is checked against its own source. A required pre-publication provenance relationship that cannot be established also refuses the delivery. A condition that is contradicted is FAIL; evidence that cannot be obtained is UNKNOWN; neither delivers. The precondition is enforced by Ship, not left to a procedure. It is the only gate PACKAGES applies to the tag: who creates it and the protection mechanism belong to the consumer (Engineering) and to HOSTS.

**What is established before publication (CHG39, D2).** The provenance commit npm attests to exists only after the version is staged, so no provenance of the exact candidate can be read before publication. The pre-publication relationship this requirement asks for is the one Ship can establish:
- the release tag resolves to M in the repository of record;
- M is an ancestor of the revision that carries the delivery;
- the content at M has the Pack receipt's identity.

The provenance of the published artifact is verified afterwards by Confirm. That the verifier works is shown on controlled evidence before a release, apart from Ship. The protection of the tag is read from the consumer's observation of the live ruleset (`--tag-protection`), bound to the repository of record and the tag Ship verified, and judged field by field (CHG39, D5). Whether the package changed between the source commit and the delivering revision is not judged here: the consumer's dispatch guard refuses that before anything is picked (CHG39, D3).
