# C277 evidence

The RED of this PLAN, observed in the tree of this PLAN. Node 24, Linux.

| Case | Tests | In this PLAN |
| --- | --- | --- |
| T2050 | F26 | RED: architecture/A105 does not exist |
| T2051 | F26 | RED: the same |
| T2052 | F26 | RED: the same |
| T2053 | F26 | RED: the same (A105 and its diagram do not exist) |

## Reproduce

```
for f in $(find engineering/architecture -name 'T205[0123].red.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```

The draft diagram was checked against the Case's structural criteria by running the T2053 checks on `solution-delivery.svg` with a stub A105 (not committed).
