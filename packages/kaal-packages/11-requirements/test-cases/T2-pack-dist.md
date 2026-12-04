# T2 - Pack the verified dist

Pack from the output of [T1](T1-repeatable-pick.md). Expect exit zero, one tarball matching the receipt's paths and bytes, and a report recording its integrity and separate fields for the installed PACKAGES package version and tarball integrity. Assert the version against the installed package manifest and the integrity against the exact tool tarball used for installation. Install that tarball offline and invoke the fixture's declared executable successfully.
