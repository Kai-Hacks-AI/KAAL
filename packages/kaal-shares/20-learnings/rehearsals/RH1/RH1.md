# RH1 - can an agent make a command conform using only the Skill

Definition: the Skill's own `evals/evals.json` (`13-source/skills/kaal-shares/evals/`), four evals for PASS, FAIL, UNKNOWN and ERROR on one sample command. Runs live in `runs/<YYMMDD-NN>/run.json` (every run is kept untouched, none is edited in place; the latest run by name is the one bound to the shipped Skill, and TC310 checks that binding. Its `history` lists the digests of still earlier states); each names the exact Skill (SemVer and content digest) and the definition digest, and records every assertion of the definition as observed. Results are never shipped.

First finding (261205-01): with the first draft of the Skill an agent reported misuse as UNKNOWN instead of ERROR and every agent gave plain-string diagnostics. The Skill was revised and the recorded run is of the revised Skill.

Run 261210-01 (CHG9) is a separate record of a development state after the published rc.0: the same SemVer string `0.0.1-rc.0`, a different Skill digest (`9f484fae…`; the published rc.0 is `d74aef35…`). Run 261205-02 stays as recorded for CHG8.
