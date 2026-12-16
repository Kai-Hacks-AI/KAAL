---
id: INT1
guid: 5e27a1b8-4cf2-4bcc-b901-6464aa25676c
---

# RELEASES = Release Expectations Leave Each Agent Sure Of Scope

- **Release**: a declared identity, a version and a composition: the deliverables it contains, each with its own name and version. A deliverable can be a JavaScript package or any other artifact, and deliverables may be versioned independently of the Release and of each other. For example, the KAAL packages at 0.0.1-rc.0.
- **Scope**: which deliverables the Release contains, at which versions. RELEASES owns and defends that scope: it negotiates it down with the Changes that deliver the parts and up with the portfolio that prioritises the Releases.
- **Sure**: an agent can tell from main what a Release contains and whether the declared composition is well formed, without a prose status.

## Who owns what (Owner/CPO, 12-06)

Each capability owns its own mechanics and works independently; together they are more valuable through composition by the consumer.

- **PLANS** owns planning mechanics: gaps, blocks, evidence relationships and the generic readiness semantics (all gaps closed, all blocks satisfied, UNKNOWN stays open).
- **CHANGES** owns change mechanics: the Change container and its delivery.
- **RELEASES** owns release mechanics: what a Release is, its declared identity, version and composition. It does not own the versions of the components or how they are packaged (JavaScript or otherwise); whether components share one version is a consumer policy, which KAAL Engineering may choose.
- **PRIORITISES** owns portfolio mechanics: the order of Releases (the capability earlier called ROADMAPS).

RELEASES does not implement generic plan readiness and depends on no peer. A consumer that wants "is this Release ready" composes the PLANS verdict on the Release Plan with the RELEASES scope check; readiness, closure (the ACT) and publication stay separate acts, each with its own authority.

RELEASES is embryonic. First consumer: KAAL's own package release planning (BOOTS CHG9, PLANS CHG4).

## Why a delivery is independently governable (Owner/CPO, 12-12)

What travels together has one owner, one route and one review, so a delivery is one envelope with one complete route: its rules and stations can change, and be judged, without carrying or hiding another route's content. A SYNC brings main in and carries no content of its own, so it is a separate operation. The envelope is platform independent (RELEASES calls it a delivery; on GitHub it is a pull request); RELEASES judges it and the consumer presents it.

**Verified by:** the target Case of REQ1 once delivered.
