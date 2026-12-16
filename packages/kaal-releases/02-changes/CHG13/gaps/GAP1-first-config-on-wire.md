---
id: GAP1
guid: 908bd262-bf91-438c-8762-b4abe5e2b5af
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP1 - the first route config of a folder cannot ride `wire/*`

**Current:** a route config that does not exist yet on main is an ungoverned path, refused on a reserved step such as `wire/*`.

**Target:** REQ3 amended: an added `<folder>/.kaal/config/release.conf` that does not exist on main and that no config governs fits the hop `wire/* -> main`; an existing config stays governed by its own routes.

A declaration only: no status and no Case pointer.
