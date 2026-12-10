---
id: REQ18
guid: 2b93d90b-8764-49c2-8b45-86c84213b749
---

# REQ18 - A capability is installed into .kaal

`kaal init <package>` installs a capability that is already installed in the consumer's workspace by npm into the consumer's `.kaal/`, which is the installed truth: npm only transports it. It installs what the package delivers, as delivered, and restructures nothing: every file of the package is in `.kaal/` byte for byte. After it, the capability stays in `.kaal/` when the package leaves `node_modules`. A repeat leaves every byte under `.kaal/` unchanged. A package that is not installed in the workspace is a finding (FAIL), and a missing package name is misuse (ERROR). The result is a SHARES result with the installed path in `detail`. `kaal init` without a package keeps its meaning (REQ2).
