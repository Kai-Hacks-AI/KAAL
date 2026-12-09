# Running PACKAGES from a checkout

For a consumer such as a workflow: a checkout of this repository, Node 24 and nothing installed beyond `npm ci` of this package. Node 24 runs the TypeScript source directly, so there is no build step to run first and no seed tarball.

The command is `13-source/skills/kaal-packages/scripts/kaal-packages.ts`. Every verb runs from it:

```
node packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts pick <package-dir>
node packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts pack <pick.json> --tool-tarball <file>
node packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts ship <pack.json> ...
node packages/kaal-packages/13-source/skills/kaal-packages/scripts/kaal-packages.ts confirm <pack.json> ...
```

`pick`, `ship` and `confirm` run as written. `pack` needs the tool tarball, the PACKAGES package itself, and checks it against the running installation. When the command runs from source the running installation is the source tree, which is not what a tarball holds, so Pack runs from the built command:

1. Pick PACKAGES from its own source: `kaal-packages.ts pick packages/kaal-packages`. The result names `dist`, the built package, and `pick.json`.
2. Make the tool tarball: `npm pack <dist> --ignore-scripts --offline --pack-destination <folder>`. This is the tool tarball. A package that needs no other tool is packed from it; nothing earlier is needed to make it (no seed tarball).
3. Run Pack with the built command, which belongs to that tarball: `node <dist>/skills/kaal-packages/scripts/kaal-packages.js pack <pick.json of the package> --tool-tarball <tool tarball>`.

Make the tool tarball once per run and reuse it by its digest. TC58 exercises this procedure.
