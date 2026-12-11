# ACT - HOSTS CHG20: HOSTS offers files, commands and archives for PACKAGES

This retrospective covers [CHG20](../../../../../../../packages/kaal-hosts/02-changes/CHG20/plan.md): PLAN [#4490](https://github.com/Kai-Hacks-AI/KAAL/pull/4490) (with amendment 1 on behaviour proof, archive refusal and `inspectPath` semantics) and DO [#4549](https://github.com/Kai-Hacks-AI/KAAL/pull/4549). HOSTS runs programs by argument list with bytes back, runs Node and npm without a shell, makes temporary folders and removes trees, moves entries with the Windows retry, makes links, inspects paths without following links, and lists and extracts gzip tarballs in process, refusing every unsafe entry and writing nothing then. TC66 to TC73 turned GREEN; TC82 to TC84 prove REQ16.

## Liked

- Twelve hostile archives (`..`, absolute, drive letter, backslash, links, FIFO, a path through a link or a file) are each refused with nothing written anywhere.
- Reading the tarball in process gives one behaviour on Linux, Windows and macOS, with no tar program.

## Learned

- CI found that `removeTree` could not remove a read-only folder on Linux and macOS: the local run was as root and hid it. It now makes the tree writable and tries once more.
- A Windows-only path (a held handle) is proven only by the CI run; the Case runs everywhere and asserts the Windows result only there, so no OS skips it.

## Lacked

- The Windows junction and handle-retry behaviour have no local proof.
- `runArgv` of a `.cmd` file without a shell is UNKNOWN on Windows by design; callers use `runNode` with npm's entry.

## Longed For

- Consumer migration: BOOTS and PACKAGES drop their own copies, then the duplicated platform branches can be deleted.

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no version, tag, staging or publication is given here.
