# DO - Prepare the PACKAGES supplier fixture before packing

The test harness copies PACKAGES to a temporary source directory, installs its locked dependencies there, and packs the supplier with its compiler bundled. The installed tool and consumer fixture still exercise the offline path.

Node 24.22.3 ran seven source-side checks from a checkout without package-local `node_modules/`. Both T8 checks passed, and the checkout remained clean. T8 retains its existing GUID and assertions.
