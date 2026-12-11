---
id: REQ6
guid: b28b2755-0b8d-4198-ad26-803d252df131
---

# REQ6 - GUIDES is written in TypeScript and ships compiled

The package's source is erasable TypeScript, and its Cases are TypeScript, run by `node --test` on Node 24 with no extra framework. The package declares a TypeScript build in its manifest (`kaalBuild`, with the Skill as the declared Skill) and PACKAGES builds it: the Skill source lives in `13-source/skills/kaal-guides` and its compiled scripts land in `skills/kaal-guides/scripts` of the built package, where the `kaal-guides` command is. The scripts directory holds TypeScript sources and the instructions for the scripts, `AGENTS.md` ([REQ16](req16.md)), and nothing else. No hand-written JavaScript code is kept in the package, and behaviour does not change: the command, its result, its diagnostics and the Skill text are as before.

[TC19](test-cases/TC19-typescript-source.test.ts) verifies it by reading the package.
