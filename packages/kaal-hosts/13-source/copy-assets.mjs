// Part of the build: copies the files the shipped Cases read (everything under a `fixtures-*` folder that tsc does not compile) next to the compiled Cases in `cases/`.
import { cpSync, readdirSync, renameSync } from 'node:fs';

cpSync(new URL('../11-requirements/', import.meta.url), new URL('../cases/', import.meta.url), {
  recursive: true,
  filter: (source) => {
    const path = source.replaceAll('\\', '/').replace(/\/$/, '');
    const inFixtures = /\/11-requirements\/fixtures-[^/]+(\/|$)/.test(path);
    const isFolder = !/\.[^/]+$/.test(path.split('/').pop());
    return path.endsWith('/11-requirements') || (inFixtures && (isFolder || !path.endsWith('.ts'))) ;
  },
});

// A compiled Case is named `.case.js`, so a plain `node --test` of the repository does not run it a second time. `verifySelf` runs them by name.
for (const entry of readdirSync(new URL('../cases/', import.meta.url), { recursive: true }).map(String)) {
  if (/\.test\.js$/.test(entry)) renameSync(new URL(`../cases/${entry}`, import.meta.url), new URL(`../cases/${entry.replace(/\.test\.js$/, '.case.js')}`, import.meta.url));
}
