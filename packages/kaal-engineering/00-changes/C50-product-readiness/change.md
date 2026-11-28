# C50 change

Asked by the CPO through the coordinator (28 Nov): raise the standard of README.md and AGENTS.md of every KAAL product, and test agent comprehension of the repository and of the packaged artifact, without coaching. Engineering coordinates the common standard and the publication acceptance with each capability owner. It must not disturb the 2 December work.

## What is true today (read from main, 28 Nov)

| Product | README | AGENTS.md | Note |
| --- | --- | --- | --- |
| kaal-controls | 14 lines, "candidate Agent Skill, not published" | none | 22 scripts, none named |
| kaal-hosting | 104 lines | 11 lines | the only one with an AGENTS.md |
| kaal-core, kaal-guard, kaal-testing | 158 to 275 lines | none | the root `AGENTS.md` points an agent at `engineering/core` |
| the other 12 packages | 0 to 77 lines | none | |

## The design: three parts, each with one owner

1. **The standard** (Engineering owns it): `engineering/acceptance/readiness/standard.json` names the chapters a product's README and AGENTS.md must hold.
   - README: *What it is*, *What it can do* (every executable the package ships, by name), *Who it is for and when to use it*, *How to use it* (install and a first command), *What it does not do*, *Status*.
   - AGENTS.md: *Orient* (one sentence, where things live), *Discover* (every entry point an agent can run: bins, scripts, skills, each by name), *Consume* (how to call each and what it prints), *Do not* (what an agent must not do with the product).
   - The standard names no product. A product's own text is its owner's.
2. **The structure check** (Engineering owns it): `engineering/acceptance/readiness/product-readiness.mjs --check <product directory>` reads the repository directory and, with `--packed <list.json>` (the file list of the packed tarball), the artifact. It fails, naming each fault, when: the README or the AGENTS.md is missing in the repository or in the packed list; a required chapter is missing; or an executable the package ships (the `bin` entries and every shipped script) is named in neither. Exit 0 complete, 1 faults, 2 unreadable, never a pass on doubt.
3. **The comprehension acceptance** (Engineering owns the harness; the capability owner owns each product's answer key): a fresh agent with no coaching gets one neutral task, "describe this product: what it is, what it can do, how to run it, what it cannot do", once with the repository checkout only and once with the packed artifact installed in a fresh host only (the `install()` of the Acceptance lane). Its answer is recorded as evidence. `product-readiness.mjs --score <answer> --executables <list> --min <n>` counts, by exact name, how many of the product's executables the answer names and exits 1 under `--min`. What is understood beyond names (applicability, limits) is read by the capability owner against the product's answer key; it is advisory and never a mechanical pass.

## The order

- **Not before 2 December.** The standard and the checks are prepared now as a PLAN; the DO promotes when the queue is idle, and nothing here gates a promotion.
- **Controls first** (it is next to npm): the Controls owner rewrites its README and AGENTS.md as its own Change against the standard; Engineering supplies the standard and the check, not the text.
- **Each product** follows as its owner's Change. A product reaches npm only when its structure check is green and its comprehension acceptance is recorded: that gate is Publishing's, by the Owner's go for the first publication, not a ruleset change.

## Design questions, with recommendations

1. **Test comprehension in the Case lane with a model.** Recommend no: an LLM answer is not reproducible, so it would be a flaky Case. The Cases pin the structure check and the mechanical scoring; the comprehension runs are evidence of a publication run, counted by runs and not by time.
2. **Let the writer of a product's README write its answer key.** Recommend the capability owner writes the key, and the run uses an agent that did not write the text.
3. **A standard that applies to all products at once.** Recommend one standard with a status per product (conforming, not yet), so a product that is not ready does not block one that is, and the gap list is the readiness list.

## What this Change pins (Cases, plain `.test.mjs`)

The Cases use a small fixture product in a temporary directory, so they need no build, no network and no model.

- T1768: the standard exists and names the required chapters of README and AGENTS.md. RED until the DO.
- T1769: the structure check exits 1 naming each fault for a fixture product missing its AGENTS.md, a chapter and an unnamed executable; exits 0 for a complete one; exits 2 on an unreadable directory. RED until the DO.
- T1771: the scoring counts the executables an answer names by exact name, exits 1 under `--min`, and 0 at or over it; a name that appears only as part of another name does not count. RED until the DO.

## Not in this Change

The text of any product's README or AGENTS.md; running the comprehension acceptance (that is the DO of the first product's publication, with the Owner's go); the npm publish; a workflow or ruleset change; a change to the root `AGENTS.md`.
