# Is this Skill valid?

`kaal-guides verify skill <location>...` judges each folder it is given, wherever it sits, and answers once: PASS when every one passes, FAIL naming the location of each violation, ERROR when a location cannot be judged. It decides no location and reads no configuration. When the path is `<place>/skills/<name>` under `.kaal`, `.claude` or `.agents`, it also checks the Skill against that place's rules. It returns a `kaal-shares/result@1` line (the contract belongs to SHARES). Each violated rule is one diagnostic.

| Rule | Code |
|---|---|
| The agentskills.io format holds (upstream validator) | `NOT_CONFORMING` |
| `evals/` holds only `evals.json` and `files/`: eval definitions ship with the Skill when it has them, results never do | `EVALS_LAYOUT` |
| `evals/evals.json` is JSON with a non-empty `evals` array, each with a `prompt` | `EVALS_INVALID` |
| Every file an eval names exists inside the Skill folder, symlinks resolved | `EVAL_FILE_MISSING` |
| Relative links in `SKILL.md` exist | `LINK_BROKEN` |
| Relative links stay inside the Skill folder, symlinks resolved | `LINK_ESCAPES` |
| The Skill is self-contained: no text file outside `evals/` names another Skill's directory (`skills/<other>/`), and no relative path in such a file (a link, an import, a path in an instruction) climbs out of the Skill folder; the Markdown links of `SKILL.md` are `LINK_ESCAPES`'. A dependency on another Skill is a named input work product, never a path into it | `SKILL_REFERENCE` |
| The declared `license` exists (`LICENSE_MISSING`) and is a valid SPDX license expression, or text naming a license file inside the Skill (`LICENSE_INVALID`); validity is SPDX's and never the consumer's approval. It is then in the consumer's list of approved licences (`LICENSE_NOT_APPROVED`; `OR` needs one approved side, `AND` both, a `WITH` or `+` term its own entry). No list, or one that cannot be read, is UNKNOWN (`LICENSE_APPROVAL_UNAVAILABLE`, `LICENSE_APPROVAL_UNREADABLE`) | see left |
| In a place the Skill folder is exactly `<place>/skills/<name>`, directly under `skills/`, not nested deeper | `PLACE_LAYOUT` |

Only `SKILL.md` is required. No other folder is required or forbidden. A location that does not exist is an ERROR, never PASS.

## How it runs

The rules are one `node:test` suite, `scripts/skill-rules.js`, with one test per rule named by its diagnostic code. The Skill location is the parameter (`KAAL_SKILL_LOCATION`). `kaal-guides verify skill <location>` runs the suite and a small reporter, then prints the SHARES result. A failed rule is a diagnostic and a FAIL outcome. Any other failure, such as a missing validator or a suite that did not run, is an ERROR execution, never a PASS or FAIL. The suite can also be run directly: `KAAL_SKILL_LOCATION=<location> node --test scripts/skill-rules.js` in the built Skill.
