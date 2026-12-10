# ACT - HOSTS CHG19: HOSTS ships declarations and documents its API

This retrospective covers [CHG19](../../../../../../../packages/kaal-hosts/02-changes/CHG19/plan.md): PLAN [#4488](https://github.com/Kai-Hacks-AI/KAAL/pull/4488) (with amendment 1, which made TC63 compare the README with the emitted declarations), DO [#4560](https://github.com/Kai-Hacks-AI/KAAL/pull/4560) and the README follow-up [#4564](https://github.com/Kai-Hacks-AI/KAAL/pull/4564). The build emits `.d.ts`, `exports` names them (`types`), the README states every public declaration (67 exports), AGENTS.md names no unshipped file, and TC86 installs the packed tarball and type-checks a TypeScript consumer with no shim. This closes finding F4 of RH1.

## Liked

- TC62 to TC65 turned GREEN, and TC86 proves the installed package on three operating systems, with a negative case so the declarations are known not to be `any`.
- The README cannot drift from the declarations: TC63 reads the emitted declarations through the type checker.

## Learned

- #4560 entered the merge queue before #4559 (git reads) merged, so main's README lacked the git declarations and TC63 was red there until #4564. A Change that regenerates generated documentation must wait for the Changes that alter the surface, or be re-checked after each one merges.
- The declaration emit includes the Case and fixture modules, so the package ships more declarations than the public library needs.

## Lacked

- No Case guards the README across two PRs in flight; only TC63 on the merged result catches it.

## Longed For

- A narrower declaration emit (public library only), and the same check for every package that ships a library.

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no version, tag, staging or publication is given here.
