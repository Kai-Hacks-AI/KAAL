# How the RH2 tarballs were packed

Packed with the KAAL PACKAGES `pick` and `pack` commands, run from a consumer that had the PACKAGES tarball installed, on the collector tip (SHARES CHG2 and CHG3 DO in). Each tarball was then installed together with the others into a fresh consumer offline and its bin was run (`help`): `kaal`, `kaal-shares`, `kaal-tests`, `kaal-guides`, `kaal-packages` start; `kaal-changes` has no bin.

**Caveat (a finding for PACKAGES).** `pick` stops on main with "PACKAGES toolchain package version @kaihacksai/kaal-shares@file:vendor/... does not match installed @kaihacksai/kaal-shares@0.0.1-rc.0": its toolchain check compares the declared `file:` dependency string with the installed version. To obtain the tarballs, the tool tarball used to run Pick and Pack was a copy of PACKAGES with only that one comparison changed (`packages-toolchain-check.patch`); `pack` verified its installation against that tarball. The PACKAGES tarball under test (`kaihacksai-kaal-packages-0.0.1-rc.0.tgz`) is the unpatched repository source, packed by the same tool. The produced contents of the other packages do not depend on the patch.

Not packed (UNKNOWN, not packed): HOSTS, PLANS (no `package.json` yet on the collector), CONTROLS, GUARDS, REVIEWS, LEARNS (no package source on the collector).
