---
id: hosts/RR
---

# kaal-hosts: release readiness for 0.0.1-rc.0

A living record, not a PLAN or a backlog. Readiness is not completeness: deferred requirements do not block rc.0 if the delivered scope is coherent, verified and useful. The shared gates are referenced, not repeated: S (Ship and Confirm, PACKAGES), T (release tag protection with operational tag creation, Engineering), G (CI evidence), and Kai's publish go.

**Next version:** `0.0.1-rc.0`. No `package.json` yet, so it is not declared in the package.

**Publication status:** not published. HOSTS is not on the BOOTS rc.0 path as a package. It supplies the Publisher identity that gate T needs.

## Delivered scope (on main)

- REQ1: a Case runtime on Node 24 or later with retained evidence (HOSTS C1).

## In flight

- CHG2 declaration: GitHub App declaration and check, Publisher identity report and logo. DO in PR #3980, approval pending. TC3 is UNKNOWN until the Owner records the App id.
- CHG4 `runCommand` and `kaal-hosts run` (GUARDS BLK3): DO in flight. `package.json` and the declared build now exist for HOSTS. The Cases read SHARES through the package, so CI needs SHARES on the collector first.

## Outstanding Changes

- Reusable authentication (minting, grants).
- Release tag creation by the Publisher, the GitHub call. This is on the critical path of gate T: the declaration and ruleset alone are not enough.
- More Publisher GitHub abilities, and the AID and PUSH migration. Reassessed against the minimum rc.0 scope: **deferred**. rc.0 needs only the declaration, authentication and tag creation (CHG2 and CHG3). Nothing in the first governed publication needs AID or PUSH to move.

## Dependencies

- Engineering: gate T (ruleset with one bypass actor, compared with the Publisher identity report), and CI evidence for the Cases, by Engineering's choice of wiring (need N1).
- Owner: creating and installing the Publisher App and recording its App id (a WIRE, separate go).
