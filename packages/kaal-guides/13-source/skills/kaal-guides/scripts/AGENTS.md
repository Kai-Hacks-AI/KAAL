# Using the scripts of kaal-guides

The package ships one command, `kaal-guides`. Each job below names the command to run and what its answer means. The command explains itself too: `kaal-guides help` says what each of its commands is for and when to use it. Every answer is one `kaal-shares/result@1` JSON line, and the exit code says the same thing: 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR. UNKNOWN and ERROR are never a pass.

Run the command from the installed package, with the upstream `agentskills` validator on the PATH:

`npm exec --offline -- kaal-guides verify skill <location>`

## Check a Skill you wrote or changed

`kaal-guides verify skill <location>...` judges each Skill folder against the format and the KAAL rules. Check the prepared Skill (the assembled one in `dist`), never the source folder. PASS: done. FAIL: fix each finding, build again and check again. A CI row that runs the same check is `kaal-packages verify dist`; when it is red, run the command locally to reproduce it, fix the Skill and never the check.

## Learn whether an installation works

`kaal-guides verify self` runs the Test Cases the package ships. PASS means they all ran and passed. UNKNOWN means some did not run (for example they are missing), so nothing was shown to work: say so, and do not read it as a pass.

## Check an eval

`kaal-guides verify eval <folder> --definition` judges an eval definition before any run: BASS (bare, agents, skill, script), tasks that state an outcome, pinned digests, piloted tasks. Use it before the eval is run.

`kaal-guides verify eval <folder>` also judges the latest run, which must have been made under the current definition. Use it before publishing. UNKNOWN means evidence is missing; FAIL means the definition or the run contradicts the standard.
