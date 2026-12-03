# C279 evidence

RED of this PLAN, Node 24, Linux: T2062 to T2065 and T2070 fail with "architecture/A107 does not exist" (A107 and its diagram are not in this tree).

The draft diagram was checked against T2063 to T2065 with a stub A107 (not committed): geometry and relations hold within 0.5 unit.

## Reproduce

```
for f in $(find engineering/architecture \( -name 'T206[2345].red.mjs' -o -name 'T2070.red.mjs' \) | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```

## DO

Node 24, Linux, in the tree of the DO.

| Case | Tests | In the DO |
| --- | --- | --- |
| T2062 | F28 | PASS |
| T2063 | F28 | PASS |
| T2064 | F28 | PASS |
| T2065 | F28 | PASS |
| T2070 | F28 | PASS: the README embeds the A107 SVG once; the SVG exists once, beside A107 |

```
for f in $(find engineering/architecture \( -name 'T206[2345].test.mjs' -o -name 'T2070.test.mjs' \) | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('FAIL',m.id,e.message)}})"; done
```
