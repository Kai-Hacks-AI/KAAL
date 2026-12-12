---
id: REQ6
guid: b28b2755-0b8d-4198-ad26-803d252df131
---

# REQ6 - GUIDES is written in TypeScript and ships compiled

The package's source is erasable TypeScript, and its Cases are TypeScript, run by `node --test` on Node 24 with no extra framework. The package declares a TypeScript build in its manifest (`kaalBuild`, with the Skill as the declared Skill) and PACKAGES builds it: the Skill source lives in `13-source/skills/kaal-guides` and its compiled scripts land in `skills/kaal-guides/scripts` of the built package, where the `kaal-guides` command is. The scripts directory holds TypeScript sources and the instructions for the scripts, `AGENTS.md` ([REQ16](req16.md)), and nothing else. The package has two different `AGENTS.md`: the development one at its root, which guides the agents that work on the package, and the consumer one, which guides the agents that use the delivered package. The manifest declares the source of the consumer file next to the Skill (`kaalBuild.agents.source`, `13-source/agents/AGENTS.md`), Pick delivers it unchanged as the package's `AGENTS.md`, and the root file is never that source and never a copy of it. Each file points only at files that exist where its reader finds it: the consumer file in the delivered package, the development file in the source package ([TC80](../02-changes/CHG22/gaps/GAP1-consumer-agents-declared.case.test.ts), [TC81](../02-changes/CHG22/gaps/GAP2-agents-links-resolve-where-read.case.test.ts)). No hand-written JavaScript code is kept in the package, and behaviour does not change: the command, its result, its diagnostics and the Skill text are as before.

[TC19](test-cases/TC19-typescript-source.test.ts) verifies it by reading the package.
