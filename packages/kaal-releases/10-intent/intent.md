---
id: INT1
guid: 5e27a1b8-4cf2-4bcc-b901-6464aa25676c
---

# RELEASES = Release Expectations Leave Each Agent Sure Of Scope

- **Release**: a named set of delivered capabilities at one version, for example the KAAL packages at 0.0.1-rc.0.
- **Scope**: what the Release contains and what it waits on. RELEASES owns and defends that scope: it negotiates it down with the Changes that deliver the parts and up with the roadmap that prioritises the Releases.
- **Sure**: an agent can tell from main whether a Release is ready (its gaps closed and its blocks satisfied, each with evidence from the Release Plan's own Cases), without a prose status. Readiness is not closure or publication; those are separate acts with their own authority.

RELEASES is embryonic (Owner decision 12-06). It uses the generic planning artifact of PLANS (needs, verifying Cases, Observer evidence, UNKNOWN stays open) and does not restate it. It leaves the Change container to CHANGES and the allocation across Releases to ROADMAPS. First consumer: KAAL's own package release planning (BOOTS CHG9, PLANS CHG4).

**Verified by:** the Case of CHG1 GAP1 now; the target Cases of REQ1 once delivered.
