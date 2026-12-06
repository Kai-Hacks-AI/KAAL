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

- CHG2 declaration: GitHub App declaration and check, Publisher identity report and logo. Delivered (#3980). TC3 is UNKNOWN until the Owner records the App id.
- CHG4 `runCommand` and `kaal-hosts run` (GUARDS BLK3): DO delivered in the collector (#4038). Three-operating-system evidence is outstanding and mandatory before promotion (needs N1 of CHG2 and N3 of CHG5). `package.json` and the declared build exist; SHARES is a bundled dependency until it is on npmjs.
- CHG3 authentication and tag creation: PLAN and the identity amendment (#4040) are in; the DO follows.
- CHG5: PLAN approved. DO in review: `kaal-hosts host` (REQ8, host facts holds / does-not-hold / unknown). OS-specific Cases and the retirement of the legacy hosting setup follow, each retirement step needing Kai's separate go. Needs N2 (TESTS) and N3 (Engineering).

## Outstanding Changes

- Reusable authentication (minting, grants).
- Release tag creation by the Publisher, the GitHub call. The Publisher is outside the rc.0 critical path of BOOTS (CPO, review of #4040): it is not a blocker for the first governed publication.
- More Publisher GitHub abilities, and the AID and PUSH migration. Reassessed against the minimum rc.0 scope: **deferred**. The Publisher work (CHG2 and CHG3) is not on the rc.0 critical path. Nothing in the first governed publication needs AID or PUSH to move.

## Dependencies

- Engineering: gate T (ruleset with one bypass actor, compared with the Publisher identity report), and CI evidence for the Cases, by Engineering's choice of wiring (need N1).
- Owner: creating and installing the Publisher App and recording its App id (a WIRE, separate go).
