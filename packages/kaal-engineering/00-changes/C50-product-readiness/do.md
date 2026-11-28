# C50 do

The DO of the merged PLAN (#3128), approved by the CPO. No WIRE, no workflow, no ruleset, no npm publish, and no product's README or AGENTS.md is written here: those are the capability owners' Changes against this standard.

- **`engineering/acceptance/readiness/standard.json`**: the README and AGENTS.md chapters, the five dimensions of comprehension and what a public entry point is (bin, exports, skills). It names no product.
- **`engineering/acceptance/readiness/product-readiness.mjs --check <directory> [--packed <tarball.tgz>]`**: reads the repository documents and, with `--packed`, the **content** of the README.md and AGENTS.md inside the packed artifact. It names each fault (a missing document, a missing chapter, a public entry point named in neither document, a bullet of *What it can do* or *Discover* that names an entry point the package does not ship, packed documents that differ from the repository's) and exits 1; exit 0 complete; exit 2 unreadable. An internal script needs no mention.
- **`product-readiness.mjs --score <answer> --key <readiness-key.json>`**: passes only if every dimension of the key has its minimum facts stated and no wrong claim is asserted; naming the entry points alone covers one dimension and fails; a name inside another name does not count.

**The packed artifact is judged against what the artifact ships**: its entry points are read from the packed `package.json` and the packed `skills/`, and both its missing and its unshipped names are faults of the packed artifact, whatever the repository says (T1773, added on the CPO's HOLD of this PR, shown RED against the first head and GREEN here).

T1768, T1769, T1771, T1772 and T1773 are green. `--packed` reads the tarball with `tar -xzf` (bsdtar on Windows).

## How a product uses it

A capability owner writes the product's `readiness-key.json` (five dimensions, facts with the terms that show them stated, and wrong claims) in their own Change. The comprehension run is the owner's publication step: an agent that did not write the text answers once against the repository and once against the packed artifact installed in a fresh host, a second agent grades the answer against the key. **The grader's judgment is authoritative** (the CPO's ruling on #3141); `--score` is supporting evidence that name recognition cannot clear, and not proof of understanding. Both are kept with the answer, and the Owner's go for the first publication rests on the grader's verdict.
