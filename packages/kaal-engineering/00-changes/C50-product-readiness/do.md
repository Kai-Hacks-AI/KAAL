# C50 do

The DO of the merged PLAN (#3128), approved by the CPO. No WIRE, no workflow, no ruleset, no npm publish, and no product's README or AGENTS.md is written here: those are the capability owners' Changes against this standard.

- **`engineering/acceptance/readiness/standard.json`**: the README and AGENTS.md chapters, the five dimensions of comprehension and what a public entry point is (bin, exports, skills). It names no product.
- **`engineering/acceptance/readiness/product-readiness.mjs --check <directory> [--packed <tarball.tgz>]`**: reads the repository documents and, with `--packed`, the **content** of the README.md and AGENTS.md inside the packed artifact. It names each fault (a missing document, a missing chapter, a public entry point named in neither document, a bullet of *What it can do* or *Discover* that names an entry point the package does not ship, packed documents that differ from the repository's) and exits 1; exit 0 complete; exit 2 unreadable. An internal script needs no mention.
- **`product-readiness.mjs --score <answer> --key <readiness-key.json>`**: passes only if every dimension of the key has its minimum facts stated and no wrong claim is asserted; naming the entry points alone covers one dimension and fails; a name inside another name does not count.

T1768, T1769, T1771 and T1772 are green. `--packed` reads the tarball with `tar -xzf` (bsdtar on Windows).

## How a product uses it

A capability owner writes the product's `readiness-key.json` (five dimensions, facts with the terms that show them stated, and wrong claims) in their own Change. The comprehension run is the owner's publication step: an agent that did not write the text answers once against the repository and once against the packed artifact installed in a fresh host, a second agent grades the answer against the key, and `--score` gives the mechanical verdict. Both must pass before the first publication, by the Owner's go.
