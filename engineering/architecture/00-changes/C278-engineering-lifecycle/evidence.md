# C278 evidence

The RED of this PLAN, observed in the tree of this PLAN. Node 24, Linux.

| Case | Tests | In this PLAN |
| --- | --- | --- |
| T2054 | F27 | RED: architecture/A106 does not exist |
| T2055 | F27 | RED: the same |
| T2056 | F27 | RED: the same |
| T2057 | F27 | RED: the same (A106 and its diagram do not exist) |

## Reproduce

```
for f in $(find engineering/architecture -name 'T205[4567].red.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```

The draft diagram was checked against T2057's structural criteria with a stub A106 (not committed).
