---
id: REQ4
guid: cc67735a-e066-4189-bc93-f1d514364c86
---

# REQ4 - Say whether a Skill is valid

`kaal-guides verify skill <target>` says whether a Skill is valid: it conforms to the agentskills.io format and to the KAAL LASER convention that GUIDES owns. It returns a SHARES result (`kaal-shares/result@1`): PASS when every rule holds, FAIL with one diagnostic per violated rule, ERROR when it cannot run. `<target>` is a pointer to the Skill, not a hard-coded path: an existing directory is used as given, otherwise the target is a name resolved through the consumer's declaration (`.kaal/guides.json`, `{"skills": {"<name>": "<folder>"}}`, relative to where the command runs), so moving a folder changes only the declaration. A Skill can sit in many places (package source, the assembled `dist/`, `.kaal`, `.agents/skills`, `.claude/skills`, elsewhere): the declaration lists a name's locations (`{"skills": {"<name>": {"<label>": "<folder>"}}}`, or one folder as a string), `<name>@<label>` verifies one instance and a bare `<name>` verifies every declared instance, failing if any fails and naming the location in each diagnostic. The rules never depend on where the Skill sits, so the same Skill verifies identically in every place. GUIDES does not discover locations; it resolves the pointer it is given. A target that resolves to nothing is an ERROR execution (`TARGET_UNRESOLVED`), never PASS. `kaal-guides verify <skill-dir>` (CHG3) keeps working as the same question about a folder. It judges the folder the pointer resolves to, so a consumer can ask the same question of a Skill in its source and of the Skill assembled for distribution; where a package puts the Skill, and the package as a whole, is not GUIDES' concern.

Wiring names no path. `kaal-guides list skills [--label <label>]...` reads the consumer's declaration and prints one `<name>@<label>` per line, ending with the result line whose `detail.targets` repeats them; `--label` (repeatable) selects locations by label, so one CI step can check only some of them (a pull-request step the source and the assembled copy, a cron step the installed copies). Nothing selected is UNKNOWN, never green, and no declaration is an ERROR. `kaal-guides verify skills [--label <label>]...` verifies every selected instance and aggregates: PASS only if all pass, FAIL if any fails, UNKNOWN if none is selected. A workflow, hook or cron therefore carries labels and names, never folders.

The LASER rules (`libs/`, `assets/`, `scripts/`, `evals/`, `references/` are optional; `SKILL.md` is the only required item):

- No folder is required and none is forbidden: a Skill with only `SKILL.md` is valid, and a folder with another name is not an error.
- Evals follow the agentskills.io layout: `evals/` holds `evals.json` (a JSON object whose `evals` is a non-empty list of items with a `prompt`) and `evals/files/`, and every file an eval names exists. Nothing else belongs in `evals/`: eval definitions ship, run results do not.
- The Skill is self-contained: a relative link in `SKILL.md` stays inside the Skill folder and points to something that exists.

[TC12](test-cases/TC12-skill-validity.test.mjs) verifies it through the public command.
