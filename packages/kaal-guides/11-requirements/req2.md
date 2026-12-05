---
id: REQ2
guid: c91bdff3-ce1b-4f52-8f6e-0f1cd4f23776
---

# REQ2 - A Skill is organized by LASER and carries its own evaluation definition

A KAAL Skill is a directory whose only required file is `SKILL.md`. LASER names the optional folders a Skill uses by need: `libs/`, `assets/`, `scripts/`, `evals/` and `references/`. No folder is mandatory, KAAL keeps no whitelist of folders, and any other folder the Agent Skills specification allows stays allowed. The Skill carries its own scripts, libraries, resources and evaluation definition, so a built copy placed anywhere works from the copy alone. The Skill's `evals/` holds the definition (`evals/evals.json`) and the files it names. Evaluation results (run records, grading, timing, benchmark) stay outside the Skill.

[T2](test-cases/T2-skill-carries-evals-not-results.test.mjs) verifies the shipped GUIDES Skill.
