---
id: REQ27
guid: 28bd0c3b-d051-4d36-b76d-0003afcc9a7d
---

# REQ27 - The package standard is checked for any package the consumer names, and PACKAGES knows no package

PACKAGES checks the package standard of one package folder, given by the consumer on the command line: `pick <folder>`. The verdict is the result of that one folder (exit 0 when it conforms, 1 when it does not, per the SHARES contract), and the result names the folder it judged. PACKAGES holds no list of packages, no target names and no knowledge of how a consumer finds its targets: the same call serves every package, and a consumer that has ten packages calls it ten times. Preparing a package for delivery is the same: Pick, then Pack with one tool tarball, for any package folder.
