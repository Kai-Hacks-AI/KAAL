---
id: REQ21
guid: 81b5d640-fa8e-4e7a-a34c-9c6c8d383310
---

# REQ21 - BOOTS has an eval definition that climbs BASS

BOOTS has an eval of its own artifact, defined as the GUIDES eval standard asks ([REQ10 of GUIDES](../../kaal-guides/11-requirements/req10.md)): a folder `20-learnings/rehearsals/RH3/` with `evals.json` and `RH3.md`, the four arms Bare, Agents, Skill and Script in that order, tasks that state the outcome and never name a BOOTS command, each derived from BOOTS' intent (it cites the intent guids it exercises in `kaal.tasks.<id>.intent`, as the GUIDES eval standard asks) and a fair, hard test of what BOOTS promises, a pilot for every task, and the digests of the packed artifact pinned. The definition names no model, runtime or evaluator and holds no binary. `kaal-guides verify eval packages/kaal-boots/20-learnings/rehearsals/RH3 --definition` is PASS. BOOTS' `10-intent/` gives each intent an `id` and a `guid` so a task can cite it. The tasks cover what BOOTS promises: help, `init`, `init <package>`, `install`, a refusal, misuse and the CASE concepts. RH2 (the pre-standard eval, arms A and B) stays as history, unmoved.
