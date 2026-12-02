# DO release/C231

The one call in `approveJudged` takes Hosting's positional form; T1683's fake takes it too and keeps its assertions; T1928 is new and was red on `main` before the change (refused: the options are not an object) and is green after it. Every Case file of release-management, change-isolation and github passes. Nothing else changed: no workflow, App permission or variable.
