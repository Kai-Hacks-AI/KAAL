# PACKAGES in Engineering

Engineering installs the private PACKAGES tarball under this directory. Use the exact tarball recorded by Pack, with Node.js 24 and npm. Run from the repository root:

```sh
npm install --prefix engineering/packages --offline --ignore-scripts --no-save --package-lock=false /absolute/path/to/kaal-packages.tgz
```

The installed npm package is in `engineering/packages/node_modules/@kaihacksai/kaal-packages/`. Its `AGENTS.md` points to the installed skill.

Engineering uses [its publishing policy](../.kaal/config/publishing.json). Pass `engineering/` as the consumer root when reading policy. Release Management authorizes delivery.

The `github` section holds Engineering's repository and release tag pattern for its GitHub ruleset.
