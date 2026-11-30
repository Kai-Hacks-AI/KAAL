# release/C225 DO

Done as `change.md` says:
- `sync-act.yml` and `sync-verify-plain.yml`: `KAAL_VERDICT_FILE` moved from the job `env` to the three steps that use it.
- T1906 added. Red on main (`sync-act.yml: a job-level env value uses the runner context`), green with the change.
- Every Case file of release-management, change-isolation and github: 493 pass, 0 fail (T1906 not in that count, run on its own: pass).
