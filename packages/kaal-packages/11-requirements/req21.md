---
id: REQ21
guid: 6b623947-a2d2-4354-9009-c4a28396ea4c
---

# REQ21 - PACKAGES is written in TypeScript and built by its own declared build

The source of PACKAGES, its Skill's scripts and its Cases are TypeScript (erasable syntax, Node 24 or later). PACKAGES declares its build like any package: Pick compiles it, and the package that Pack packs and a consumer installs holds runnable JavaScript and no TypeScript implementation source (declaration files, `.d.ts`, are not implementation source and may be there). PACKAGES can build itself: the build made by running the TypeScript source and the build made by running the built package give the same content. The installed command behaves as before.
