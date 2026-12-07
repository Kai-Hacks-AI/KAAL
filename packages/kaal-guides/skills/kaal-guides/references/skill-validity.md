# Is this Skill valid?

`kaal-guides verify skill <location>` judges the one folder it is given, wherever it sits. It returns a `kaal-shares/result@1` line (the contract belongs to SHARES). Each violated rule is one diagnostic.

| Rule | Code |
|---|---|
| The agentskills.io format holds (upstream validator) | `NOT_CONFORMING` |
| `evals/` holds only `evals.json` and `files/`: definitions ship, results do not | `EVALS_LAYOUT` |
| `evals/evals.json` is JSON with a non-empty `evals` array, each with a `prompt` | `EVALS_INVALID` |
| Every file an eval names exists | `EVAL_FILE_MISSING` |
| Relative links in `SKILL.md` exist | `LINK_BROKEN` |
| Relative links stay inside the Skill folder | `LINK_ESCAPES` |

Only `SKILL.md` is required. No other folder is required or forbidden. A location that does not exist is an ERROR, never PASS.
