# C280 evidence

RED of this PLAN, Node 24, Linux: T2066 to T2069 fail with "architecture/A108 ... does not exist" (A108 and its diagram are not in this tree).

The draft diagram was checked against T2066 to T2069 with a stub A108 (not committed): all four pass within 0.5 unit. The diagram was rendered from the generator against `@kaihacksai/khai-cvi@0.1.0` and read at full size.

## Reproduce

```
npm pack @kaihacksai/khai-cvi@0.1.0 && tar xzf *.tgz
node engineering/architecture/00-changes/C280-engine-enforcement/engine-enforcement.mjs package > engine-enforcement.svg
for f in $(find engineering/architecture -name 'T206[6789].red.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```
