---
id: GAP2
guid: b57ad6b5-1da2-4a7e-9b70-f4827314956f
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP2 - GUIDES has no build script

**Current:** `package.json` has no `build` script, so a consumer that runs `npm run build` on every package finds nothing to run.

**Target:** a `build` script exists. Today the shipped scripts are plain JavaScript run as written, so `build` checks them (`node --check`); the compiler is added when CHG5 moves GUIDES to TypeScript.
