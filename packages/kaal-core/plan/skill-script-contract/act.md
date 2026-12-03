# C276 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it.

## Liked

The CPO's one open question, whether `UNKNOWN` exits with 2, was decided in the PLAN's own PR, so the DO had nothing to reopen. The four Cases (T2050 to T2053) went from RED to GREEN without being edited in the DO. A contract with a Definition for the reader and a pure judge for the check stays small, because the judge reads one report and runs nothing.

## Learned

The DO review asked what the judge establishes, not only whether the Cases pass. A judge of one observed report sees the command name, the exit code against the verdict, the report's shape and its verbosity. It cannot see the script path, the `SKILL.md` declaration, the exported pure function, direct invocation, or reads through Hosting with no git. The Definition and the README now say that, and nothing enforces those rules yet. A Case that is green is evidence for what it checks and for nothing else, and the document that claims a rule should say who checks it.

## Lacked

A way to see which hand-written lists a new export or payload file touches. The new Definition changed the catalogue hash, `test/verify.json`, the package's node counts and Engineering's embed acceptance file list, and the last is not Core's. This is the same gap as in C251 and C162.

## Longed For

An Engineering check, beside `check-layout.mjs`, that runs each declared command on a fixture, applies `judgeScriptReport` and keeps a shrink-only set of non-conforming scripts. It would cover rules 1, 2 and 5 where the judge cannot. It needs its own Engineering PLAN, and Controls' six shims are its first entries.
