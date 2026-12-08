---
id: hosts/RR
---

# kaal-hosts: release readiness for 0.0.1-rc.0

A living record, not a PLAN or a backlog. Readiness is not completeness: deferred requirements do not block rc.0 if the delivered scope is coherent, verified and useful. The shared gates are referenced, not repeated: S (Ship and Confirm, PACKAGES), T (release tag protection with operational tag creation, Engineering), G (CI evidence), and Kai's publish go.

**Next version:** `0.0.1-rc.0`, as declared in `package.json`.

**Publication status:** not published. HOSTS is a library with no command and no dependency on another KAAL package (CHG12). Nothing is bundled. It supplies generic GitHub App identity (any declared App, the caller passes the declarations) and the file and path functions other packages call (CHG11).

## Delivered scope (on main)

- REQ1: a Case runtime on Node 24 or later with retained evidence (HOSTS C1).

## In flight

- Delivered in the collector: the GitHub App declaration and check (CHG2), `runCommand` (CHG4), host facts (CHG5, `observeHost`), authentication and tag creation (CHG3), the library surface without commands or SHARES (CHG12), and the ten file and path functions (CHG11, in review).
- This record, README, LICENSE and AGENTS.md (CHG10).
- Three-operating-system evidence (`verify OS` on Linux, Windows and macOS, with Observer reports) is outstanding and mandatory before promotion.
- HOSTS ships no App declaration (CHG13): the Publisher's declaration, logo and rule are with Engineering (CHG18), and a caller passes `declarations`.
- TC3 is GREEN: it judges the generic identity report of an example App, and an unrecorded App id is reported as `null`, not UNKNOWN. The Publisher App id belongs to Engineering (its Case TC36 and CHG18), not to HOSTS.

## Outstanding Changes

- Reusable authentication (minting, grants).
- Release tag creation by the Publisher, the GitHub call. The Publisher is outside the rc.0 critical path of BOOTS (CPO, review of #4040): it is not a blocker for the first governed publication.
- More Publisher GitHub abilities, and the AID and PUSH migration. Reassessed against the minimum rc.0 scope: **deferred**. The Publisher work (CHG2 and CHG3) is not on the rc.0 critical path. Nothing in the first governed publication needs AID or PUSH to move.

## Dependencies

- Engineering: gate T (ruleset with one bypass actor, compared with the Publisher identity report), and CI evidence for the Cases, by Engineering's choice of wiring (need N1).
- Owner: creating and installing the Publisher App and recording its App id (a WIRE, separate go), tracked by Engineering, not HOSTS.
