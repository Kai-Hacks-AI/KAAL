---
id: REQ4
guid: cc67735a-e066-4189-bc93-f1d514364c86
---

# REQ4 - Say whether a Skill is valid

`kaal-guides verify skill <location>...` compares the Skill at each location it is given with what a Skill is supposed to look like, the agentskills.io format and the KAAL LASER convention that GUIDES owns, and returns a SHARES result (`kaal-shares/result@1`): PASS when every rule holds, FAIL with one diagnostic per violated rule, ERROR when it cannot run or when any location cannot be judged (including a location that does not exist), so a Skill that was not looked at is never a PASS. With several locations the answer is one result and each diagnostic names its location. Called with no location it is a usage ERROR, never a PASS. GUIDES knows no target: it reads no configuration and has no default location; the consumer decides which locations to give it. GUIDES helps produce a valid Skill, so it also helps check that a Skill is valid, and nothing more. It judges only the folders it is given, wherever they sit, so the same Skill gives the same result in any place. Choosing which locations to check is the consumer's business, not GUIDES'. The CHG3 form `kaal-guides verify <skill-dir>` keeps working.

The LASER rules (`libs/`, `assets/`, `scripts/`, `evals/`, `references/` are optional; `SKILL.md` is the only required item):

- No folder is required and none is forbidden: a Skill with only `SKILL.md` is valid, and a folder with another name is not an error.
- Evals follow the agentskills.io layout: `evals/` holds `evals.json` (a JSON object whose `evals` is a non-empty list of items with a `prompt`) and `evals/files/`, and every file an eval names exists. Nothing else belongs in `evals/`: eval definitions ship, run results do not.
- The Skill is self-contained: a relative link in `SKILL.md` stays inside the Skill folder and points to something that exists.

[TC12](test-cases/TC12-skill-validity.test.ts) verifies it through the public command.
