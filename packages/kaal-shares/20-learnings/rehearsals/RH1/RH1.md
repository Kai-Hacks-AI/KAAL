# RH1 - can an agent make a command conform using only the Skill

Definition: the Skill's own `evals/evals.json` (`13-source/skills/kaal-shares/evals/`), four evals for PASS, FAIL, UNKNOWN and ERROR on one sample command. Runs live in `runs/<YYMMDD-NN>/run.json` (only the run bound to the shipped Skill is kept; earlier ones are carried in its `history`); each names the exact Skill (SemVer and content digest) and the definition digest, and records every assertion of the definition as observed. Results are never shipped.

First finding (261205-01): with the first draft of the Skill an agent reported misuse as UNKNOWN instead of ERROR and every agent gave plain-string diagnostics. The Skill was revised and the recorded run is of the revised Skill.
