---
id: REQ2
guid: c91bdff3-ce1b-4f52-8f6e-0f1cd4f23776
---

# REQ2 - A Skill is organized by LASER and carries its own evaluation definition

LASER stands for Let Agent Skills Execute Reliably. A KAAL Skill is a directory whose only required file is `SKILL.md`. LASER names the optional folders a Skill uses by need: `libs/`, `assets/`, `scripts/`, `evals/` and `references/`. No folder is mandatory, KAAL keeps no whitelist of folders, and any other folder the Agent Skills specification allows stays allowed. The Skill carries its own scripts, libraries, resources and evaluation definition, so a built copy placed anywhere works from the copy alone. A consumer receives the evals so that it can prove the Skill's value in its own context, so the definition runs outside KAAL in the consumer's own setup: every file it names lies inside the Skill and nothing in it needs the KAAL repository. The Skill's `evals/` holds the definition (`evals/evals.json`) and the files it names. Evaluation results (run records, grading, timing, benchmark) do not ship. They stay outside the Skill, in the repository under `20-learning`. A run points back at its eval in the Skill's `evals/evals.json` and holds no copy of the definition.
