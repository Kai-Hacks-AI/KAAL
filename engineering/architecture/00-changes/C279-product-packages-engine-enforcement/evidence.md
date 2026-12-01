# C279 evidence

RED of this PLAN, Node 24, Linux: T2062 to T2065 and T2070 fail with "architecture/A107 does not exist" (A107 and its diagram are not in this tree).

The draft diagram was checked against T2063 to T2065 with a stub A107 (not committed): geometry and relations hold within 0.5 unit.

## Reproduce

```
for f in $(find engineering/architecture \( -name 'T206[2345].red.mjs' -o -name 'T2070.red.mjs' \) | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```
