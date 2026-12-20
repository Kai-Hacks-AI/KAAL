---
id: GAP1
guid: b473360e-6dc2-4dda-a0c2-4be2985c24df
kind: gap
targets: [4c7ebad3-0f80-40b3-8c2e-5307febe6180]
---

# GAP1 - packaged by the standard

**Targets:** REQ20

**Current (main):** The Skill and its plain `.mjs` script are kept in a `skills/` folder at the package root, `package.json` declares no build, and the only `AGENTS.md` is the development one.

**Target:** Sources under `13-source/skills/kaal-tests/`, the build and the consumer `AGENTS.md` declared in `package.json`, and the flat `skills/` source folder gone. Behaviour unchanged.
