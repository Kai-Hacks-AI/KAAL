---
id: GAP2
guid: 4779bb20-8720-4583-8ae0-135fc6f4f1dc
targets: [b28b2755-0b8d-4198-ad26-803d252df131]
---

# GAP2 - the Cases and their fixtures are plain JavaScript

The requirement Cases, the change Cases and their shared fixtures (`command.mjs`, `laser-skills.mjs`) are `.mjs` files. They already run on `node:test`; only the language changes, and they keep their ids, guids and `verifies` targets.
