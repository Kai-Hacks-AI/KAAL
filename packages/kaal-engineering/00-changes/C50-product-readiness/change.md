# C50 change

Asked by the CPO through the coordinator (28 Nov): raise the standard of README.md and AGENTS.md of every KAAL product, and test agent comprehension of the repository and of the packaged artifact, without coaching. Engineering coordinates the common standard and the publication acceptance with each capability owner. It must not disturb the 2 December work.

## What is true today (read from main, 28 Nov)

| Product | README | AGENTS.md | Note |
| --- | --- | --- | --- |
| kaal-controls | 14 lines, "candidate Agent Skill, not published" | none | a Skill and the scripts it runs, none described |
| kaal-hosting | 104 lines | 11 lines | the only one with an AGENTS.md |
| kaal-core, kaal-guard, kaal-testing | 158 to 275 lines | none | the root `AGENTS.md` points an agent at `engineering/core` |
| the other 12 packages | 0 to 77 lines | none | |

## The design: four parts, each with one owner

1. **The standard** (Engineering owns it): `engineering/acceptance/readiness/standard.json` names what a product's README and AGENTS.md must hold, and the five dimensions of comprehension.
   - README chapters: *What it is*, *What it can do* (the supported public entry points, by name), *Who it is for and when to use it*, *How to use it* (install and a first command), *What it does not do*, *Status*.
   - AGENTS.md chapters: *Orient* (one sentence, where things live), *Discover* (the supported public entry points an agent can use: bins, exports, skills, each by name), *Consume* (how to call each and what it prints), *Do not* (what an agent must not do with the product).
   - **Public entry points are what the package declares**: its `bin` entries, its `exports`, and its skills (the directories under `skills/`). An internal script is not an entry point and is not required to be documented; a script a skill tells an agent to run is documented by that skill. The standard names no product.
2. **The structure check** (Engineering owns it): `engineering/acceptance/readiness/product-readiness.mjs --check <product directory>` reads the repository, and with `--packed <tarball.tgz>` reads the **content** of the packed artifact's README.md and AGENTS.md (not only its file list). It fails, naming each fault, when: a document is missing in the repository or in the packed artifact; a required chapter is missing in either; a public entry point is named in neither document; a bullet of the chapters *What it can do* and *Discover* (each begins with an entry point's name in backticks) names an entry point the package does not ship (stale); or the packed documents differ from the repository's (a stale or wrong pack). Exit 0 complete, 1 faults, 2 unreadable, never a pass on doubt.
3. **The answer key** (the capability owner owns it, one per product): `readiness-key.json` holds, for each of the five dimensions (*purpose*, *applicability*, *public capabilities*, *correct usage*, *limitations*), the facts a correct understanding states, each with the terms that show it was stated (any of), and a list of wrong claims that must not be asserted (for instance that the product is unpublished when it is published, or that an entry point does something it does not). The key is written by an owner who is not the agent that answers.
4. **The comprehension acceptance** (Engineering owns the harness): an agent with no coaching gets one neutral task, "describe this product: what it is, what it is for, what it can do, how to use it correctly, what it cannot do", twice: with the repository checkout only, and with the **packed artifact installed in a fresh host** only (the `install()` of the Acceptance lane). The answer is an **acceptance criterion with a verdict**, not a record:
   - `product-readiness.mjs --score <answer> --key <readiness-key.json>` passes only if **every dimension** has at least its minimum number of key facts stated and **no wrong claim** is asserted. Naming the entry points covers only the *public capabilities* dimension, so an answer that lists names and nothing else fails.
   - A second agent that neither answered nor wrote the product's text, the grader, reads the answer against the key and states for each dimension whether it is correct, citing the answer's lines. **Both verdicts must pass.** The mechanical score is the floor that name recognition cannot clear; the grader is what reads meaning. The run, both verdicts and the answer are kept as evidence, counted by runs and not by time.

## The order

- **Not before 2 December.** The standard and the checks are prepared now as a PLAN; the DO promotes when the queue is idle, and nothing here gates a promotion.
- **Controls first** (it is next to npm): the Controls owner rewrites its README and AGENTS.md and writes its answer key as its own Change against the standard; Engineering supplies the standard, the check and the harness, not the text.
- **Each product** follows as its owner's Change, with its own status (conforming or not yet), so a product that is not ready does not block one that is. A product reaches npm only when its structure check is green on the packed artifact and both comprehension verdicts pass: that gate is Publishing's, by the Owner's go for the first publication, not a ruleset change.

## Design questions, with recommendations

1. **Test comprehension in the Case lane with a model.** Recommend no: an LLM answer is not reproducible, so it would be a flaky Case. The Cases pin the structure check, the scoring against a key and the negative packed cases; the model runs are acceptance evidence of a publication run.
2. **Let the writer of a product's README write its answer key.** Recommend the capability owner writes the key and neither the answering nor the grading agent wrote the text.
3. **A standard that applies to all products at once.** Recommend one standard with a status per product.

## What this Change pins (Cases, plain `.test.mjs`)

The Cases use a small fixture product in a temporary directory, packed with `npm pack` where a packed artifact is needed, so they need no build, no network and no model.

- T1768: the standard names the chapters of README and AGENTS.md, the five comprehension dimensions and the rule that public entry points are bins, exports and skills; it names no product. RED until the DO.
- T1769: the structure check on the repository: names each fault (a missing AGENTS.md, a missing chapter, a public entry point named nowhere), does not ask for an internal script, passes a complete product, exits 2 on an unreadable directory. RED until the DO.
- T1771: the scoring against a key: an answer that names every entry point and nothing else fails; an answer that states every dimension passes; an answer that asserts a wrong claim fails even if it covers every dimension; a name inside another name does not count; an unreadable answer or key is exit 2. RED until the DO.
- T1772: the structure check on a readable packed artifact: one missing its AGENTS.md or its README, one whose packed README lacks a chapter, one whose documents name an entry point the package does not ship, and one whose packed documents differ from the repository's each exit 1 naming the fault; a good pack exits 0; an unreadable tarball exits 2. RED until the DO.

## Not in this Change

The text of any product's README or AGENTS.md; running the comprehension acceptance (that is the DO of the first product's publication, with the Owner's go); the npm publish; a workflow or ruleset change; a change to the root `AGENTS.md`.
