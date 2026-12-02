# C252 evidence

The state of the Cases of this Change. Node 24 semantics, Linux. No job executes the Cases yet.

| Case | Tests | PLAN | DO |
| --- | --- | --- | --- |
| T1995 | F21 | RED: architecture/A102 does not exist | GREEN |
| T1996 | F21 | RED: architecture/A102 does not exist | GREEN |
| T1997 | F21 | RED: architecture/A102 does not exist | GREEN |
| T1998 | F21 | RED: architecture/A102 does not exist | GREEN |

The DO added `03-architecture/A102-red-path-placement/A102.md` with its `placement` block and renamed the four Cases to `.test.mjs`.

## Reproduce

```
for t in 1995 1996 1997 1998; do node -e "import('./engineering/architecture/02-requirements/F21-red-path-placement/T$t.test.mjs').then(m=>m.run())"; done
```
