# C252 evidence

The RED of this PLAN, observed in the tree of this PLAN. Node 24 semantics, Linux. No job executes the Cases yet.

| Case | Tests | In this PLAN |
| --- | --- | --- |
| T1995 | F21 | RED: architecture/A102 does not exist |
| T1996 | F21 | RED: the same |
| T1997 | F21 | RED: the same |
| T1998 | F21 | RED: the same |

Each Case waits for the DO: `03-architecture/A102-red-path-placement/A102.md` with its `placement` block.

## Reproduce

```
node red.mjs $(find packages/kaal-architecture -name 'T*.red.mjs' | sort -V)
```
