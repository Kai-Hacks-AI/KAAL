---
id: PLN15
guid: e8427e23-f2c0-4bbc-9de2-90f87efc2426
---

# PLAN CHG15 - BOOTS rc.1: the registry of Capabilities

## Intent

Reach 0.0.1-rc.1, defined in CHG14. The registry lists the capabilities installed in `.kaal`. It is **derived** from what is in `.kaal` and never declared: BOOTS keeps no separate list and no status, a capability counts only when it is installed in `.kaal`, and removing it from `.kaal` removes it from the registry (Owner, 10 Dec). The default registry lives in `.kaal/`. It holds Capabilities only.

## Gap and Cases

REQ19 and GAP2: BOOTS cannot tell what is installed. TC54 (REQ19) checks the delivered digest and that removing a capability from `.kaal/` removes it from the registry, and is RED and TC56 (GAP2) tests the delta only. They need REQ18 (CHG14), the install into `.kaal`.

## Publication of rc.1

Through the staged OIDC route of `kaal-publishing.yml`: no token, no manual publish. Engineering and the Owner commit the authorization (`02-releases/0/0/1/rc.1/authorization.json`) before staging, PACKAGES' Ship stages the packed tarball and its Confirm checks it. BOOTS adds nothing to that route, and its part is to be publishable (Pick) and to exist on npmjs first (BLK2).

## Blocks

BLK1 HOSTS tells where an installed package's files are (the same need as CHG11's BLK2, HOSTS rc.1, PLAN #4494). BLK2 BOOTS exists on npmjs with its trusted publisher attached: an Owner action, shown only by the Confirm record of rc.0, UNKNOWN until then. BLK3 SHARES is on npmjs and BOOTS depends on it. By the Owner's standing rule (10 Dec) a HOSTS or SHARES dependency not on npmjs hard-blocks the publication, and a bundled or vendored tarball does not count: so HOSTS rc.1 (BLK1) must be the published one too, and BOOTS depends on the npmjs versions. CHG11 (HOSTS adoption) is the other Change of this release.

## Scope

PLAN only. No code, no WIRE, no publication.

## Status: PLANNED (blocked)
