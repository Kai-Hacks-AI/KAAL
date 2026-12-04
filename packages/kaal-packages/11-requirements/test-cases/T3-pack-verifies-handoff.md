# T3 - Pack rejects a missing or changed handoff

Regression case for REQ3.

After a successful Pick, remove the receipt in one run and change a selected file in `dist/` in another. Each Pack invocation must exit non-zero, identify the missing or changed input, and leave the output directory without a new tarball.
