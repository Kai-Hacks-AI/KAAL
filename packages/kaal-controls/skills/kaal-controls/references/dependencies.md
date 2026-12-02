# Actual dependencies between capabilities

A capability is autonomous when no route leads from it to another capability except the ones that are allowed. A route is any way the capability reaches something outside itself: a declared dependency, an import or a dynamic import, a relative path that leaves its root, a name that resolves to a sibling, a file address, or a read outside its root. The declared dependencies alone do not show it.

## The judge

`judgeDependencies({ complete, capabilities, allowed, routes })` in `scripts/dependencies.mjs` is one pure function. The scanner that finds the routes is the caller's, so the judge reads no file.

- `capabilities` is the list of unique names of the capabilities under judgment.
- `allowed` is the list of names, each one of `capabilities`, that every capability may reach. Everything that is not a capability, such as a third-party library, is not a route between capabilities and is never a finding.
- `routes` is a list of `{ from, to, via }`. `from` is a capability. `to` is the capability the route reaches, or any other name when it reaches none. `via` is the scanner's stable name for the route itself, such as the import specifier or the path it reads, never a line number.
- `complete` is true only when the scan covered every capability. Anything else is UNKNOWN, never a pass.

A route is a finding when `to` is a capability that is not `from` and is not allowed. The finding is the text `from>to:via`, so it names both capabilities and the route, and the findings are unique and sorted. A second route between a pair that is already listed is a new finding, so the coupling between two capabilities cannot grow unseen. No finding is PASS, and findings are FAIL with the reason `dependency`. A malformed input is UNKNOWN with the reason `could-not-judge`, and an incomplete scan is UNKNOWN with the reason `scan-incomplete`; neither lists a finding.

## The ratchet

Today's findings are the baseline of a ratchet, in the shape of `red-list.md`: the control hands its findings to the ratchet as plain ids, and the baseline may only shrink. A new finding is red, and an unlisted finding is never accepted by the judge. Who finds the routes, where the baseline is kept and when the control runs belong to the composition.
