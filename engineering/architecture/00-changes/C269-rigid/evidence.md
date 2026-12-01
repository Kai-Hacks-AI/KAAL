# C269 evidence

The RED of this PLAN, observed in the tree of this PLAN. Node 24, Linux. No job executes the Cases yet.

| Case | Tests | In this PLAN |
| --- | --- | --- |
| T2046 | F25 | RED: architecture/A104 does not exist |
| T2047 | F25 | RED: the same |
| T2048 | F25 | RED: the same |

Each Case waits for the DO: `03-architecture/A104-rigid/A104.md` with its `rigid` block.

## Reproduce

```
for f in $(find engineering/architecture -name 'T204[678].red.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```
