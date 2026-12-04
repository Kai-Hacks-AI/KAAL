# T6 - Install PACKAGES on its own

Regression case for NFR1. The collector already supports standalone installation. In a clean Node 24 fixture, install the PACKAGES tarball offline with lifecycle scripts disabled. Inspect the installation and verify that PACKAGES is the only KAAL package installed. Invoke the installed executable to Pick a minimal declared package and expect a successful receipt.
