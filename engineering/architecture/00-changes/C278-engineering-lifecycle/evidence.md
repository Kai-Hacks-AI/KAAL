# C278 evidence

The RED of this PLAN, observed in the tree of this PLAN. Node 24, Linux.

| Case | Tests | In this PLAN |
| --- | --- | --- |
| T2054 | F27 | RED: architecture/A106 does not exist |
| T2055 | F27 | RED: the same |
| T2056 | F27 | RED: the same |
| T2057 | F27 | RED: the same |
| T2058 | F27 | RED: the same (the diagram) |
| T2059 | F27 | RED: the same (the mapping) |
| T2060 | F27 | RED: the same (the Hotfix and WIRE diagrams) |
| T2061 | F27 | RED: the same (the Promotion overview) |

## Reproduce

```
for f in $(find engineering/architecture -name 'T20[56][0-9].red.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```

The draft diagram was checked against T2054 to T2059 by copying A106.md, `mapping.json` and the svg to a scratch `03-architecture/A106-engineering-lifecycle/` (not committed): all eight pass.

## DO

The Cases of the PLAN, renamed `.test.mjs`, run in the tree of this DO (Node 24, Linux):

| Case | Tests | In this DO |
| --- | --- | --- |
| T2054 to T2061 | F27 | GREEN: A106, the four diagrams and `mapping.json` exist beside A106 |

```
for f in $(find engineering/architecture -name 'T20[56][0-9].test.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```
