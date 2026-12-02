# Package scope: Testing

The planned outer tests live in `packages/kaal-core/test/plan/package-scope.test.mjs`. Each title names the contracts it checks. They are immutable to DO and CHECK. The DO turns them GREEN and adds them to Core's `npm test`.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2217: the manifest is named `@kaihacksai/kaal-core` and `version` and `private` are unchanged | core/F154, core/A78 | Requirements |
| core/T2218: searching `packages/kaal-core` outside `plan/` for the old package as a specifier finds none: no import, `exports`, script, document or Skill line names `kaal-core` as a package | core/F154, core/A78 | Requirements |
| core/T2219: the packed tarball installs into a scratch project under the new name, every declared entry point loads, and importing the old name there fails and resolves to nothing | core/F155, core/A78 | Requirements |

## RED evidence

Run with `node --test packages/kaal-core/test/plan/package-scope.test.mjs`, outside Core's `npm test` until the DO. At `core/C314` all three are RED against the base: the package is named `kaal-core`, and its sources and Cases import that name.
