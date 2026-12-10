---
id: PLN14
guid: 9d92e0af-8233-491e-b4fa-4fb9e9a49c5a
---

# PLAN CHG14 - BOOTS defines two releases, and the first is reachable

## Intent

Kai (10 Dec): BOOTS has two releases defined, and a few Changes to reach them. This PLAN defines both releases by the RELEASES convention (`02-releases/0/0/1/rc.0/` and `.../rc.1/`, each a `release.md` with its Case beside it) and maps the existing and the new Changes onto them. It is also the Change that reaches **0.0.1-rc.0**; CHG15 reaches rc.1. The release never lists its Changes: each Change points at its release (`release:` in its `change.md`, opaque to CHANGES), and a release is judged by the two generic Tests of RELEASES, Started and Delivered, derived and never declared (Owner/CPO, #4619 and RELEASES CHG5).

## What exists on main (checked before proposing anything)

RELEASES (on main) defines the folder convention and `release.md` (`id`, `guid`, `version`, `contents`), with the Case beside it. The `release:` pointer in a `change.md` is **not yet defined on main**: the CHANGES format on main (`references/change.md`) has no such file or field, and RELEASES' `status` (CHG5) is not built. The Owner decided the pointer lives in `change.md`, CHANGES owns the format, and this PLAN uses it in CHG14 and CHG15 only; the existing BOOTS Changes get theirs by narrow amendments once CHANGES has it (a need on CHANGES, not a block of BOOTS). PACKAGES' publishing route (`kaal-publishing.yml`, `engineering/.kaal/config/publishing.json`) already knows a first publication (`firstPublication`, placeholder version `0.0.0-stage`). Nothing on main defines a registry or a capability install, so those are BOOTS' own, built on the parked C5 ideas below.

## The two releases

| Release | Delivers | Publication |
| --- | --- | --- |
| 0.0.1-rc.0 | `kaal` with help, `init` and `install` (SHARES contract), on the Skill-alone layout (`skills/kaal-boots/scripts/`), `init <package>`, which installs a capability into `.kaal` (REQ18), and the standard minimum of a package: `verify self` and one outward `verify case <directory>` (CHG13) | The Owner publishes by hand and declares `firstPublication`. npmjs knows BOOTS only after it, so no OIDC route can precede it. |
| 0.0.1-rc.1 | the registry of Capabilities, derived from `.kaal` (REQ19), BOOTS on HOSTS (REQ14, REQ15) | Staged through `kaal-publishing.yml` with OIDC, no token and no manual publish. Needs BOOTS on npmjs with its trusted publisher attached (CHG15 BLK2). |

Each release's Case (`release.test.ts`, TC61 and TC62) holds no list of Cases. It reads the status that RELEASES derives by its two generic Tests (Started: a Change targets the release; Delivered: every targeting Change is delivered), which the consumer composes and passes in: `closed` is GREEN, `open` and `not-started` are RED, anything missing or inconclusive is UNKNOWN, never GREEN. CHANGES owns the verdict of each Change, so what each Change delivers is judged there, through its own Cases. Nothing is published or confirmed by these Cases: publication stays the Owner's and Engineering's, and Confirm is PACKAGES'.

## Existing and new Changes on the releases

| Change | State | Release |
| --- | --- | --- |
| CHG8 SHARES command contract | closed on its collector | rc.0 |
| CHG9 rc.0 release PLAN (13 blocks, UNKNOWN) | its collector; the blocks for the manual publication steps (tag, bind, publication, Confirm) are the steps of rc.0 | rc.0 |
| CHG10 Skill-alone layout | closed on `kaal-boots-scripts` | rc.0 |
| CHG12 fixture reads the PACKAGES bin | merged on `kaal-boots-packages-bin` | rc.0 |
| **CHG14** (this) capability install into `.kaal` | new | rc.0 |
| CHG11 HOSTS adoption | PLANNED, blocked (BLK1 evidence, BLK2 HOSTS rc.1) | rc.1 |
| **CHG15** registry of Capabilities | new | rc.1 |
| CHG13 `verify self` and `verify case` | PLANNED, blocked | rc.0 (Owner, 10 Dec) |

CHG9's earlier rc.0 text expected HOSTS rc.0 on npmjs inside BOOTS rc.0, while CHG11 moves BOOTS onto HOSTS in rc.1. With the split above, rc.0 keeps BOOTS' own host code (as today) and rc.1 adopts HOSTS. That is the Owner's decision, already recorded in CHG11, and this PLAN follows it.

## The standard minimum package (Owner, 10 Dec)

rc.0 lands at least the standard minimum package: `verify self`, and at least one outward verify that challenges other packages. For BOOTS that is `kaal verify case <directory>`, the target-agnostic standard check of a CASE declaration (CHG13, REQ16 and REQ17). CHG13 therefore belongs to rc.0, and its `release:` pointer is added to its `change.md` by a narrow amendment on its collector when CHANGES defines the format.

One consequence for CHG13's DO, recorded here so it is not lost: `verify self` runs the Cases that BOOTS **ships**, against the **installed** copy of BOOTS. It must not rebuild BOOTS through PACKAGES, which is what the Cases do today and why they take minutes. So the shipped Cases are a set that runs from an installed BOOTS alone. This resolves the open question in CHG13's item 4 in direction only; SHARES' self-check interface (CHG13 BLK1) still decides how it is run. The DO does not start before that is settled.

## Reuse from the parked C5 registry

Kept: `.kaal/` is the installed truth and `node_modules` only transports; BOOTS installs the whole package as delivered and restructures nothing; identity (version and digest) is PACKAGES', preserved as delivered, never derived; the same capability name from two sources is never resolved silently. Left out for later: Skill placement (`place`), update discovery, other sources, Agents, Skills and Exchanges in the registry, command dispatch (CHG6). The command name `init <package>` is C5's.

## Gap and Cases (rc.0)

REQ18 and GAP1: a capability cannot be installed into `.kaal`. TC53 (REQ18) goes through the public interface, shows that the installed bytes equal the package's bytes, and is RED today; TC55 (GAP1) tests the delta only. Fixtures follow the shared fixture and may be refined by a narrow amendment in the DO.

## Blocks

BLK1 the Skill-alone layout (CHG10) is on main, BLK2 SHARES rc.0 is published and BOOTS depends on that published version, not a vendored tarball: a hard block for the publication, by the Owner's standing rule that a HOSTS or SHARES dependency not on npmjs blocks any publication of any KAAL package. rc.0 uses no HOSTS, so it has no HOSTS block. The supplier's publication and what BOOTS actually resolves are different evidence: the second is REQ20 (TC64) and GAP2 (TC65), read from BOOTS' own manifest and lockfile, RED while the lockfile points at `vendor/`. TC64 covers HOSTS too once BOOTS declares it. Both are UNKNOWN today. CHG13 brings its own block (SHARES offers the self-check interface) into rc.0. The release Case TC61 and the blocks together decide when rc.0 is delivered.

## First publication, plainly

BOOTS is not on npmjs. npmjs attaches a trusted publisher only to an existing package, and the existing workflow refuses to stage a package that does not exist ("a first publication of a new package is manual"). So rc.0 is the manual first publication, and rc.1 is the first OIDC release. PACKAGES' Confirm already knows a first publication when the authorization declares it. The Owner decided (#4686) that the first publication is real, working rc.0 content, not the `0.0.0-stage` placeholder.

## Scope

PLAN only, with the two release definitions. No code, no WIRE, no publication, no change to CHG8 to CHG13.

## Status: PLANNED (blocked)
