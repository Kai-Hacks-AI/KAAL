# DO - Prepare the PACKAGES supplier fixture before packing

The test harness copies PACKAGES to a temporary source directory, installs its locked dependencies there, and packs the supplier with its compiler bundled. The setup uses the npm registry when the locked dependency is absent from the npm cache. The installed tool and consumer fixture still exercise the offline path.
