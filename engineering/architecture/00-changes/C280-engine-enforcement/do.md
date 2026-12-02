# C280 do

Red to green: T2066 to T2069 (F29) were RED (`architecture/A108 does not exist`); they are GREEN with `03-architecture/A108-engine-enforcement/` (A108.md, `engine-enforcement.svg`, `engine-enforcement.mjs`). The four Cases are renamed from `.red.mjs` to `.test.mjs`, unchanged.

The draft diagram and generator moved from this folder to beside A108: one canonical copy, no duplicate asset. `engineering/architecture/README.md` embeds the canonical SVG in conceptual order (A105, A106, A107, A108); the entries for A105 to A107 are text until their own Changes land their diagrams.

Reproduce: `for f in $(find engineering/architecture -name 'T206[6789].test.mjs' | sort); do node -e "import('./$f').then(m=>{try{m.run();console.log('PASS',m.id)}catch(e){console.log('RED ',m.id,e.message)}})"; done`

No package, workflow, ruleset, permission or WIRE change.
