# Retiring a shim

A shim is a file kept at its old path for callers that have not moved, while the code lives somewhere else. It is not published, and it goes when its last caller has moved. The callers are found by what they import, so the count is real and is driven to zero.

## The judge

`judgeShimCallers({ complete, shims, files })` in `scripts/shim-callers.mjs` is one pure function. It reads no file: the caller reads the files and hands them over.

- `shims` is the list of unique shim paths, each as the tail of the path an importer writes, such as `skills/x/scripts/y.mjs`.
- `files` is a list of `{ path, text }` entries that the caller has read, every file that could import a shim.
- `complete` is true only when `files` holds every file that could. Anything else is UNKNOWN, never a pass.

A caller is a file with an import or a dynamic import whose specifier is a shim or ends in a slash and a shim. The finding is the text `path>shim`, so it names the caller and the shim. Findings are unique and sorted, and a shim is never a caller of itself. No finding is PASS, and findings are FAIL with the reason `shim-caller`. A malformed input is UNKNOWN with the reason `could-not-judge`, and an incomplete scan is UNKNOWN with the reason `scan-incomplete`; neither lists a finding.

## The ratchet

Today's findings are the baseline of a ratchet, in the shape of `red-list.md`: the control hands its findings to the ratchet as plain ids, and the baseline may only shrink. A new caller is red. Each owner takes the callers it owns off the list by moving them to the library the shim stands for. When the list is empty the ratchet is spent, `spent-ratchet.mjs` says so, and the shim is deleted. Who finds the callers, where the baseline is kept and when the control runs belong to the composition.
