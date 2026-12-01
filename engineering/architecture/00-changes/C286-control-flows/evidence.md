# C286 evidence

RED of this PLAN: T2081 to T2086 fail with "architecture/A109 does not exist" or "architecture/A110 does not exist".

```
for f in $(find engineering/architecture -name 'T208[1-6].red.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done
```

The drafts regenerate with `node control-flow.mjs <khai-cvi dir> > control-flow.svg` and `node strategy-flow.mjs <khai-cvi dir> <strategy> > <strategy>-flow.svg`.
