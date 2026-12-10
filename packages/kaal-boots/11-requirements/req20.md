---
id: REQ20
guid: 16daaf06-46aa-4b74-8125-46ba0045796f
---

# REQ20 - KAAL dependencies resolve to npmjs

Every KAAL package BOOTS depends on (`@kaihacksai/kaal-shares`, and `@kaihacksai/kaal-hosts` once BOOTS uses it) resolves, in BOOTS' lockfile, to the version declared in `package.json` from the npmjs registry, with its integrity, and never to a local, vendored or `file:` tarball. Bundling it into the Skill (PACKAGES' build) is allowed; the source of what is bundled is npmjs.
