# DO - GUIDES CHG22, GUIDES declares its consumer AGENTS.md

The DO is on the CHG22 PLAN (#4976, approved by the CPO), adopting PACKAGES CHG31 (#4972). It runs no eval, wires nothing and publishes nothing.

## What changed

- **`13-source/agents/AGENTS.md`** is the consumer guidance (the pointer to `skills/kaal-guides/SKILL.md` and the SHARES reference, as shipped so far), and `kaalBuild.agents.source` in `package.json` declares it.
- **The root `AGENTS.md`** is now the development file: where the Skill source is, how to build and test, the Change flow, and links that resolve in the source package. It says it is not the consumer file.
- **REQ6** states the two files and the declaration.

## Verified

TC80 and TC81 are GREEN (2 of 2 each). Pick and Pack of `packages/kaal-guides` with the PACKAGES tool: verdict `ready-to-pack`, no findings, no advisory for the delivery, and the packed `AGENTS.md` equals the declared source byte for byte (evidence of the run, not a Case). The delivered consumer text is unchanged, so BASS' `agents` arm gives the same file as before; the digests that RH2 pins are those of the earlier artifact and GUIDES re-pins separately before any run.
