# DO - KAAL BOOTS provides basic help in rc.0

TC15 (REQ8) is GREEN.

## What changed

`13-source/kaal.ts` prints a basic help for `kaal help`, `kaal --help`, `kaal -h` and `kaal` without arguments, to standard output, exit 0. An unknown command writes `kaal: unknown command '<name>'. Run 'kaal help' for usage.` to standard error and exits 1, with nothing on standard output. A known command used with the wrong arguments keeps its usage error and now also points to `kaal help`. README and the Skill name the help invocations.

## Verified

- TC15 GREEN: every help invocation exits 0, prints the same help and shows the usage of `init` and `install`.
- TC1 to TC4 still GREEN, through the packaged CLI built by PACKAGES.
- Usage syntax checked by running the lines the help prints, not only by matching command names: `kaal init --dir .kaal --instructions AGENTS.md` and `kaal install <package> <skill> --skills-dir .agents/skills --instructions AGENTS.md` both succeed (exit 0), and `kaal install` without arguments reports what is missing.

## Notes

The help is BOOTS' own. SHARES help conventions and contextual help through the registry (CHG6) come later. The readiness record on the registry collector still lists help as an open Owner decision and needs one line to say it is delivered; that changes with the next BOOTS promotion sync.
